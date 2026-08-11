import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useLayoutEffect } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import DetailRow from '../components/DetailRow';
import Divider from '../components/Divider';
import SectionHeader from '../components/SectionHeader';
import { formatHikeDate } from '../util/format';
import { useAuth } from '../util/AuthContext';
import { useTheme } from '../util/ThemeContext';
import { fontSize, screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * The Profile tab in view mode: the signed-in user's account, read-only.
 *
 * Every value comes from the `users` row for the logged-in id -- nothing here is
 * hard-coded, and nothing is read from the old AsyncStorage profile any more.
 *
 * Same split as the hikes side of the app -- a read-only screen that displays saved
 * data, with editing on a separate form reached by a button -- and the same visual
 * grammar: a hero block identifying the subject, then a grouped card of labelled fields.
 *
 * The actions are ordered by how often they are used and how far they go: edit, then the
 * security action, then the one that ends the session.
 */
export default function ProfileScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { user, logout, refreshUser } = useAuth();

  // Re-read on focus so returning from Edit Profile shows the saved values rather than
  // the copy this screen was rendered with.
  useFocusEffect(
    useCallback(() => {
      refreshUser();
    }, [refreshUser]),
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          style={styles.headerButton}
          onPress={() => navigation.navigate('Settings')}
          accessibilityRole="button"
          accessibilityLabel="Settings"
        >
          <MaterialIcons name="settings" size={sizes.iconLg} color={colors.onSurface} />
        </Pressable>
      ),
    });
  }, [navigation, colors]);

  /** Logging out is confirmed first, like every other action that discards state. */
  const handleLogout = useCallback(() => {
    Alert.alert(
      'Log out?',
      'You will need your password to sign back in. Your hikes stay on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log out',
          style: 'destructive',
          // No navigation call: clearing the user unmounts the whole tab navigator and
          // App.js swaps in the login stack, so there is no history to go back into.
          onPress: () => logout(),
        },
      ],
    );
  }, [logout]);

  // The provider clears `user` a frame before this screen unmounts, so this guards that
  // single render rather than being a real state of the screen.
  if (!user) {
    return <View style={styles.screen} />;
  }

  /** The first two letters of the name, used when there is no avatar image. */
  const initials = (user.fullName || user.username || '?').substring(0, 2).toUpperCase();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* ===== Identity ===== */}
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>

      <Text style={styles.name}>{user.fullName || user.username}</Text>
      {/* The username is the account's real identifier, so it is shown under the name
          rather than buried in the details card. */}
      <Text style={styles.username}>{`@${user.username}`}</Text>
      <Text style={styles.memberSince}>
        {`Member since ${formatHikeDate((user.createdAt ?? '').slice(0, 10))}`}
      </Text>

      {/* ===== Saved details ===== */}
      <SectionHeader style={styles.section}>Your details</SectionHeader>

      <Card style={styles.card}>
        <DetailRow
          icon="star"
          label="Experience level"
          value={user.experienceLevel || 'Beginner'}
        />
        <Divider />
        <DetailRow icon="mail-outline" label="Email" value={user.email} />
        <Divider />
        <DetailRow
          icon="place"
          label="Home location"
          value={user.homeLocation || 'Not provided'}
        />
        {/* Bio last: it is the longest value, so it does not push the short, scannable
            rows down the card. Hidden entirely when unset, and its divider goes with it
            rather than leaving a rule floating in the card. */}
        {user.bio ? (
          <>
            <Divider />
            <DetailRow icon="notes" label="About you" value={user.bio} />
          </>
        ) : null}
      </Card>

      {/* Where the data actually lives -- worth stating on the screen that holds it. */}
      <View style={styles.privacyNote}>
        <MaterialIcons name="shield" size={sizes.iconMd} color={colors.onSurfaceVariant} />
        <Text style={styles.privacyText}>
          Your account is stored in this app&apos;s local database on this device only.
          Nothing is ever sent anywhere.
        </Text>
      </View>

      {/* ===== Actions ===== */}
      <AppButton
        label="Edit profile"
        icon="edit"
        onPress={() => navigation.navigate('EditProfile')}
        style={styles.action}
      />
      <AppButton
        label="Change password"
        variant="outlined"
        icon="lock"
        onPress={() => navigation.navigate('ChangePassword')}
        style={styles.actionLater}
      />
      <AppButton
        label="Log out"
        variant="outlined"
        icon="logout"
        onPress={handleLogout}
        style={styles.actionLater}
      />
    </ScrollView>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: screenGutter,
    paddingBottom: spacing.lg,
  },
  // A tinted disc rather than an image: it needs no asset, stays crisp at every density,
  // and re-tints for dark mode along with the rest of the palette.
  avatar: {
    width: sizes.avatar,
    height: sizes.avatar,
    borderRadius: sizes.avatar / 2,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    backgroundColor: colors.primaryContainer,
  },
  avatarText: {
    fontSize: sizes.avatarText,
    fontWeight: '700',
    color: colors.onPrimaryContainer,
  },
  name: {
    ...typeStyle.headline,
    color: colors.onSurface,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  username: {
    ...typeStyle.caption,
    color: colors.primary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  memberSince: {
    ...typeStyle.caption,
    fontSize: fontSize.label,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  section: {
    marginTop: spacing.xl,
  },
  card: {
    padding: spacing.md,
  },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  privacyText: {
    ...typeStyle.caption,
    flex: 1,
    fontSize: fontSize.label,
    color: colors.onSurfaceVariant,
    marginLeft: spacing.sm,
  },
  action: {
    marginTop: spacing.lg,
  },
  actionLater: {
    marginTop: spacing.sm,
  },
  headerButton: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
