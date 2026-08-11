import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import ActionBar from '../components/ActionBar';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import DatePickerModal from '../components/DatePickerModal';
import FormField from '../components/FormField';
import PickerField from '../components/PickerField';
import ReadOnlyField from '../components/ReadOnlyField';
import SectionHeader from '../components/SectionHeader';
import TimePickerModal from '../components/TimePickerModal';
import { getHikeById } from '../db/hikeRepository';
import { insertObservation, updateObservation } from '../db/observationRepository';
import { useAuth } from '../util/AuthContext';
import {
  NO_CATEGORY,
  NO_CATEGORY_LABEL,
  OBSERVATION_CATEGORIES,
  emptyObservationForm,
  formToObservation,
  observationToForm,
} from '../model/observation';
import { isValid, validateObservation } from '../model/validation';
import { formatObservationDateTime, parseIsoDateTime, toIsoDateTime } from '../util/format';
import { showToast } from '../util/toast';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, spacing } from '../util/theme';

/**
 * Feature (c): the observation add/edit form.
 *
 * Same grammar as the hike form -- labelled card groups, a pinned Save button -- so a
 * user who has filled in one already knows how this one behaves. The observation text
 * leads because it is the required field; the time is pre-filled with "now" so the
 * common case needs no input at all.
 *
 * Unlike the hike form there is no separate confirmation step: an observation is a
 * short note taken in the field, and the coursework asks for it to be quick to record.
 * Saving writes straight to the database and returns to the detail screen.
 */
export default function AddObservationScreen({ navigation, route }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { user } = useAuth();
  const { hikeId, observation: editingObservation } = route.params;

  /**
   * An observation is only ever reachable through its hike, so before this form is
   * usable the parent is fetched with the ownership-checked getHikeById. A null answer
   * means the hike was deleted or belongs to another account, and the screen closes
   * itself rather than offering to attach a note to something that is not there.
   *
   * This runs once on mount, before anything can be typed; the repository re-checks on
   * the way in to the write as well, so a hike deleted while this form is open still
   * cannot be written to.
   */
  useEffect(() => {
    if (!getHikeById(hikeId, user.id)) {
      showToast('That hike is no longer available');
      navigation.goBack();
    }
  }, [hikeId, user.id, navigation]);

  const [form, setForm] = useState(() =>
    editingObservation ? observationToForm(editingObservation) : emptyObservationForm(hikeId),
  );
  const [errors, setErrors] = useState({});

  /**
   * Which half of the chained picker is currently open: null, 'date' or 'time'.
   *
   * An observation is stamped with a day AND a time, and neither dialog can capture
   * both, so the date one is shown first and the time one opens as soon as it closes --
   * the same two-step flow the Android app runs with its DatePickerDialog followed by
   * its TimePickerDialog.
   */
  const [pickerMode, setPickerMode] = useState(null);

  // The half-built date between the two steps. A ref, not state, because changing it
  // must not trigger a re-render mid-flow.
  const draftDateRef = useRef(null);

  // Same reasoning as the hike form: losing this id would turn an edit into a new row.
  const editingIdRef = useRef(editingObservation ? editingObservation.id : null);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: editingObservation ? 'Edit Observation' : 'New Observation',
    });
  }, [navigation, editingObservation]);

  function updateField(field, value) {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);

    if (errors[field]) {
      const freshErrors = validateObservation(nextForm);
      const nextErrors = { ...errors };
      if (freshErrors[field]) {
        nextErrors[field] = freshErrors[field];
      } else {
        delete nextErrors[field];
      }
      setErrors(nextErrors);
    }
  }

  function openTimePicker() {
    // Start from the value the field is already showing, falling back to now if the
    // stored text could not be parsed.
    draftDateRef.current = parseIsoDateTime(form.observedAt) || new Date();
    setPickerMode('date');
  }

  /**
   * Cancelling either step abandons the whole change and leaves the stored value alone
   * -- a half-applied timestamp would be worse than no change at all.
   */
  function cancelPicker() {
    setPickerMode(null);
  }

  /**
   * Step one: keep the chosen day, carry the existing hours and minutes across, then
   * hand straight on to the time dialog.
   */
  function handleDateConfirm(selected) {
    const base = draftDateRef.current || new Date();
    draftDateRef.current = new Date(
      selected.getFullYear(),
      selected.getMonth(),
      selected.getDate(),
      base.getHours(),
      base.getMinutes(),
    );
    setPickerMode('time');
  }

  /** Step two: keep the day chosen above and apply the time on top of it. */
  function handleTimeConfirm({ hours, minutes }) {
    const base = draftDateRef.current || new Date();
    const merged = new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate(),
      hours,
      minutes,
    );
    setPickerMode(null);
    updateField('observedAt', toIsoDateTime(merged));
  }

  function handleSave() {
    const foundErrors = validateObservation(form);
    setErrors(foundErrors);

    if (!isValid(foundErrors)) {
      return;
    }

    try {
      const observation = { ...formToObservation(form), id: editingIdRef.current };

      // Both calls check the parent hike's owner before touching the table, and report
      // a refusal as -1 / 0 rows. Treating that as an error rather than ignoring it is
      // what stops the screen saying "saved" when nothing was written.
      const written =
        observation.id === null || observation.id === undefined
          ? insertObservation(observation, user.id)
          : updateObservation(observation, user.id);

      if (written <= 0) {
        throw new Error('That hike is no longer available.');
      }

      showToast('Observation saved');
      // The detail screen reloads its observations on focus, so going back is enough.
      navigation.goBack();
    } catch (error) {
      Alert.alert('Could not save observation', String(error.message ?? error));
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* ==================== What you saw ==================== */}
        <SectionHeader>What you saw</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Observation"
            required
            value={form.observation}
            onChangeText={(text) => updateField('observation', text)}
            error={errors.observation}
            placeholder="What did you see?"
            multiline
          />
        </Card>

        {/* ==================== When, and what kind ==================== */}
        <SectionHeader style={styles.laterSection}>When, and what kind</SectionHeader>

        <Card style={styles.group}>
          {/* Pre-filled with the current date and time, so a user recording something
              they are looking at right now can save without touching this field. */}
          <ReadOnlyField
            label="Time"
            required
            icon="schedule"
            value={formatObservationDateTime(form.observedAt)}
            placeholder="Tap to set"
            onPress={openTimePicker}
          />

          <PickerField
            label="Category"
            selectedValue={form.category}
            onValueChange={(value) => updateField('category', value)}
            options={[
              { label: NO_CATEGORY_LABEL, value: NO_CATEGORY },
              ...OBSERVATION_CATEGORIES.map((category) => ({
                label: category,
                value: category,
              })),
            ]}
          />
        </Card>

        {/* ==================== Notes ==================== */}
        <SectionHeader style={styles.laterSection}>Notes</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Comments"
            value={form.comments}
            onChangeText={(text) => updateField('comments', text)}
            placeholder="Optional extra detail"
            multiline
          />
        </Card>
      </ScrollView>

      <ActionBar>
        <AppButton label="Save observation" icon="check-circle" onPress={handleSave} />
      </ActionBar>

      <DatePickerModal
        visible={pickerMode === 'date'}
        title="Observation date"
        value={draftDateRef.current || new Date()}
        onCancel={cancelPicker}
        onConfirm={handleDateConfirm}
      />

      <TimePickerModal
        visible={pickerMode === 'time'}
        value={draftDateRef.current || new Date()}
        onCancel={cancelPicker}
        onConfirm={handleTimeConfirm}
      />
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: screenGutter,
    paddingBottom: spacing.md,
  },
  // Each field carries its own bottom margin, so the card drops its bottom padding to
  // keep the internal gaps even.
  group: {
    padding: spacing.md,
    paddingBottom: 0,
  },
  laterSection: {
    marginTop: spacing.lg,
  },
});
