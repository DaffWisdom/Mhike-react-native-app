import { Pressable, StyleSheet, Text, View } from 'react-native';
import FieldLabel from './FieldLabel';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing, typeStyle } from '../util/theme';

/**
 * The "Parking available?" Yes / No choice -- Android's RadioGroup.
 *
 * Nothing is preselected on purpose. Yes and No are equally likely answers, so a
 * default would simply be submitted without being read, and the app would record
 * parking information the user never actually gave.
 *
 * Android has no setError() for a RadioGroup, so AddHikeActivity.markParkingError turns
 * the group's label red and swaps its text for the message. The same effect is
 * reproduced here: the label goes red and becomes the error, and both segments pick up
 * a red outline.
 */
export default function ParkingChoice({ label, value, onChange, error }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const hasError = Boolean(error);

  return (
    <View style={styles.container}>
      <FieldLabel required={!hasError} error={hasError}>
        {hasError ? error : label}
      </FieldLabel>

      <View style={styles.row}>
        <Option
          label="Yes"
          selected={value === true}
          onPress={() => onChange(true)}
          hasError={hasError}
          styles={styles}
        />
        <Option
          label="No"
          selected={value === false}
          onPress={() => onChange(false)}
          hasError={hasError}
          styles={styles}
        />
      </View>
    </View>
  );
}

/**
 * One of the two segments. A filled pill reads more clearly than a small radio dot on a
 * phone screen, and `accessibilityState.checked` keeps the radio semantics for screen
 * readers.
 */
function Option({ label, selected, onPress, hasError, styles }) {
  return (
    <Pressable
      style={[styles.option, selected && styles.optionSelected, hasError && styles.optionError]}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
    >
      <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{label}</Text>
    </Pressable>
  );
}

const getStyles = (colors) => StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    marginTop: spacing.xs,
    gap: spacing.sm,
  },
  option: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizes.touchTarget,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.pill,
  },
  optionSelected: {
    backgroundColor: colors.secondaryContainer,
    borderColor: colors.secondaryContainer,
  },
  optionError: {
    borderColor: colors.error,
  },
  optionText: {
    ...typeStyle.body,
    color: colors.onSurfaceVariant,
  },
  optionTextSelected: {
    color: colors.onSecondaryContainer,
    fontWeight: '700',
  },
});
