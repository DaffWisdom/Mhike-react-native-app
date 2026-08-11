import { StyleSheet, View } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { spacing } from '../util/theme';

/**
 * The hairline rule between rows inside a card (Widget.MHike.Divider).
 *
 * A separate component rather than a border on each row, because an optional row that
 * is hidden must take its rule with it -- a border left behind would leave a line
 * floating in the middle of the card.
 */
export default function Divider({ style }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return <View style={[styles.divider, style]} />;
}

const getStyles = (colors) => StyleSheet.create({
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.outlineVariant,
    marginVertical: spacing.md,
  },
});
