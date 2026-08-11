import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing, typeStyle } from '../util/theme';

/**
 * A labelled tick box, used for "Remember me" on the login screen.
 *
 * The whole row is the touch target, not just the small square, because a 20dp box is
 * well under the 48dp accessibility floor and is genuinely hard to hit one-handed.
 * `accessibilityRole="checkbox"` with a `checked` state is what tells a screen reader
 * this is a toggle and which way it is currently set.
 */
export default function Checkbox({ label, checked, onChange, style }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  return (
    <Pressable
      style={[styles.row, style]}
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
    >
      <Pressable
        style={[styles.box, checked && styles.boxChecked]}
        onPress={() => onChange(!checked)}
        // The box itself is not separately focusable: it is decoration inside a row that
        // already announces itself, and a second stop would make the row read twice.
        accessibilityElementsHidden
        importantForAccessibility="no"
      >
        {checked ? (
          <MaterialIcons name="check" size={sizes.iconSm} color={colors.onPrimary} />
        ) : null}
      </Pressable>

      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const getStyles = (colors) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizes.touchTarget,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: radius.sm / 2,
    borderWidth: 2,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  label: {
    ...typeStyle.caption,
    flex: 1,
    color: colors.onSurface,
    marginLeft: spacing.sm,
  },
});
