import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, Text, View } from 'react-native';
import AppButton from './AppButton';
import { useTheme } from '../util/ThemeContext';
import { sizes, spacing, typeStyle } from '../util/theme';

/**
 * What a list shows in place of the rows it does not have.
 *
 * Every list in the app uses this. A blank screen leaves the user unsure whether the
 * app is broken, still loading, or genuinely empty, so an empty list always explains
 * what the screen is for and -- where there is one -- offers the action, rather than
 * leaving a blank rectangle and expecting the user to find the button on their own.
 *
 * The artwork is a large glyph on a tinted disc, big enough to read as an illustration
 * rather than as a stray icon.
 */
export default function EmptyState({
  icon = 'terrain',
  title,
  message,
  actionLabel,
  onAction,
}) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  return (
    <View style={styles.container}>
      <View style={styles.art}>
        <MaterialIcons
          name={icon}
          size={sizes.emptyArt - spacing.lg * 2}
          color={colors.onSecondaryContainer}
        />
      </View>

      {title ? <Text style={styles.title}>{title}</Text> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}

      {/* Tonal, not filled: the screen's primary action is the floating button, and two
          competing filled buttons on one empty screen would be one too many. */}
      {actionLabel && onAction ? (
        <AppButton
          label={actionLabel}
          variant="tonal"
          icon="add"
          onPress={onAction}
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  art: {
    width: sizes.emptyArt,
    height: sizes.emptyArt,
    borderRadius: sizes.emptyArt / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondaryContainer,
  },
  title: {
    ...typeStyle.title,
    color: colors.onSurface,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  message: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  action: {
    marginTop: spacing.lg,
  },
});
