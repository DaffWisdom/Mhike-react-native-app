import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useLayoutEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import EmptyState from '../components/EmptyState';
import HikeRow from '../components/HikeRow';
import OverflowMenu from '../components/OverflowMenu';
import { deleteAllHikes, getAllHikes } from '../db/hikeRepository';
import { useAuth } from '../util/AuthContext';
import { showToast } from '../util/toast';
import { useTheme } from '../util/ThemeContext';
import {
  elevation,
  listBottomInset,
  radius,
  screenGutter,
  sizes,
  spacing,
  typeStyle,
} from '../util/theme';

/**
 * Feature (b)/(f): the hike list. This is the app's home screen.
 *
 * Shows every saved hike newest first, with a live count under the title so the screen
 * says how much is in it before you scroll, an empty state when there are none, an
 * extended floating action button to add one, and a toolbar overflow menu holding
 * "Delete all hikes".
 */
export default function HikeListScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { user } = useAuth();
  const [hikes, setHikes] = useState([]);

  /**
   * Reload from the database every time this screen comes back into focus.
   *
   * This is the React Navigation equivalent of Android's onResume. Reading fresh on
   * focus rather than caching means the list is automatically correct after a hike is
   * added, edited or deleted on another screen -- no manual "tell the list to refresh"
   * plumbing between screens, and no chance of showing a hike that no longer exists.
   */
  useFocusEffect(
    useCallback(() => {
      setHikes(getAllHikes(user.id));
    }, [user.id]),
  );

  const handleDeleteAll = useCallback(() => {
    // Nothing to delete: say so and stop, rather than opening a confirmation dialog
    // for an action that would do nothing.
    if (hikes.length === 0) {
      showToast('There are no hikes to delete');
      return;
    }

    // "of your hikes", not "all hikes": the delete is scoped to the signed-in account,
    // and the wording has to say so or a user on a shared phone would reasonably think
    // they were about to wipe everybody's data.
    Alert.alert(
      'Delete all of your hikes?',
      'This permanently deletes every hike on your account and all their observations. '
        + 'Other accounts on this device are not affected. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteAllHikes(user.id);
            setHikes(getAllHikes(user.id));
            showToast('All hikes deleted');
          },
        },
      ],
    );
  }, [hikes.length, user.id]);

  // The menu is rebuilt whenever the hike count changes, so its handler always sees the
  // current list rather than a stale closure from the first render.
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerActions}>
          <Pressable
            style={styles.headerButton}
            onPress={() => navigation.navigate('Settings')}
            accessibilityRole="button"
            accessibilityLabel="Settings"
          >
            <MaterialIcons name="settings" size={sizes.iconLg} color={colors.onSurface} />
          </Pressable>
          <OverflowMenu
            items={[
              { label: 'Delete all my hikes', onPress: handleDeleteAll, destructive: true },
            ]}
          />
        </View>
      ),
    });
  }, [navigation, handleDeleteAll, colors]);

  const openAddHike = useCallback(() => navigation.navigate('AddHike'), [navigation]);

  return (
    <View style={styles.screen}>
      <Text style={styles.count}>
        {hikes.length === 1 ? '1 saved' : `${hikes.length} saved`}
      </Text>

      {/* The empty state replaces the list entirely rather than sitting inside an empty
          scroll area, so the user never sees a blank screen and is told what to do. */}
      {hikes.length === 0 ? (
        <EmptyState
          icon="terrain"
          title="No hikes yet"
          message="Record where you are going, how far it is and how hard it will be."
          actionLabel="Add your first hike"
          onAction={openAddHike}
        />
      ) : (
        <FlatList
          data={hikes}
          keyExtractor={(hike) => String(hike.id)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <HikeRow
              hike={item}
              // The detail screen is opened with the id only, never the whole object,
              // so it always re-reads the current row instead of trusting a copy that
              // may already be out of date.
              onPress={() => navigation.navigate('HikeDetail', { hikeId: item.id })}
            />
          )}
        />
      )}

      {/*
        An extended FAB rather than a bare "+": on the app's home screen the primary
        action is worth spelling out, and it doubles as the label a screenshot needs.
      */}
      <Pressable
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        onPress={openAddHike}
        accessibilityRole="button"
        accessibilityLabel="Add a hike"
      >
        <MaterialIcons name="add" size={sizes.iconLg} color={colors.onPrimary} />
        <Text style={styles.fabLabel}>New hike</Text>
      </Pressable>
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  count: {
    ...typeStyle.overline,
    color: colors.onSurfaceVariant,
    marginHorizontal: screenGutter,
    marginBottom: spacing.sm,
  },
  listContent: {
    // Bottom padding, not a margin, so the last card can be scrolled out from behind
    // the floating button instead of being permanently half-hidden by it.
    paddingBottom: listBottomInset,
  },
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    height: sizes.buttonHeight,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    // The one place a shadow is still used: the FAB floats over the list, so it needs
    // to lift off the page in a way a tone change alone cannot express.
    elevation: elevation.fab,
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  fabPressed: {
    opacity: 0.85,
  },
  fabLabel: {
    ...typeStyle.body,
    fontWeight: '700',
    color: colors.onPrimary,
    marginLeft: spacing.sm,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
