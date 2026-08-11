import { Modal, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { radius, spacing } from '../util/theme';

/**
 * The shell every centred dialog in the app is built in: the date picker, the time
 * picker and the duration picker.
 *
 * WHY THE TWO TRANSLUCENCY PROPS MATTER
 * -------------------------------------
 * On Android a Modal is its own window. By default that window is inset by the system
 * bars, but under the edge-to-edge layout Expo 54 enables it is still laid out at full
 * screen height -- so `justifyContent: 'center'` centres the content against a box that
 * is offset downwards from what the user actually sees, and a tall dialog drifts down
 * the screen until it sits behind whatever is pinned to the bottom of the page.
 *
 * `statusBarTranslucent` makes the modal window start at the true top of the screen and
 * `navigationBarTranslucent` makes it end at the true bottom, so the window and the
 * screen finally agree on where the middle is. React Native warns if the second is used
 * without the first, which is why they always travel together.
 *
 * Keeping this in one component rather than repeating the Modal in each picker means
 * there is exactly one place this can be got wrong.
 */
export default function Dialog({ visible, onDismiss, children, style }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
      statusBarTranslucent
      navigationBarTranslucent
    >
      {/* Tapping the dimmed backdrop dismisses, which is the standard dialog behaviour
          on Android and stops the dialog feeling like a trap. */}
      <Pressable style={styles.backdrop} onPress={onDismiss}>
        {/* This inner Pressable swallows taps so tapping the dialog itself does not
            dismiss it. */}
        <Pressable style={[styles.dialog, style]} onPress={() => {}}>
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const getStyles = (colors) => StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.scrim,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  dialog: {
    // A ceiling rather than a fixed height: it never engages on a normal phone, and on
    // a very short screen it stops the dialog growing past the edges instead of pushing
    // its buttons out of reach.
    maxHeight: '90%',
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceContainerHigh,
    // Clips a coloured header to the dialog's rounded top corners.
    overflow: 'hidden',
  },
});
