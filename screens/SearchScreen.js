import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import Chip from '../components/Chip';
import DatePickerModal from '../components/DatePickerModal';
import EmptyState from '../components/EmptyState';
import FieldLabel from '../components/FieldLabel';
import FormField from '../components/FormField';
import HikeRow from '../components/HikeRow';
import ReadOnlyField from '../components/ReadOnlyField';
import { searchHikes } from '../db/hikeRepository';
import { useAuth } from '../util/AuthContext';
import { formatSearchDate, parseIsoDate, toIsoDate } from '../util/format';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * Feature (d): basic and advanced search on one screen.
 *
 * The name field is always visible; the other five criteria live in a panel that can be
 * collapsed. Both feed the same query function, so there is one code path to explain
 * and one place where the SQL is built, and the user never navigates away to refine a
 * search.
 *
 * The criteria sit in a single card so it is obvious where the inputs end and the
 * results begin.
 */

const BLANK_CRITERIA = {
  name: '',
  location: '',
  minLengthText: '',
  maxLengthText: '',
  dateFrom: null,
  dateTo: null,
};

/**
 * Turns a typed length into a numeric bound, or null for "no bound".
 *
 * Anything that is not yet a complete number -- an empty box, a lone "." part-way
 * through typing "0.5" -- becomes null rather than an error, so the screen does not
 * flash error messages at the user while they are still typing.
 */
function parseBound(text) {
  const value = Number.parseFloat(text);
  return Number.isFinite(value) ? value : null;
}

export default function SearchScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { user } = useAuth();
  const [criteria, setCriteria] = useState(BLANK_CRITERIA);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [results, setResults] = useState([]);
  const [datePickerField, setDatePickerField] = useState(null);

  const { height } = useWindowDimensions();

  /**
   * Caps the criteria area at 55% of the screen and lets it scroll inside that cap.
   *
   * Without this, opening the advanced panel on a short screen would push the results
   * completely out of view, and the user would be filtering a list they cannot see.
   * It is the same 55% guideline the Android layout constrains its header against.
   *
   * The value depends on the screen height so it cannot be a static stylesheet entry,
   * but it still goes through StyleSheet.create rather than being written inline in the
   * JSX, and it is memoised so a new stylesheet is not built on every render.
   */
  const dynamicStyles = useMemo(
    () => StyleSheet.create({ header: { maxHeight: Math.round(height * 0.55) } }),
    [height],
  );

  /** The criteria in the shape searchHikes expects. */
  const query = useMemo(
    () => ({
      name: criteria.name,
      location: criteria.location,
      minLength: parseBound(criteria.minLengthText),
      maxLength: parseBound(criteria.maxLengthText),
      dateFrom: criteria.dateFrom,
      dateTo: criteria.dateTo,
    }),
    [criteria],
  );

  /**
   * Range sanity checks, shown inline on the first field of the pair.
   *
   * These do NOT stop the search running. A reversed range legitimately matches
   * nothing, so the query still executes and returns zero rows, and the message sits
   * above the empty list explaining why it is empty. Blocking the search instead would
   * leave the user staring at stale results from their previous keystroke.
   */
  const errors = useMemo(() => {
    const found = {};

    if (query.minLength !== null && query.maxLength !== null && query.minLength > query.maxLength) {
      found.minLength = 'Min cannot be greater than max';
    }

    // A plain string comparison is correct here only because both values are ISO
    // yyyy-MM-dd, the same property the SQL date range relies on.
    if (query.dateFrom && query.dateTo && query.dateFrom > query.dateTo) {
      found.dateFrom = '"From" must be on or before "To"';
    }

    return found;
  }, [query]);

  /**
   * Runs on every criteria change AND every time the screen regains focus.
   *
   * The focus part matters: a hike may have been edited or deleted from the detail
   * screen, and the results list must not still be showing it. Re-querying on every
   * keystroke is cheap against a local SQLite table and removes the need for a Search
   * button -- partial matches appear as the user types, so typing "ben" surfaces
   * "Ben Nevis" immediately.
   */
  useFocusEffect(
    useCallback(() => {
      setResults(searchHikes(query, user.id));
    }, [query, user.id]),
  );

  const advancedActiveCount = useMemo(() => {
    let count = 0;
    if (criteria.location.trim()) count += 1;
    if (query.minLength !== null) count += 1;
    if (query.maxLength !== null) count += 1;
    if (criteria.dateFrom) count += 1;
    if (criteria.dateTo) count += 1;
    return count;
  }, [criteria, query]);

  const hasAnyCriteria = Boolean(criteria.name.trim()) || advancedActiveCount > 0;

  function updateCriteria(field, value) {
    setCriteria((previous) => ({ ...previous, [field]: value }));
  }

  /** Clears the advanced panel only; the name field is the basic search and stays. */
  function clearAdvancedFilters() {
    setCriteria((previous) => ({
      ...BLANK_CRITERIA,
      name: previous.name,
    }));
  }

  function handleDateConfirm(selectedDate) {
    // Captured before the state is cleared, because the same dialog serves both bounds
    // and only `datePickerField` says which one is being edited.
    const field = datePickerField;
    setDatePickerField(null);

    if (!field) {
      return;
    }
    updateCriteria(field, toIsoDate(selectedDate));
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.header, dynamicStyles.header]}>
        <ScrollView keyboardShouldPersistTaps="handled">
          <Card variant="container" style={styles.criteriaCard}>
            {/* Basic search: filters as the user types, no button to press. */}
            <FormField
              label="Hike name"
              startIcon="search"
              value={criteria.name}
              onChangeText={(text) => updateCriteria('name', text)}
              onClear={() => updateCriteria('name', '')}
              placeholder="Search by name"
              autoCapitalize="words"
            />

            {/* Collapsed by default so the basic search is the whole screen until the
                user asks for more. The chip tells them filters are still applied even
                when the panel is shut, which stops "why am I seeing no results?". */}
            <Pressable
              style={styles.advancedToggle}
              onPress={() => setAdvancedOpen((open) => !open)}
              accessibilityRole="button"
              accessibilityState={{ expanded: advancedOpen }}
            >
              <MaterialIcons name="tune" size={sizes.iconMd} color={colors.primary} />
              <Text style={styles.advancedLabel}>Advanced filters</Text>

              {!advancedOpen && advancedActiveCount > 0 ? (
                <Chip
                  label={`${advancedActiveCount} active`}
                  container={colors.tertiaryContainer}
                  onContainer={colors.onTertiaryContainer}
                />
              ) : null}

              <View style={styles.spacer} />

              <MaterialIcons
                name={advancedOpen ? 'expand-less' : 'expand-more'}
                size={sizes.iconLg}
                color={colors.primary}
              />
            </Pressable>

            {advancedOpen ? (
              <View style={styles.advancedPanel}>
                <FormField
                  label="Location"
                  startIcon="place"
                  value={criteria.location}
                  onChangeText={(text) => updateCriteria('location', text)}
                  onClear={() => updateCriteria('location', '')}
                  placeholder="Search by location"
                  autoCapitalize="words"
                />

                {/* Length range: two bounds side by side, either one optional. */}
                <FieldLabel>Length (km)</FieldLabel>
                <View style={styles.pairRow}>
                  <FormField
                    label="Min"
                    compact
                    value={criteria.minLengthText}
                    onChangeText={(text) => updateCriteria('minLengthText', text)}
                    error={errors.minLength}
                    placeholder="0"
                    keyboardType="decimal-pad"
                  />
                  <FormField
                    label="Max"
                    compact
                    value={criteria.maxLengthText}
                    onChangeText={(text) => updateCriteria('maxLengthText', text)}
                    placeholder="Any"
                    keyboardType="decimal-pad"
                  />
                </View>

                {/* Date range: both read-only, opened with a date picker. */}
                <FieldLabel>Date</FieldLabel>
                <View style={styles.pairRow}>
                  <ReadOnlyField
                    label="From"
                    compact
                    value={criteria.dateFrom ? formatSearchDate(criteria.dateFrom) : null}
                    placeholder="Any"
                    onPress={() => setDatePickerField('dateFrom')}
                    error={errors.dateFrom}
                  />
                  <ReadOnlyField
                    label="To"
                    compact
                    value={criteria.dateTo ? formatSearchDate(criteria.dateTo) : null}
                    placeholder="Any"
                    onPress={() => setDatePickerField('dateTo')}
                  />
                </View>

                <AppButton
                  label="Clear filters"
                  variant="text"
                  onPress={clearAdvancedFilters}
                  style={styles.clearFilters}
                />
              </View>
            ) : null}
          </Card>
        </ScrollView>
      </View>

      {/* Live count, so the effect of each keystroke is visible even when results
          scroll off the bottom of the screen. */}
      <Text style={styles.resultCount}>
        {hasAnyCriteria
          ? `${results.length} hike(s) found`
          : `Showing all ${results.length} hike(s)`}
      </Text>

      {/* Two different empty states. If the user has not searched for anything and
          still sees nothing, the database itself is empty and telling them to "remove a
          filter" would be nonsense -- so each case gets the message that actually
          helps, and its own artwork. */}
      {results.length === 0 ? (
        <EmptyState
          icon={hasAnyCriteria ? 'search-off' : 'terrain'}
          title={hasAnyCriteria ? 'No matches' : 'No hikes yet'}
          message={
            hasAnyCriteria
              ? 'Nothing matched your search. Try removing a filter.'
              : 'Add a hike from the Hikes tab and it will show up here.'
          }
        />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(hike) => String(hike.id)}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            // The same row component as the hike list, so results look identical to the
            // list they came from.
            <HikeRow
              hike={item}
              onPress={() => navigation.navigate('Hikes', {
                screen: 'HikeDetail',
                params: { hikeId: item.id },
              })}
            />
          )}
        />
      )}

      <DatePickerModal
        visible={datePickerField !== null}
        title={datePickerField === 'dateTo' ? 'Date to' : 'Date from'}
        value={
          (datePickerField
            && criteria[datePickerField]
            && parseIsoDate(criteria[datePickerField]))
          || new Date()
        }
        onCancel={() => setDatePickerField(null)}
        onConfirm={handleDateConfirm}
      />
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    paddingHorizontal: screenGutter,
  },
  criteriaCard: {
    padding: spacing.md,
    paddingBottom: 0,
  },
  advancedToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizes.touchTarget,
    gap: spacing.sm,
  },
  advancedLabel: {
    ...typeStyle.caption,
    fontWeight: '700',
    color: colors.primary,
  },
  // Pushes the chevron to the far end while leaving the chip beside the label.
  spacer: {
    flex: 1,
  },
  advancedPanel: {
    paddingTop: spacing.sm,
  },
  pairRow: {
    flexDirection: 'row',
    marginTop: spacing.xs,
    gap: spacing.sm,
  },
  clearFilters: {
    alignSelf: 'flex-end',
  },
  resultCount: {
    ...typeStyle.overline,
    color: colors.onSurfaceVariant,
    paddingHorizontal: screenGutter,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  listContent: {
    paddingBottom: spacing.md,
  },
});
