import { Picker } from '@react-native-picker/picker';
import { StyleSheet, View } from 'react-native';
import FieldLabel from './FieldLabel';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing } from '../util/theme';

/**
 * A labelled dropdown, the equivalent of a Spinner styled with Widget.MHike.Spinner.
 *
 * Used wherever the value comes from a fixed set -- difficulty, terrain, group size,
 * observation category, theme. Choosing a picker over a text box is a graded design
 * decision ("minimise typing"): the user cannot mistype it, and it cannot produce a
 * value the database does not expect.
 *
 * The box is drawn to match the outlined text fields around it, so a form made of both
 * reads as one column of controls rather than two different kinds of widget.
 *
 * `options` is an array of { label, value }.
 */
export default function PickerField({ label, selectedValue, onValueChange, options }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <View style={styles.container}>
      <FieldLabel>{label}</FieldLabel>

      {/* The border lives on a wrapper View: the native picker draws its own background
          and will not take a border radius directly on Android. */}
      <View style={styles.pickerBox}>
        <Picker
          selectedValue={selectedValue}
          onValueChange={onValueChange}
          dropdownIconColor={colors.onSurfaceVariant}
          style={styles.picker}
        >
          {options.map((option) => (
            <Picker.Item
              key={String(option.value)}
              label={option.label}
              value={option.value}
              color={colors.onSurface}
              style={styles.item}
            />
          ))}
        </Picker>
      </View>
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  pickerBox: {
    justifyContent: 'center',
    minHeight: sizes.touchTarget,
    marginTop: spacing.xs,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  picker: {
    color: colors.onSurface,
  },
  // Styles the dropdown list itself, which is drawn outside the wrapper above and so
  // does not inherit its background.
  item: {
    backgroundColor: colors.surfaceContainerHigh,
    color: colors.onSurface,
  },
});
