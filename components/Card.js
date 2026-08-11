import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { radius } from '../util/theme';

/**
 * The app's card, in three tones. The equivalent of Widget.MHike.Card in styles.xml.
 *
 *   default  - the standard grouping container for a set of fields
 *   container - a step brighter, for a card that sits on top of other cards (the
 *               search criteria panel, an observation row inside the detail screen)
 *   accent   - carries brand colour, used for the one "hero" block per screen
 *
 * Flat and tonal rather than raised: a card is separated from the page by a fill and a
 * hairline outline instead of a shadow, because a shadow is invisible in dark mode.
 *
 * Passing `onPress` turns the card into a button and adds a pressed state, which is
 * what the hike and observation rows use.
 */
export default function Card({ children, variant = 'default', onPress, style, ...rest }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const variantStyle = styles[variant] ?? styles.default;

  if (!onPress) {
    return <View style={[styles.card, variantStyle, style]}>{children}</View>;
  }

  return (
    <Pressable
      style={({ pressed }) => [styles.card, variantStyle, pressed && styles.pressed, style]}
      onPress={onPress}
      accessibilityRole="button"
      {...rest}
    >
      {children}
    </Pressable>
  );
}

const getStyles = (colors) => StyleSheet.create({
  card: {
    borderRadius: radius.md,
    // overflow:hidden is what lets a child (the hike row's accent strip) run to the
    // card's edge and still be clipped to its rounded corners.
    overflow: 'hidden',
  },
  // A pressed state matters on a tappable card: without visible feedback a user cannot
  // tell whether their tap registered.
  pressed: {
    opacity: 0.7,
  },

  default: {
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  container: {
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  accent: {
    backgroundColor: colors.primaryContainer,
    borderRadius: radius.lg,
  },
});
