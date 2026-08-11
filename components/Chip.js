import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing, typeStyle } from '../util/theme';

/**
 * A read-only chip (Widget.MHike.Chip.Display).
 *
 * It labels a value, it is not tappable -- so there is no press state and no
 * accessibility button role. Used for the difficulty on a hike row and hero card, the
 * "Not saved yet" flag on the confirmation screen, the active-filter count on search,
 * and the version number on About.
 *
 * The colours are passed in rather than fixed, because the difficulty chip's pair comes
 * from difficultyStyle.js and changes with the value being displayed.
 */
export default function Chip({ label, icon, container, onContainer, style }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const background = container ?? colors.secondaryContainer;
  const foreground = onContainer ?? colors.onSecondaryContainer;

  return (
    <View style={[styles.chip, { backgroundColor: background }, style]}>
      {icon ? (
        <MaterialIcons
          name={icon}
          size={sizes.iconSm}
          color={foreground}
          style={styles.icon}
        />
      ) : null}
      <Text style={[styles.label, { color: foreground }]}>{label}</Text>
    </View>
  );
}

const getStyles = () => StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    minHeight: 28,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
  },
  icon: {
    marginRight: spacing.xs,
  },
  label: {
    ...typeStyle.overline,
  },
});
