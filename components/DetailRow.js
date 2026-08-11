import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, Text, View } from 'react-native';
import FieldLabel from './FieldLabel';
import { useTheme } from '../util/ThemeContext';
import { sizes, spacing, typeStyle } from '../util/theme';

/**
 * One read-only icon + label + value row inside a details card.
 *
 * Shared by the confirmation screen, the detail screen and the profile screen, so a
 * saved value looks identical wherever it is read back. That matters most between the
 * first two: if the review step laid values out differently from the detail screen, it
 * would not really be a review of what you are about to get.
 *
 * This replaces the older LabelledValue, which drew its own bottom border; the rule
 * between rows is now a separate Divider, so an optional row that is hidden takes its
 * rule with it.
 */
export default function DetailRow({ icon, label, value, style }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  return (
    <View style={[styles.row, style]}>
      <MaterialIcons name={icon} size={sizes.iconLg} color={colors.onSurfaceVariant} />
      <View style={styles.text}>
        <FieldLabel>{label}</FieldLabel>
        <Text style={styles.value}>{value}</Text>
      </View>
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    // Aligned to the top, not centred: a long description wraps over several lines and
    // its icon must stay level with the label rather than drifting to the middle.
    alignItems: 'flex-start',
  },
  text: {
    flex: 1,
    marginLeft: spacing.md,
  },
  value: {
    ...typeStyle.body,
    color: colors.onSurface,
    marginTop: spacing.xs,
  },
});
