import { Picker } from '@react-native-picker/picker';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Dialog from './Dialog';
import FieldLabel from './FieldLabel';
import { HOUR_OPTIONS, MINUTE_OPTIONS } from '../model/hike';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing, typeStyle } from '../util/theme';

/**
 * Modal with an hours picker (0-23) and a minutes picker (0-59), matching Android's
 * dialog_duration_picker.xml.
 *
 * The value is handed back to the caller as a single total-minutes integer, because that
 * is how the column is stored -- the hours/minutes split exists only in this UI.
 *
 * The pickers hold their own draft state so that scrolling them and then pressing Cancel
 * leaves the form's value untouched.
 *
 * Built on Dialog like the date and time pickers, so all three centre the same way; see
 * that file for why a plain Modal is not enough under edge-to-edge.
 */
export default function DurationPickerModal({ visible, totalMinutes, onCancel, onConfirm }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);

  // Reseed the draft from the current value each time the modal opens, so it always
  // starts on the value the field is showing rather than wherever it was left before.
  // `totalMinutes` is a plain number, so unlike the date pickers it can be depended on
  // directly without risking a reseed loop.
  useEffect(() => {
    if (visible) {
      const safe = Number.isFinite(totalMinutes) && totalMinutes > 0 ? totalMinutes : 0;
      setHours(Math.floor(safe / 60));
      setMinutes(safe % 60);
    }
  }, [visible, totalMinutes]);

  return (
    <Dialog visible={visible} onDismiss={onCancel}>
      <View style={styles.header}>
        <Text style={styles.headerLabel}>Estimated duration</Text>
        <Text style={styles.headerValue}>
          {`${hours}h ${minutes < 10 ? `0${minutes}` : minutes}m`}
        </Text>
      </View>

      <View style={styles.body}>
        <View style={styles.wheelRow}>
          <View style={styles.wheelColumn}>
            <FieldLabel>Hours</FieldLabel>
            <View style={styles.wheelBox}>
              <Picker selectedValue={hours} onValueChange={setHours} style={styles.wheel}>
                {HOUR_OPTIONS.map((hour) => (
                  <Picker.Item
                    key={hour}
                    label={String(hour)}
                    value={hour}
                    color={colors.onSurface}
                  />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.wheelColumn}>
            <FieldLabel>Minutes</FieldLabel>
            <View style={styles.wheelBox}>
              <Picker selectedValue={minutes} onValueChange={setMinutes} style={styles.wheel}>
                {MINUTE_OPTIONS.map((minute) => (
                  <Picker.Item
                    key={minute}
                    // Two digits so the wheel reads 00, 01, 05 rather than 0, 1, 5.
                    label={minute < 10 ? `0${minute}` : String(minute)}
                    value={minute}
                    color={colors.onSurface}
                  />
                ))}
              </Picker>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable style={styles.actionButton} onPress={onCancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
          <Pressable
            style={styles.actionButton}
            onPress={() => onConfirm(hours * 60 + minutes)}
          >
            <Text style={styles.confirmText}>Set</Text>
          </Pressable>
        </View>
      </View>
    </Dialog>
  );
}

const getStyles = (colors) => StyleSheet.create({
  header: {
    backgroundColor: colors.primaryContainer,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerLabel: {
    ...typeStyle.overline,
    color: colors.onPrimaryContainer,
  },
  headerValue: {
    ...typeStyle.display,
    color: colors.onPrimaryContainer,
    marginTop: spacing.xs,
  },
  body: {
    padding: spacing.md,
  },
  wheelRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  wheelColumn: {
    flex: 1,
  },
  wheelBox: {
    marginTop: spacing.xs,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  wheel: {
    color: colors.onSurface,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing.md,
  },
  actionButton: {
    justifyContent: 'center',
    minHeight: sizes.touchTarget,
    paddingHorizontal: spacing.md,
    marginLeft: spacing.sm,
  },
  cancelText: {
    ...typeStyle.caption,
    fontWeight: '700',
    color: colors.onSurfaceVariant,
  },
  confirmText: {
    ...typeStyle.caption,
    fontWeight: '700',
    color: colors.primary,
  },
});
