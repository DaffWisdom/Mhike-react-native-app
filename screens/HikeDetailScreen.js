import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useLayoutEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import DetailRow from '../components/DetailRow';
import Divider from '../components/Divider';
import HikeHero from '../components/HikeHero';
import ObservationRow from '../components/ObservationRow';
import SectionHeader from '../components/SectionHeader';
import StatTile from '../components/StatTile';
import { deleteHike, getHikeById } from '../db/hikeRepository';
import { deleteObservation, getObservationsByHikeId } from '../db/observationRepository';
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
import { screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * Feature (b)/(f): the full detail of one hike, plus its observations (feature c).
 *
 * Opened with only the hike's id. The row is re-read from the database on every focus,
 * so the screen shows what is actually stored rather than a snapshot passed in from the
 * list. If the row has gone, the screen closes itself instead of displaying data that
 * no longer exists.
 *
 * Laid out in three tiers rather than as ten label/value pairs in a column, which reads
 * as a database dump: a hero card answering "which hike is this", a grid of the four
 * numbers a hiker checks before setting off, and the remaining detail in a grouped
 * card. Observations follow at the bottom as their own section.
 */
export default function HikeDetailScreen({ navigation, route }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { user } = useAuth();
  const { hikeId } = route.params;

  const [hike, setHike] = useState(null);
  const [observations, setObservations] = useState([]);

  const load = useCallback(() => {
    const found = getHikeById(hikeId, user.id);

    if (!found) {
      // Deleted while this screen was in the back stack, or belonging to another
      // account -- back out rather than render a screen full of blanks.
      navigation.goBack();
      return;
    }

    setHike(found);
    // The observation query re-checks the parent hike's owner for itself rather than
    // relying on the check above having happened -- ownership is enforced in the
    // repository, not by the order of calls in a screen.
    setObservations(getObservationsByHikeId(hikeId, user.id));
  }, [hikeId, navigation, user.id]);

  useFocusEffect(load);

  const handleDelete = useCallback(() => {
    if (!hike) return;

    // Every delete is confirmed first, and the message names the hike and warns about
    // the observations that will go with it, so the user knows the full consequence.
    Alert.alert(
      'Delete this hike?',
      `"${hike.name}" and any of its observations will be permanently deleted. `
        + 'This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteHike(hike.id, user.id);
            showToast('Hike deleted');
            navigation.goBack();
          },
        },
      ],
    );
  }, [hike, navigation, user.id]);

  const handleDeleteObservation = useCallback(
    (observation) => {
      Alert.alert(
        'Delete this observation?',
        'This cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => {
              const removed = deleteObservation(observation.id, user.id);
              setObservations(getObservationsByHikeId(hikeId, user.id));
              // 0 means the repository refused: the observation, or its hike, is gone or
              // was never this user's. Say so rather than claiming a delete that did not
              // happen.
              showToast(removed > 0 ? 'Observation deleted' : 'That observation is no longer available');
            },
          },
        ],
      );
    },
    [hikeId, user.id],
  );

  // Icon buttons rather than text, matching the Android toolbar's action items, so the
  // header stays readable however long the hike's title is.
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerActions}>
          <Pressable
            style={styles.headerButton}
            onPress={() => hike && navigation.navigate('AddHike', { hike })}
            accessibilityRole="button"
            accessibilityLabel="Edit this hike"
          >
            <MaterialIcons name="edit" size={sizes.iconLg} color={colors.onSurface} />
          </Pressable>
          <Pressable
            style={styles.headerButton}
            onPress={handleDelete}
            accessibilityRole="button"
            accessibilityLabel="Delete this hike"
          >
            <MaterialIcons name="delete-outline" size={sizes.iconLg} color={colors.error} />
          </Pressable>
        </View>
      ),
    });
  }, [navigation, hike, handleDelete, colors]);

  // First render happens before the focus effect has loaded the row.
  if (!hike) {
    return <View style={styles.screen} />;
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <HikeHero name={hike.name} location={hike.location} difficulty={hike.difficulty} />

      {/* ===== The four numbers, as a 2x2 grid of tiles ===== */}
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
            hike.estimatedDurationMins > 0 ? formatDuration(hike.estimatedDurationMins) : EM_DASH
          }
        />
        <StatTile icon="group" label="Group size" value={String(hike.groupSize)} />
      </View>

      {/* ===== Everything else, grouped in one card ===== */}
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
        <DetailRow icon="notes" label="Description" value={orDash(hike.description)} />
      </Card>

      {/* ===== Observations =====
          The heading and its action share a row, so adding an observation is offered
          exactly where the observations are, not at the bottom of the screen. */}
      <View style={styles.observationsHeader}>
        <Text style={styles.observationsTitle}>Observations</Text>
        <AppButton
          label="Add"
          variant="tonal"
          icon="add"
          onPress={() => navigation.navigate('AddObservation', { hikeId: hike.id })}
        />
      </View>

      {/* Rendered with map inside the ScrollView rather than a FlatList. A hike has a
          handful of observations at most, so virtualisation buys nothing, and nesting a
          FlatList inside a ScrollView breaks scrolling and logs a warning. */}
      {observations.length === 0 ? (
        <View style={styles.observationsEmpty}>
          <MaterialIcons
            name="visibility"
            size={sizes.iconLg}
            color={colors.onSurfaceVariant}
          />
          <Text style={styles.observationsEmptyText}>
            No observations yet. Tap Add to record one.
          </Text>
        </View>
      ) : (
        observations.map((observation) => (
          <ObservationRow
            key={observation.id}
            observation={observation}
            onPress={() =>
              navigation.navigate('AddObservation', { hikeId: hike.id, observation })
            }
            onDelete={() => handleDeleteObservation(observation)}
          />
        ))
      )}
    </ScrollView>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: screenGutter,
    paddingBottom: spacing.xl,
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
  observationsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
  },
  observationsTitle: {
    ...typeStyle.title,
    flex: 1,
    color: colors.onSurface,
    marginRight: spacing.sm,
  },
  observationsEmpty: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  observationsEmptyText: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
