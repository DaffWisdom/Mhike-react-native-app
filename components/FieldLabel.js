import { StyleSheet, Text } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { typeStyle } from '../util/theme';

/**
 * The small caps label that sits above the value it describes
 * (Widget.MHike.FieldLabel).
 *
 * Used by every form field and every read-only detail row, which is why a label looks
 * the same on the entry form, the confirmation screen and the detail screen.
 *
 * `error` turns it red. That is not decoration: a radio group has no equivalent of a
 * text field's inline error, so the parking question reports its failure by recolouring
 * this label and swapping its text -- the same trick AddHikeActivity.markParkingError
 * uses on Android.
 */
export default function FieldLabel({ children, required = false, error = false, style }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <Text style={[styles.label, error && styles.error, style]}>
      {children}
      {required ? <Text style={styles.asterisk}> *</Text> : null}
    </Text>
  );
}

const getStyles = (colors) => StyleSheet.create({
  label: {
    ...typeStyle.overline,
    color: colors.onSurfaceVariant,
  },
  error: {
    color: colors.error,
  },
  asterisk: {
    color: colors.error,
  },
});
