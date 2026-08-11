import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Card from './Card';
import { formatObservationDateTime } from '../util/format';
import { useTheme } from '../util/ThemeContext';
import { fontSize, sizes, spacing, typeStyle } from '../util/theme';

/**
 * One observation card inside the hike detail screen (item_observation.xml).
 *
 * An observation is a note, so the note itself is the largest thing in the row and the
 * category/time line sits under it as supporting detail. The leading tinted disc gives
 * the list a consistent left edge to scan down.
 *
 * The row has two separate touch targets: tapping the body opens the observation for
 * editing, tapping the bin deletes it. They are separate Pressables, and the bin is a
 * full 48dp target held at the far end, so reaching for delete can never be misread as
 * a tap on the row and vice versa.
 */
export default function ObservationRow({ observation, onPress, onDelete }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  // The meta line reads "Category · Sat, 12 Jul 2025 14:30", but the category is
  // optional, so when it is unset the separator has to disappear with it rather than
  // leaving a stray middot at the start of the line.
  const timestamp = formatObservationDateTime(observation.observedAt);
  const meta = observation.category ? `${observation.category} · ${timestamp}` : timestamp;

  return (
    <Card variant="container" style={styles.card}>
      <View style={styles.row}>
        <Pressable
          style={styles.body}
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`Observation: ${observation.observation}. ${meta}. Opens for editing.`}
        >
          <View style={styles.badge}>
            <MaterialIcons
              name="visibility"
              size={sizes.iconLg}
              color={colors.onSecondaryContainer}
            />
          </View>

          <View style={styles.text}>
            <Text style={styles.observation} numberOfLines={3}>
              {observation.observation}
            </Text>
            <Text style={styles.meta}>{meta}</Text>
          </View>
        </Pressable>

        <Pressable
          style={styles.deleteButton}
          onPress={onDelete}
          accessibilityRole="button"
          accessibilityLabel={`Delete observation: ${observation.observation}`}
        >
          <MaterialIcons
            name="delete-outline"
            size={sizes.iconLg}
            color={colors.onSurfaceVariant}
          />
        </Pressable>
      </View>
    </Card>
  );
}

const getStyles = (colors) => StyleSheet.create({
  card: {
    marginTop: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
    paddingVertical: spacing.md,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    width: sizes.badge,
    height: sizes.badge,
    borderRadius: sizes.badge / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondaryContainer,
  },
  text: {
    flex: 1,
    marginLeft: spacing.md,
  },
  observation: {
    ...typeStyle.body,
    color: colors.onSurface,
  },
  meta: {
    ...typeStyle.caption,
    // A step smaller than a normal caption: this line is supporting detail under the
    // note, not a peer of it.
    fontSize: fontSize.label,
    color: colors.onSurfaceVariant,
    marginTop: spacing.xs,
  },
  deleteButton: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
