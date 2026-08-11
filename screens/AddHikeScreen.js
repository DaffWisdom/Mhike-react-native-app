import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import * as Location from 'expo-location';
import { useLayoutEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import ActionBar from '../components/ActionBar';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import DatePickerModal from '../components/DatePickerModal';
import Divider from '../components/Divider';
import DurationPickerModal from '../components/DurationPickerModal';
import FormField from '../components/FormField';
import ParkingChoice from '../components/ParkingChoice';
import PickerField from '../components/PickerField';
import ReadOnlyField from '../components/ReadOnlyField';
import SectionHeader from '../components/SectionHeader';
import {
  DIFFICULTY_LEVELS,
  GROUP_SIZE_OPTIONS,
  TERRAIN_TYPES,
  emptyHikeForm,
  formToHike,
  hikeToForm,
} from '../model/hike';
import { isValid, validateHike } from '../model/validation';
import { formatDuration, formatHikeDate, parseIsoDate, toIsoDate } from '../util/format';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, sizes, spacing } from '../util/theme';

/**
 * Feature (a)/(e): the hike entry form.
 *
 * One screen serves both adding and editing. When it is opened with a `hike` route
 * param it pre-fills every field and remembers that hike's id; without one it starts
 * blank. That is why the toolbar title is computed rather than fixed.
 *
 * Eleven fields in one unbroken column is intimidating and hard to proof-read, so the
 * form is grouped into four labelled cards that follow the order a walk is actually
 * planned: where and when, the route itself, who is going, then any notes. The Review
 * button is pinned below the scrolling area so it stays reachable with the keyboard
 * open and never has to be hunted for at the bottom of a long scroll.
 *
 * This screen holds the entered values in its own state and NOTHING here touches the
 * database. Pressing "Review" only validates and pushes the confirmation screen on top
 * of this one -- so when the user comes back with "Go back and edit", this screen is
 * still mounted and every value is still exactly where they left it.
 */
export default function AddHikeScreen({ navigation, route }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const editingHike = route.params?.hike ?? null;

  const [form, setForm] = useState(() =>
    editingHike ? hikeToForm(editingHike) : emptyHikeForm(),
  );
  const [errors, setErrors] = useState({});
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showDurationPicker, setShowDurationPicker] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  async function handleAutoLocation() {
    setIsLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Allow location access to use GPS autofill.');
        setIsLocating(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });

      const addresses = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (addresses && addresses.length > 0) {
        const address = addresses[0];
        // Formatting to be the most precise human-readable street address possible
        let addressText = '';
        if (address.formattedAddress) {
          addressText = address.formattedAddress;
        } else {
          addressText = [address.streetNumber, address.street, address.city, address.region]
            .filter(Boolean)
            .join(' ');
        }
        updateField('location', addressText.trim());
      }
    } catch (e) {
      Alert.alert('Location Error', String(e.message ?? e));
    } finally {
      setIsLocating(false);
    }
  }

  /**
   * The id of the hike being edited, captured once in a ref.
   *
   * On Android this is what onSaveInstanceState persists across a rotation. The reason
   * matters more than the mechanism: if this id were ever lost, saving would insert a
   * brand new row instead of updating, and editing a hike would silently duplicate it.
   * A ref is read from the route param on first render and then never reassigned.
   */
  const editingIdRef = useRef(editingHike ? editingHike.id : null);

  useLayoutEffect(() => {
    navigation.setOptions({ title: editingHike ? 'Edit Hike' : 'New Hike' });
  }, [navigation, editingHike]);

  /**
   * Updates one field and clears its error once it becomes valid.
   *
   * Validation is re-run only for the field that changed, and only when that field was
   * already flagged. A field the user has not reached yet is never marked red before
   * they have pressed Review -- errors appear on demand and disappear on their own.
   */
  function updateField(field, value) {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);

    if (errors[field]) {
      const freshErrors = validateHike(nextForm);
      const nextErrors = { ...errors };
      if (freshErrors[field]) {
        nextErrors[field] = freshErrors[field];
      } else {
        delete nextErrors[field];
      }
      setErrors(nextErrors);
    }
  }

  /**
   * Validates everything, then moves on. Because validateHike returns a map of every
   * failure, all bad fields light up together in one pass rather than the user fixing
   * one, pressing Review, and being shown the next.
   */
  function handleReview() {
    const foundErrors = validateHike(form);
    setErrors(foundErrors);

    if (!isValid(foundErrors)) {
      return;
    }

    const hike = { ...formToHike(form), id: editingIdRef.current };
    navigation.navigate('ConfirmHike', { hike });
  }

  function handleDateConfirm(selectedDate) {
    setShowDatePicker(false);
    // Stored ISO immediately; the display formatting happens only when rendering.
    updateField('date', toIsoDate(selectedDate));
  }

  return (
    <View style={styles.screen}>
      {/* keyboardShouldPersistTaps lets a picker or button be tapped directly while the
          keyboard is open, instead of the first tap only dismissing the keyboard. */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* ==================== Where and when ==================== */}
        <SectionHeader>Where and when</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Name"
            required
            value={form.name}
            onChangeText={(text) => updateField('name', text)}
            error={errors.name}
            placeholder="e.g. Ben Nevis"
            autoCapitalize="words"
          />

          <FormField
            label="Location"
            required
            startIcon="place"
            value={form.location}
            onChangeText={(text) => updateField('location', text)}
            error={errors.location}
            placeholder="e.g. Fort William"
            autoCapitalize="words"
            // Feature (g): fills the field from GPS instead of making the user type it.
            rightElement={
              <Pressable
                style={styles.trailingButton}
                onPress={handleAutoLocation}
                accessibilityRole="button"
                accessibilityLabel="Use my current location"
              >
                {isLocating ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <MaterialIcons
                    name="my-location"
                    size={sizes.iconMd}
                    color={colors.primary}
                  />
                )}
              </Pressable>
            }
          />

          <ReadOnlyField
            label="Date"
            required
            icon="event"
            value={form.date ? formatHikeDate(form.date) : null}
            placeholder="Tap to pick a date"
            onPress={() => setShowDatePicker(true)}
            error={errors.date}
          />
        </Card>

        {/* ==================== The route ==================== */}
        <SectionHeader style={styles.laterSection}>The route</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Length"
            required
            startIcon="straighten"
            suffix="km"
            value={form.lengthText}
            onChangeText={(text) => updateField('lengthText', text)}
            error={errors.lengthText}
            placeholder="e.g. 12.5"
            keyboardType="decimal-pad"
          />

          {/* Difficulty and terrain are constrained values, so pickers rather than free
              text: the user cannot mistype them and cannot produce a value the database
              does not expect. */}
          <PickerField
            label="Difficulty"
            selectedValue={form.difficulty}
            onValueChange={(value) => updateField('difficulty', value)}
            options={DIFFICULTY_LEVELS.map((level) => ({ label: level, value: level }))}
          />

          <PickerField
            label="Terrain type"
            selectedValue={form.terrainType}
            onValueChange={(value) => updateField('terrainType', value)}
            options={TERRAIN_TYPES.map((terrain) => ({ label: terrain, value: terrain }))}
          />

          <ReadOnlyField
            label="Estimated duration"
            icon="schedule"
            // 0 means "not set", so the placeholder shows instead of a meaningless
            // 0h 00m.
            value={
              form.estimatedDurationMins > 0 ? formatDuration(form.estimatedDurationMins) : null
            }
            placeholder="Tap to set hours and minutes"
            onPress={() => setShowDurationPicker(true)}
          />
        </Card>

        {/* ==================== The group ==================== */}
        <SectionHeader style={styles.laterSection}>The group</SectionHeader>

        <Card style={styles.group}>
          <ParkingChoice
            label="Parking available?"
            value={form.parkingAvailable}
            onChange={(value) => updateField('parkingAvailable', value)}
            error={errors.parkingAvailable}
          />

          <Divider style={styles.groupDivider} />

          <PickerField
            label="Group size"
            selectedValue={form.groupSize}
            onValueChange={(value) => updateField('groupSize', value)}
            options={GROUP_SIZE_OPTIONS.map((size) => ({ label: String(size), value: size }))}
          />
        </Card>

        {/* ==================== Notes ==================== */}
        <SectionHeader style={styles.laterSection}>Notes</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Description"
            value={form.description}
            onChangeText={(text) => updateField('description', text)}
            placeholder="Optional notes about this hike"
            multiline
          />
        </Card>
      </ScrollView>

      {/* "Review", not "Save" -- the button's label has to tell the truth about what it
          does, and nothing is written until the confirmation screen. */}
      <ActionBar>
        <AppButton label="Review" icon="check-circle" onPress={handleReview} />
      </ActionBar>

      <DatePickerModal
        visible={showDatePicker}
        title="Hike date"
        // Seeded with the already-chosen date so reopening the picker starts where the
        // user left it, and with today when nothing has been chosen yet.
        value={(form.date && parseIsoDate(form.date)) || new Date()}
        onCancel={() => setShowDatePicker(false)}
        onConfirm={handleDateConfirm}
      />

      <DurationPickerModal
        visible={showDurationPicker}
        totalMinutes={form.estimatedDurationMins}
        onCancel={() => setShowDurationPicker(false)}
        onConfirm={(totalMinutes) => {
          setShowDurationPicker(false);
          updateField('estimatedDurationMins', totalMinutes);
        }}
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
  // Every field carries its own 16dp bottom margin, so the card's bottom padding is
  // dropped to zero to keep the gaps inside the card even.
  group: {
    padding: spacing.md,
    paddingBottom: 0,
  },
  // Sections after the first need air above them to read as a new group.
  laterSection: {
    marginTop: spacing.lg,
  },
  // Cancels the top half of the divider's own margin, because the field above it has
  // already contributed 16dp -- otherwise the rule sits closer to the control below.
  groupDivider: {
    marginTop: 0,
  },
  trailingButton: {
    padding: spacing.sm,
  },
});
