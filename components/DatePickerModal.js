import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Dialog from './Dialog';
import { formatHikeDate, toIsoDate } from '../util/format';
import { useTheme } from '../util/ThemeContext';
import { fontSize, sizes, spacing, typeStyle } from '../util/theme';

/**
 * A calendar date picker, drawn in a dialog centred on the screen.
 *
 * WHY THIS IS NOT THE NATIVE PICKER
 * ---------------------------------
 * @react-native-community/datetimepicker renders nothing itself on Android: it asks the
 * OS to open a DatePickerDialog. Under the edge-to-edge window layout that Android 15
 * forces on apps built with Expo 54, that dialog measures itself against the full screen
 * including the system bars and lands docked against the navigation bar instead of
 * centred, only snapping into place once it is touched. There is no prop on the native
 * picker that moves it -- the window is positioned by the platform.
 *
 * Drawing the calendar ourselves puts the position back under our control, and building
 * it from the app's own colour and type tokens means it matches the Android app's
 * MaterialDatePicker rather than inheriting whatever the OS dialog looks like on a given
 * device. Dialog handles the centring; see the note in that file for why a plain Modal
 * is not enough on its own.
 *
 * The draft state lives in this component, so paging through months and then pressing
 * Cancel leaves the field's value untouched.
 */

/**
 * Weekday headings, Monday first.
 *
 * Monday rather than Sunday because the app's dates are British; `WEEK_START` is
 * declared next to them so the grid offset below can never drift from the headings.
 */
const WEEKDAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const WEEK_START = 1;

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** Two dates are "the same day" if the calendar day matches, whatever the time is. */
function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate()
  );
}

/**
 * The cells for one month's grid: leading blanks, then every day.
 *
 * The blanks are what line day 1 up under its correct weekday. `getDay()` returns 0 for
 * Sunday, so shifting by WEEK_START and wrapping with `% 7` converts it to a
 * Monday-first column index without a lookup table.
 */
function buildMonthCells(year, month) {
  const leadingBlanks = (new Date(year, month, 1).getDay() - WEEK_START + 7) % 7;
  // Day 0 of the *next* month is the last day of this one, which is the shortest way to
  // get a month's length that also handles February in a leap year.
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < leadingBlanks; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(day);
  }
  return cells;
}

export default function DatePickerModal({
  visible,
  value,
  onCancel,
  onConfirm,
  title = 'Select date',
}) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  const [selected, setSelected] = useState(() => value || new Date());
  // The month on screen, which is not the same as the selected day: the user can page to
  // another month, look around, and page back without changing their choice.
  const [visibleMonth, setVisibleMonth] = useState(() => value || new Date());

  /**
   * The latest `value`, held in a ref so the reseed effect below can read it without
   * depending on it.
   *
   * That indirection is not decoration. Callers pass `value={storedDate || new Date()}`,
   * so while no date has been chosen the prop is a brand new object on every render. If
   * the effect depended on it, each reseed would set state, re-render, produce another
   * new Date, and reseed again -- an endless loop. Depending on `visible` alone runs the
   * reseed exactly once per opening, which is the actual intent.
   */
  const valueRef = useRef(value);
  valueRef.current = value;

  // Reseed both from the current value each time the dialog opens, so it always starts
  // on the date the field is showing rather than wherever it was left before.
  useEffect(() => {
    if (visible) {
      const seed = valueRef.current || new Date();
      setSelected(seed);
      setVisibleMonth(seed);
    }
  }, [visible]);

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const cells = useMemo(() => buildMonthCells(year, month), [year, month]);
  const today = new Date();

  /** Steps the visible month by a number of months, rolling the year over with it. */
  function shiftMonth(delta) {
    setVisibleMonth(new Date(year, month + delta, 1));
  }

  function shiftYear(delta) {
    setVisibleMonth(new Date(year + delta, month, 1));
  }

  return (
    <Dialog visible={visible} onDismiss={onCancel}>
      {/* Header: what is being chosen, and what is currently chosen. Brand-coloured like
          MaterialDatePicker's header, so the dialog reads as part of the app. */}
      <View style={styles.header}>
        <Text style={styles.headerLabel}>{title}</Text>
        <Text style={styles.headerValue}>{formatHikeDate(toIsoDate(selected))}</Text>
      </View>

      <View style={styles.body}>
        {/* Month navigation. The double arrows step a whole year, so reaching a date
            months away does not mean twelve taps on the single arrow. */}
        <View style={styles.monthBar}>
          <NavButton
            icon="keyboard-double-arrow-left"
            label="Previous year"
            onPress={() => shiftYear(-1)}
            styles={styles}
            colors={colors}
          />
          <NavButton
            icon="chevron-left"
            label="Previous month"
            onPress={() => shiftMonth(-1)}
            styles={styles}
            colors={colors}
          />

          <Text style={styles.monthTitle}>{`${MONTH_NAMES[month]} ${year}`}</Text>

          <NavButton
            icon="chevron-right"
            label="Next month"
            onPress={() => shiftMonth(1)}
            styles={styles}
            colors={colors}
          />
          <NavButton
            icon="keyboard-double-arrow-right"
            label="Next year"
            onPress={() => shiftYear(1)}
            styles={styles}
            colors={colors}
          />
        </View>

        <View style={styles.weekRow}>
          {WEEKDAY_LABELS.map((label, index) => (
            // The labels are not unique (two Ts, two Ss), so the index is the key.
            // eslint-disable-next-line react/no-array-index-key
            <Text key={index} style={styles.weekday}>
              {label}
            </Text>
          ))}
        </View>

        {/* The grid is a wrapping flex row of 1/7-width cells rather than a nested list
            of week rows: one flat array is simpler to build and cannot get the week
            boundaries wrong. */}
        <View style={styles.grid}>
          {cells.map((day, index) => {
            if (day === null) {
              // eslint-disable-next-line react/no-array-index-key
              return <View key={`blank-${index}`} style={styles.cell} />;
            }

            const date = new Date(year, month, day);
            const isSelected = isSameDay(date, selected);
            const isToday = isSameDay(date, today);

            return (
              <Pressable
                key={day}
                style={styles.cell}
                onPress={() => setSelected(date)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={formatHikeDate(toIsoDate(date))}
              >
                <View
                  style={[
                    styles.dayCircle,
                    // Today is outlined and the selection is filled, so the two can be
                    // told apart when they are different days AND when they are the
                    // same one.
                    isToday && !isSelected && styles.dayToday,
                    isSelected && styles.daySelected,
                  ]}
                >
                  <Text style={[styles.dayText, isSelected && styles.dayTextSelected]}>
                    {day}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.actions}>
          <Pressable style={styles.actionButton} onPress={onCancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
          <Pressable style={styles.actionButton} onPress={() => onConfirm(selected)}>
            <Text style={styles.confirmText}>OK</Text>
          </Pressable>
        </View>
      </View>
    </Dialog>
  );
}

/** One arrow in the month bar, sized to the 48dp touch target. */
function NavButton({ icon, label, onPress, styles, colors }) {
  return (
    <Pressable
      style={styles.navButton}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <MaterialIcons name={icon} size={sizes.iconMd} color={colors.onSurfaceVariant} />
    </Pressable>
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
    ...typeStyle.title,
    color: colors.onPrimaryContainer,
    marginTop: spacing.xs,
  },
  body: {
    padding: spacing.md,
  },
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  monthTitle: {
    ...typeStyle.titleSmall,
    flex: 1,
    color: colors.onSurface,
    textAlign: 'center',
  },
  navButton: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekRow: {
    flexDirection: 'row',
    marginTop: spacing.sm,
  },
  weekday: {
    ...typeStyle.overline,
    // 1/7 of the row, matching the day cells below so the columns line up.
    width: `${100 / 7}%`,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.xs,
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayToday: {
    borderWidth: 1,
    borderColor: colors.primary,
  },
  daySelected: {
    backgroundColor: colors.primary,
  },
  dayText: {
    fontSize: fontSize.caption,
    color: colors.onSurface,
  },
  dayTextSelected: {
    color: colors.onPrimary,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing.sm,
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
