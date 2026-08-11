import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, Text, View } from 'react-native';
import Card from './Card';
import Chip from './Chip';
import { difficultyColors } from '../util/difficultyStyle';
import { useTheme } from '../util/ThemeContext';
import { sizes, spacing, typeStyle } from '../util/theme';

/**
 * The brand-coloured block at the top of the confirmation and detail screens: which
 * hike this is, where it is, and how hard it is.
 *
 * Both screens use this same component on purpose. Reviewing a hike should look exactly
 * like the saved hike will look, so what you approve is what you get. The one
 * difference is the "Not saved yet" chip, which is the whole point of the review step
 * and is passed in through `flag`.
 */
export default function HikeHero({ name, location, difficulty, flag }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const difficultyPair = difficultyColors(colors, difficulty);

  return (
    <Card variant="accent">
      <View style={styles.body}>
        {flag ? (
          <Chip
            label={flag}
            container={colors.tertiaryContainer}
            onContainer={colors.onTertiaryContainer}
            style={styles.flag}
          />
        ) : null}

        <Text style={styles.name}>{name}</Text>

        <View style={styles.locationRow}>
          <MaterialIcons
            name="place"
            size={sizes.iconMd}
            color={colors.onPrimaryContainer}
          />
          <Text style={styles.location}>{location}</Text>
        </View>

        <Chip
          label={difficulty}
          icon="flag"
          container={difficultyPair.container}
          onContainer={difficultyPair.onContainer}
          style={styles.difficulty}
        />
      </View>
    </Card>
  );
}

const getStyles = (colors) => StyleSheet.create({
  body: {
    padding: spacing.lg,
  },
  flag: {
    marginBottom: spacing.sm,
  },
  name: {
    ...typeStyle.headline,
    color: colors.onPrimaryContainer,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  location: {
    ...typeStyle.body,
    flex: 1,
    color: colors.onPrimaryContainer,
    marginLeft: spacing.sm,
  },
  difficulty: {
    marginTop: spacing.md,
  },
});
