import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import ActionBar from '../components/ActionBar';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import FormField from '../components/FormField';
import PickerField from '../components/PickerField';
import SectionHeader from '../components/SectionHeader';
import { emailExists, updateUser, usernameExists } from '../db/userRepository';
import { isValid, validateProfile } from '../model/validation';
import { useAuth } from '../util/AuthContext';
import { showToast } from '../util/toast';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * Edits the signed-in user's row in the `users` table.
 *
 * Pre-populated from the logged-in user and saved with updateUser -- the old
 * AsyncStorage profile is no longer involved.
 *
 * Built with the same grammar as the hike form (labelled card groups, a pinned Save
 * button) and validated with the same shared rules as Register, so a username that
 * would be rejected at sign-up is also rejected here. The avatar at the top updates live
 * as the name is typed, showing the effect of the change before it is committed.
 */

const EXPERIENCE_OPTIONS = [
  { label: 'Beginner', value: 'Beginner' },
  { label: 'Intermediate', value: 'Intermediate' },
  { label: 'Advanced', value: 'Advanced' },
  { label: 'Expert', value: 'Expert' },
];

export default function EditProfileScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { user, refreshUser } = useAuth();

  const [form, setForm] = useState(() => ({
    fullName: user?.fullName ?? '',
    username: user?.username ?? '',
    email: user?.email ?? '',
    experienceLevel: user?.experienceLevel ?? 'Beginner',
    homeLocation: user?.homeLocation ?? '',
    bio: user?.bio ?? '',
  }));
  const [errors, setErrors] = useState({});

  /**
   * Asks the database which unique fields clash with SOMEONE ELSE.
   *
   * Excluding the user's own row is the whole point: without it, saving the form without
   * touching your username would report your own account as the clash and block a save
   * that changes nothing.
   */
  function currentClashes(candidate) {
    return {
      username: usernameExists(candidate.username, user.id),
      email: emailExists(candidate.email, user.id),
    };
  }

  function updateField(field, value) {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);

    if (errors[field]) {
      const fresh = validateProfile(nextForm, currentClashes(nextForm));
      setErrors((previous) => {
        const next = { ...previous };
        if (fresh[field]) {
          next[field] = fresh[field];
        } else {
          delete next[field];
        }
        return next;
      });
    }
  }

  function handleSave() {
    const foundErrors = validateProfile(form, currentClashes(form));
    setErrors(foundErrors);
    if (!isValid(foundErrors)) {
      return;
    }

    const saved = updateUser({ ...form, id: user.id, avatarRef: user.avatarRef });

    if (!saved) {
      // The UNIQUE constraint rejected the update despite the check above. Re-running it
      // turns that into an inline error on whichever field actually clashed.
      setErrors(validateProfile(form, currentClashes(form)));
      return;
    }

    // Pull the saved row back into the auth context so the Profile screen and anything
    // else reading `user` shows the new values immediately.
    refreshUser();
    showToast('Profile updated');
    navigation.goBack();
  }

  const initials = (form.fullName || form.username || '?').substring(0, 2).toUpperCase();

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>

        {/* ==================== Who you are ==================== */}
        <SectionHeader style={styles.section}>Who you are</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Full name"
            required
            value={form.fullName}
            onChangeText={(text) => updateField('fullName', text)}
            error={errors.fullName}
            placeholder="e.g. Alex Morgan"
            autoCapitalize="words"
          />

          <FormField
            label="Username"
            required
            startIcon="person"
            value={form.username}
            onChangeText={(text) => updateField('username', text)}
            error={errors.username}
            placeholder="3-20 letters, numbers or _"
            autoCapitalize="none"
          />

          {/* Experience is a constrained value, so a picker rather than free text. */}
          <PickerField
            label="Experience level"
            selectedValue={form.experienceLevel}
            onValueChange={(value) => updateField('experienceLevel', value)}
            options={EXPERIENCE_OPTIONS}
          />
        </Card>

        {/* ==================== How to reach you ==================== */}
        <SectionHeader style={styles.laterSection}>How to reach you</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Email"
            required
            startIcon="mail-outline"
            value={form.email}
            onChangeText={(text) => updateField('email', text)}
            error={errors.email}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <FormField
            label="Home location"
            startIcon="place"
            value={form.homeLocation}
            onChangeText={(text) => updateField('homeLocation', text)}
            placeholder="e.g. London, UK"
            autoCapitalize="words"
          />
        </Card>

        {/* ==================== About you ==================== */}
        <SectionHeader style={styles.laterSection}>About you</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Short bio"
            value={form.bio}
            onChangeText={(text) => updateField('bio', text)}
            placeholder="Optional. e.g. Weekend walker, mostly the South Downs."
            multiline
          />
        </Card>
      </ScrollView>

      <ActionBar>
        <AppButton label="Save profile" icon="check-circle" onPress={handleSave} />
      </ActionBar>
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: screenGutter,
    paddingBottom: spacing.md,
  },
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
  section: {
    marginTop: spacing.xl,
  },
  laterSection: {
    marginTop: spacing.lg,
  },
  // Each field carries its own bottom margin, so the card drops its bottom padding.
  group: {
    padding: spacing.md,
    paddingBottom: 0,
  },
});
