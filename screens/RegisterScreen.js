import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import FormField from '../components/FormField';
import SectionHeader from '../components/SectionHeader';
import { emailExists, usernameExists } from '../db/userRepository';
import { isValid, validateRegistration } from '../model/validation';
import { useAuth } from '../util/AuthContext';
import { showToast } from '../util/toast';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * Create an account.
 *
 * Grouped into labelled cards like every other form in the app, and validated with the
 * shared rules in model/validation.js -- the same functions Edit Profile and Change
 * Password use, so the three screens cannot drift into accepting different passwords.
 *
 * Every failure is reported inline on its own field, never in a popup (CLAUDE.md §3).
 * Uniqueness is checked against the database as part of that same pass, so "username
 * already taken" appears under the username box alongside any other problems rather
 * than arriving separately after the others are fixed.
 *
 * Experience level is deliberately NOT asked for here. Sign-up should collect only what
 * an account cannot exist without; it is an optional profile detail, so it defaults to
 * "Beginner" in userRepository and is set later on Edit Profile whenever the user cares
 * to. Every field removed from this form is one less reason to abandon it.
 */
export default function RegisterScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { register } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  /**
   * Updates a field and re-validates it, but only if it was already showing an error.
   *
   * A field the user has not reached yet is never marked red before they press Register
   * -- errors appear on demand and clear themselves as soon as they are fixed.
   */
  function updateField(field, value) {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);

    if (errors[field]) {
      const fresh = validateRegistration(nextForm, currentClashes(nextForm));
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

  /** Asks the database which of the two unique fields are already in use. */
  function currentClashes(candidate) {
    return {
      username: usernameExists(candidate.username),
      email: emailExists(candidate.email),
    };
  }

  async function handleRegister() {
    if (busy) return;

    const foundErrors = validateRegistration(form, currentClashes(form));
    setErrors(foundErrors);
    if (!isValid(foundErrors)) {
      return;
    }

    setBusy(true);
    try {
      const result = await register(form);

      if (!result.ok) {
        // The UNIQUE constraint rejected the insert even though the check above passed.
        // Re-running the check turns that into an inline error on whichever field
        // actually clashed, instead of a dead end.
        setErrors(validateRegistration(form, currentClashes(form)));
        return;
      }

      showToast('Account created. Welcome to M-Hike!');
      // No navigation call: AuthProvider now holds a user, so App.js swaps the auth
      // stack for the main tabs and this screen unmounts.
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.intro}>
          Your account lives on this device only. Nothing is uploaded anywhere.
        </Text>

        {/* ==================== Who you are ==================== */}
        <SectionHeader>Who you are</SectionHeader>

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
        </Card>

        {/* ==================== Your password ==================== */}
        <SectionHeader style={styles.laterSection}>Your password</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Password"
            required
            secure
            textContentType="newPassword"
            value={form.password}
            onChangeText={(text) => updateField('password', text)}
            error={errors.password}
            placeholder="At least 8 characters"
          />

          <FormField
            label="Confirm password"
            required
            secure
            textContentType="newPassword"
            value={form.confirmPassword}
            onChangeText={(text) => updateField('confirmPassword', text)}
            error={errors.confirmPassword}
            placeholder="Type it again"
          />

          <Text style={styles.hint}>
            At least 8 characters, with at least one letter and one digit.
          </Text>
        </Card>

        {busy ? (
          <View style={styles.busy}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.busyText}>Creating your account...</Text>
          </View>
        ) : (
          <AppButton
            label="Create account"
            icon="person-add"
            onPress={handleRegister}
            style={styles.submit}
          />
        )}

        <Pressable
          style={styles.switchLink}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
        >
          <Text style={styles.switchText}>
            Already have an account?
            <Text style={styles.switchAction}> Log in</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: screenGutter,
    paddingBottom: spacing.xl,
  },
  intro: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    marginBottom: spacing.md,
  },
  // Each field carries its own bottom margin, so the card drops its bottom padding.
  group: {
    padding: spacing.md,
    paddingBottom: 0,
  },
  laterSection: {
    marginTop: spacing.lg,
  },
  hint: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    marginBottom: spacing.md,
  },
  submit: {
    marginTop: spacing.lg,
  },
  busy: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizes.buttonHeight,
    marginTop: spacing.lg,
  },
  busyText: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    marginLeft: spacing.sm,
  },
  switchLink: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizes.touchTarget,
    marginTop: spacing.md,
  },
  switchText: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
  },
  switchAction: {
    color: colors.primary,
    fontWeight: '700',
  },
});
