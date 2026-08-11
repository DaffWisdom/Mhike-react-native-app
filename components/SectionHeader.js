import { StyleSheet, Text } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { spacing, typeStyle } from '../util/theme';

/**
 * The small caps header introducing a group of related fields
 * (Widget.MHike.SectionHeader).
 *
 * Every long screen in the app is broken into labelled groups rather than one unbroken
 * column of fields: eleven inputs in a row is intimidating and hard to proof-read. This
 * is the label that names each group, and it is drawn in the brand colour so the groups
 * are findable when scrolling quickly.
 */
export default function SectionHeader({ children, style }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return <Text style={[styles.header, style]}>{children}</Text>;
}

const getStyles = (colors) => StyleSheet.create({
  header: {
    ...typeStyle.overline,
    color: colors.primary,
    marginLeft: spacing.xs,
    marginBottom: spacing.sm,
  },
});
