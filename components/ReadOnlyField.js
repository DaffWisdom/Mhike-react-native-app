import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import FieldLabel from './FieldLabel';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing, typeStyle } from '../util/theme';

/**
 * A field that looks like a text input but cannot be typed into -- tapping it opens a
 * picker instead. Used for the hike date, the estimated duration, the observation
 * timestamp and the two search date bounds.
 *
 * Making these non-typeable is deliberate. A date typed by hand could arrive in any
 * format, and the whole date-range search depends on every stored date being exactly
 * ISO yyyy-MM-dd. Forcing the value to come from a picker makes a malformed date
 * impossible rather than merely unlikely.
 *
 * The trailing icon names the picker that will open (a calendar for a date, a clock for
 * a duration), which is the same signal Android's endIconDrawable gives.
 */
export default function ReadOnlyField({
  label,
  value,
  placeholder,
  onPress,
  error,
  required = false,
  compact = false,
  icon = 'event',
}) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const hasValue = Boolean(value);

  return (
    <View style={[styles.container, compact && styles.compact]}>
      <FieldLabel required={required}>{label}</FieldLabel>

      {/* The whole field is the touch target, not just the trailing icon, so the field
          behaves the way a user expects a date box to behave. */}
      <Pressable
        style={[styles.field, error && styles.fieldError]}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${label}. ${hasValue ? value : 'Not set'}. Opens a picker.`}
      >
        <Text style={[styles.value, !hasValue && styles.placeholder]} numberOfLines={1}>
          {hasValue ? value : placeholder}
        </Text>
        <MaterialIcons name={icon} size={sizes.iconMd} color={colors.onSurfaceVariant} />
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  compact: {
    flex: 1,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizes.touchTarget,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },
  fieldError: {
    borderColor: colors.error,
    borderWidth: 2,
  },
  value: {
    ...typeStyle.body,
    flex: 1,
    color: colors.onSurface,
    marginRight: spacing.sm,
  },
  placeholder: {
    color: colors.onSurfaceVariant,
  },
  error: {
    ...typeStyle.caption,
    color: colors.error,
    marginTop: spacing.xs,
    marginLeft: spacing.xs,
  },
});
