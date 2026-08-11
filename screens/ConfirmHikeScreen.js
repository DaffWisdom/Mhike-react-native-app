import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import ActionBar from '../components/ActionBar';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import DetailRow from '../components/DetailRow';
import Divider from '../components/Divider';
import HikeHero from '../components/HikeHero';
import SectionHeader from '../components/SectionHeader';
import StatTile from '../components/StatTile';
import { insertHike, updateHike } from '../db/hikeRepository';
import { useAuth } from '../util/AuthContext';
import {
  EM_DASH,
  formatDuration,
  formatHikeDate,
  formatLength,
  formatParking,
  orDash,
} from '../util/format';
import { showToast } from '../util/toast';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, spacing, typeStyle } from '../util/theme';

/**
 * Feature (a)/(e): the confirmation screen. Explicitly marked, so it is not optional.
 *
 * The entire point of this screen is that NOTHING has been written to the database yet.
 * The hike arrives as a route param, is displayed read-only, and only the "Confirm"
 * button performs the insert or update. Backing out of here leaves the database
 * untouched.
 *
 * It deliberately mirrors the hike detail screen field for field -- same hero, same
 * "at a glance" tiles, same detail card. Reviewing a hike should look exactly like the
 * saved hike will look, so what you approve is what you get. The one difference is the
 * "Not saved yet" chip, which is the whole point of the screen.
 *
 * Both actions sit in a fixed bar at the bottom, with "Confirm" filled and "Go back and
 * edit" as a text button, so the committing action is the visually heavier of the two.
 */
export default function ConfirmHikeScreen({ navigation, route }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { user } = useAuth();
  const { hike } = route.params;

  // Guards against a fast double-tap firing two inserts and saving the hike twice.
  const [saving, setSaving] = useState(false);

  /**
   * Insert or update, decided by whether the hike carries an id.
   *
   * An id is only present when the form was opened in edit mode, so this single check
   * is what stops editing a hike from creating a second copy of it.
   *
   * Async because insertHike reads the owner out of the session itself rather than
   * being handed one -- no user id is passed on the insert path at all, so this screen
   * cannot get the ownership stamp wrong.
   */
  async function handleSave() {
    if (saving) return;
    setSaving(true);

    try {
      if (hike.id === null || hike.id === undefined) {
        await insertHike(hike);
      } else {
        // The update path still passes the id, as an ownership predicate rather than a
        // value to write: `user_id` is never in the SET list, so editing a hike cannot
        // change who owns it, and a hike that is not yours simply updates no rows.
        const changed = updateHike(hike, user.id);
        if (changed === 0) {
          throw new Error('That hike is no longer available.');
        }
      }

      showToast('Hike saved');

      // popToTop clears both this screen and the form off the stack, so pressing back
      // from the list cannot return the user into a form they have already submitted.
      navigation.popToTop();
    } catch (error) {
      setSaving(false);
      Alert.alert('Could not save hike', String(error.message ?? error));
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.prompt}>Please check the details before saving.</Text>

        <HikeHero
          name={hike.name}
          location={hike.location}
          difficulty={hike.difficulty}
          flag="Not saved yet"
        />

        {/* ===== At a glance =====
            The four numbers a hiker checks before setting off, pulled out of the list
            of fields into a 2x2 grid so they can be read without reading the labels. */}
        <SectionHeader style={styles.section}>At a glance</SectionHeader>

        <View style={styles.tileRow}>
          <StatTile icon="event" label="Date" value={formatHikeDate(hike.date)} />
          <StatTile icon="straighten" label="Length" value={formatLength(hike.length)} />
        </View>

        <View style={[styles.tileRow, styles.tileRowSecond]}>
          <StatTile
            icon="schedule"
            label="Duration"
            value={
              hike.estimatedDurationMins > 0
                ? formatDuration(hike.estimatedDurationMins)
                : EM_DASH
            }
          />
          <StatTile icon="group" label="Group size" value={String(hike.groupSize)} />
        </View>

        {/* ===== Everything else, grouped in one card =====
            Every entered value is shown, including the optional ones, so "review" means
            reviewing the whole record rather than just the required fields. */}
        <SectionHeader style={styles.section}>Details</SectionHeader>

        <Card style={styles.detailsCard}>
          <DetailRow
            icon="local-parking"
            label="Parking available"
            value={formatParking(hike.parkingAvailable)}
          />
          <Divider />
          <DetailRow icon="terrain" label="Terrain" value={orDash(hike.terrainType)} />
          <Divider />
          {/* Description last: it is the longest value, so it does not push the short,
              scannable rows down the card. */}
          <DetailRow icon="notes" label="Description" value={orDash(hike.description)} />
        </Card>
      </ScrollView>

      <ActionBar>
        <AppButton label="Confirm & Save" icon="check-circle" onPress={handleSave} />
        {/* goBack() returns to the form screen that is still mounted underneath this
            one, so every value the user typed is still there. Navigating to a fresh
            form and trying to pass the values back would lose focus state and any
            half-typed text. */}
        <AppButton
          label="Go back and edit"
          variant="text"
          icon="edit"
          onPress={() => navigation.goBack()}
          style={styles.editButton}
        />
      </ActionBar>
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
    paddingBottom: spacing.lg,
  },
  prompt: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    marginBottom: spacing.md,
  },
  section: {
    marginTop: spacing.lg,
  },
  tileRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  tileRowSecond: {
    marginTop: spacing.sm,
  },
  detailsCard: {
    padding: spacing.md,
  },
  editButton: {
    marginTop: spacing.xs,
  },
});
