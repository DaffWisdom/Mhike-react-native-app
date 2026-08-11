import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing, typeStyle } from '../util/theme';

/**
 * The app's button, in five variants -- the Widget.MHike.Button family from styles.xml.
 *
 *   filled   - the main action on a screen (Review, Confirm & Save). Pill-shaped and
 *              56dp tall: a comfortable primary target on a phone held one-handed.
 *   outlined - the alternative action of equal weight (Change password, Log out)
 *   tonal    - a secondary action sitting inside content (Add observation, Add first
 *              hike). Shorter, because it is not the screen's main target.
 *   text     - the lightest action, for "go back and edit" style escapes
 *   danger   - destructive actions, outlined in red
 *
 * One component rather than five keeps height, radius and text weight consistent, so
 * every screen's buttons line up with each other. `primary` and `secondary` are kept as
 * aliases of `filled` and `outlined` so older call sites still read correctly.
 */
export default function AppButton({
  label,
  onPress,
  variant = 'filled',
  icon,
  disabled = false,
  style,
}) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const resolved = VARIANT_ALIASES[variant] ?? variant;
  const variantStyles = getVariantStyles(styles)[resolved] ?? getVariantStyles(styles).filled;
  const labelColor = StyleSheet.flatten(variantStyles.label).color;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        variantStyles.button,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
    >
      {/* The icon sits before the label (Android's iconGravity="textStart") and takes
          the label's colour, so a variant only has to declare one foreground colour. */}
      {icon ? (
        <MaterialIcons
          name={icon}
          size={sizes.iconMd}
          color={labelColor}
          style={styles.icon}
        />
      ) : null}
      <Text style={[styles.label, variantStyles.label]}>{label}</Text>
    </Pressable>
  );
}

const VARIANT_ALIASES = {
  primary: 'filled',
  secondary: 'outlined',
};

const getStyles = (colors) => StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizes.buttonHeight,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
  },
  // A pressed state matters here: these buttons write to the database, and without
  // visible feedback a user cannot tell whether their tap registered.
  pressed: {
    opacity: 0.75,
  },
  disabled: {
    opacity: 0.4,
  },
  icon: {
    marginRight: spacing.sm,
  },
  label: {
    ...typeStyle.body,
    fontWeight: '700',
    letterSpacing: 0.16,
  },

  filledButton: {
    backgroundColor: colors.primary,
  },
  filledLabel: {
    color: colors.onPrimary,
  },

  outlinedButton: {
    borderWidth: 1,
    borderColor: colors.outline,
  },
  outlinedLabel: {
    color: colors.primary,
  },

  // Shorter and quieter than the primary variants, and caption sized rather than body
  // sized, because a tonal button never carries a screen's main action.
  tonalButton: {
    minHeight: sizes.touchTarget,
    backgroundColor: colors.secondaryContainer,
  },
  tonalLabel: {
    fontSize: typeStyle.caption.fontSize,
    color: colors.onSecondaryContainer,
  },

  textButton: {
    minHeight: sizes.touchTarget,
  },
  textLabel: {
    fontSize: typeStyle.caption.fontSize,
    color: colors.primary,
  },

  dangerButton: {
    borderWidth: 1,
    borderColor: colors.error,
  },
  dangerLabel: {
    color: colors.error,
  },
});

// Looked up by name so the variant prop maps straight onto a pair of styles.
const getVariantStyles = (styles) => ({
  filled: { button: styles.filledButton, label: styles.filledLabel },
  outlined: { button: styles.outlinedButton, label: styles.outlinedLabel },
  tonal: { button: styles.tonalButton, label: styles.tonalLabel },
  text: { button: styles.textButton, label: styles.textLabel },
  danger: { button: styles.dangerButton, label: styles.dangerLabel },
});
