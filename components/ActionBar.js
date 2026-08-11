import { StyleSheet, View } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, spacing } from '../util/theme';

/**
 * The fixed bar of buttons pinned below a scrolling form.
 *
 * Used by the hike form ("Review"), the confirmation screen ("Confirm" / "Go back and
 * edit") and the observation form ("Save"). Keeping the commit action out of the scroll
 * area means it stays reachable with the keyboard open and never has to be hunted for
 * at the bottom of a long form.
 *
 * Its own surface tone is what separates it from the form above, so it reads as a fixed
 * control rather than as the next field in the list.
 */
export default function ActionBar({ children, style }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return <View style={[styles.bar, style]}>{children}</View>;
}

const getStyles = (colors) => StyleSheet.create({
  bar: {
    backgroundColor: colors.surfaceContainer,
    paddingHorizontal: screenGutter,
    paddingVertical: spacing.md,
  },
});
