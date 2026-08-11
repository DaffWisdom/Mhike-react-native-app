import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, Text, View } from 'react-native';
import Card from './Card';
import Chip from './Chip';
import { difficultyColors } from '../util/difficultyStyle';
import { formatHikeDate, formatLength } from '../util/format';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * One hike card in a list. The React Native equivalent of Android's item_hike.xml.
 *
 * The row is built as a scanning aid rather than a dump of fields: the name leads, the
 * difficulty sits opposite it as a colour-coded chip, and the three facts a hiker
 * actually picks a walk on -- where, when, how far -- follow underneath with an icon
 * each. The coloured strip down the leading edge repeats the difficulty as a shape as
 * well as a colour, so the list is still readable if the hues are hard to tell apart.
 *
 * Deliberately used by BOTH the hike list and the search results, exactly as the
 * Android adapter is shared between HikeListActivity and SearchActivity, so a hike
 * looks the same wherever it appears.
 */
export default function HikeRow({ hike, onPress }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const difficultyPair = difficultyColors(colors, hike.difficulty);

  return (
    <Card
      style={styles.card}
      onPress={onPress}
      accessibilityLabel={`${hike.name}, ${hike.location}, ${formatHikeDate(hike.date)}`}
    >
      <View style={styles.row}>
        {/* Difficulty as a colour strip. Decorative: the chip states it in words. */}
        <View style={[styles.accent, { backgroundColor: difficultyPair.container }]} />

        <View style={styles.body}>
          <View style={styles.titleRow}>
            {/* numberOfLines keeps a long hike name on one line and ellipsises it, so a
                long name cannot push the difficulty chip off the card. */}
            <Text style={styles.name} numberOfLines={1}>
              {hike.name}
            </Text>
            <Chip
              label={hike.difficulty}
              container={difficultyPair.container}
              onContainer={difficultyPair.onContainer}
              style={styles.difficulty}
            />
          </View>

          {/* Where. */}
          <View style={styles.metaRow}>
            <MaterialIcons name="place" size={sizes.iconSm} color={colors.onSurfaceVariant} />
            <Text style={styles.meta} numberOfLines={1}>
              {hike.location}
            </Text>
          </View>

          {/* When, and how far. Two facts on one line keeps the row compact. */}
          <View style={styles.metaRowTight}>
            <MaterialIcons name="event" size={sizes.iconSm} color={colors.onSurfaceVariant} />
            <Text style={styles.metaFixed} numberOfLines={1}>
              {formatHikeDate(hike.date)}
            </Text>

            <MaterialIcons
              name="straighten"
              size={sizes.iconSm}
              color={colors.onSurfaceVariant}
              style={styles.secondIcon}
            />
            <Text style={styles.meta} numberOfLines={1}>
              {formatLength(hike.length)}
            </Text>
          </View>
        </View>
      </View>
    </Card>
  );
}

const getStyles = (colors) => StyleSheet.create({
  card: {
    marginHorizontal: screenGutter,
    marginTop: spacing.sm,
  },
  row: {
    flexDirection: 'row',
  },
  // No fixed height: alignItems defaults to 'stretch', so the strip grows to whatever
  // height the text beside it ends up needing.
  accent: {
    width: sizes.accentStrip,
  },
  body: {
    flex: 1,
    padding: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    ...typeStyle.titleSmall,
    // flex: 1 makes the name take the leftover width and forces the chip to sit hard
    // against the right edge.
    flex: 1,
    color: colors.onSurface,
    marginRight: spacing.sm,
  },
  difficulty: {
    // Overrides the chip's own alignSelf so it centres against the name's line box.
    alignSelf: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  metaRowTight: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  meta: {
    ...typeStyle.caption,
    flex: 1,
    color: colors.onSurfaceVariant,
    marginLeft: spacing.sm,
  },
  // The date takes only the width it needs, so the length that follows it sits
  // immediately after rather than being pushed to the far edge.
  metaFixed: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    marginLeft: spacing.sm,
  },
  secondIcon: {
    marginLeft: spacing.md,
  },
});
