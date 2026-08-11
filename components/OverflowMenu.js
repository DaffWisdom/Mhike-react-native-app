import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing, typeStyle } from '../util/theme';

/**
 * The three-dot toolbar menu, holding "Delete all hikes".
 *
 * Android gets this for free from the Activity's options menu; React Navigation has no
 * equivalent, so it is a header button plus a small positioned Modal. A Modal is used
 * rather than an absolutely positioned View because the menu has to float above the
 * list and the floating action button, and a Modal is the only reliable way to escape
 * the parent's stacking context.
 *
 * It is drawn on `surfaceContainerHigh` -- a step brighter than the page -- because
 * that is how Material 3 expresses a raised sheet in dark mode, where a shadow would be
 * invisible.
 *
 * `items` is an array of { label, onPress, destructive }.
 */
export default function OverflowMenu({ items }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [open, setOpen] = useState(false);

  // Close first, then run the action, so the menu is never left hanging over the
  // confirmation dialog the action is about to raise.
  function handlePress(item) {
    setOpen(false);
    item.onPress();
  }

  return (
    <View>
      <Pressable
        style={styles.trigger}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="More options"
      >
        <MaterialIcons name="more-vert" size={sizes.iconLg} color={colors.onSurface} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        {/* Tapping anywhere outside dismisses, the way a real overflow menu does. */}
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <View style={styles.menu}>
            {items.map((item) => (
              <Pressable
                key={item.label}
                style={styles.item}
                onPress={() => handlePress(item)}
                accessibilityRole="menuitem"
              >
                <Text style={[styles.itemText, item.destructive && styles.destructive]}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  trigger: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backdrop: {
    flex: 1,
  },
  // Pinned to the top right, roughly under the header button that opened it.
  menu: {
    position: 'absolute',
    top: spacing.xxl + spacing.sm,
    right: spacing.sm,
    minWidth: 200,
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    overflow: 'hidden',
  },
  item: {
    justifyContent: 'center',
    minHeight: sizes.touchTarget,
    paddingHorizontal: spacing.md,
  },
  itemText: {
    ...typeStyle.body,
    color: colors.onSurface,
  },
  destructive: {
    color: colors.error,
  },
});
