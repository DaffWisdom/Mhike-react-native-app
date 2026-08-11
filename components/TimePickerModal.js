import { Picker } from '@react-native-picker/picker';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Dialog from './Dialog';
import FieldLabel from './FieldLabel';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing, typeStyle } from '../util/theme';

/**
 * An hour / minute picker, drawn in a dialog centred on the screen.
 *
 * The second half of the observation timestamp chain: DatePickerModal picks the day,
 * this picks the time on it.
 *
 * It exists for the same reason as DatePickerModal -- the native Android
 * TimePickerDialog is positioned by the OS and lands against the navigation bar under
 * the edge-to-edge window layout -- and it is built out of the same two wheels as
 * DurationPickerModal, so "set a time" and "set a duration" behave identically.
 *
 * The wheels hold their own draft state, so scrolling them and then pressing Cancel
 * leaves the field's value untouched.
 */

const HOURS = Array.from({ length: 24 }, (unused, index) => index);
const MINUTES = Array.from({ length: 60 }, (unused, index) => index);

/** Two digits, so the wheel and the header read 09:05 rather than 9:5. */
function pad2(value) {
  return value < 10 ? `0${value}` : String(value);
}

export default function TimePickerModal({ visible, value, onCancel, onConfirm }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);

  // Held in a ref for the same reason as in DatePickerModal: callers pass a freshly
  // built Date while nothing is set, so depending on the prop would reseed forever.
  const valueRef = useRef(value);
  valueRef.current = value;

  // Reseed from the current value each time the dialog opens, so it always starts on
  // the time the field is showing rather than wherever it was left before.
  useEffect(() => {
    if (visible) {
      const seed = valueRef.current || new Date();
      setHours(seed.getHours());
      setMinutes(seed.getMinutes());
    }
  }, [visible]);

  return (
    <Dialog visible={visible} onDismiss={onCancel}>
      <View style={styles.header}>
        <Text style={styles.headerLabel}>Select time</Text>
        <Text style={styles.headerValue}>{`${pad2(hours)}:${pad2(minutes)}`}</Text>
      </View>

      <View style={styles.body}>
        <View style={styles.wheelRow}>
          <View style={styles.wheelColumn}>
            <FieldLabel>Hour</FieldLabel>
            <View style={styles.wheelBox}>
              <Picker selectedValue={hours} onValueChange={setHours} style={styles.wheel}>
                {HOURS.map((hour) => (
                  <Picker.Item
                    key={hour}
                    label={pad2(hour)}
                    value={hour}
                    color={colors.onSurface}
                  />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.wheelColumn}>
            <FieldLabel>Minute</FieldLabel>
            <View style={styles.wheelBox}>
              <Picker selectedValue={minutes} onValueChange={setMinutes} style={styles.wheel}>
                {MINUTES.map((minute) => (
                  <Picker.Item
                    key={minute}
                    label={pad2(minute)}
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
            onPress={() => onConfirm({ hours, minutes })}
          >
            <Text style={styles.confirmText}>OK</Text>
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
