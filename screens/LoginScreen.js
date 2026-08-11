import MaterialIcons from '@expo/vector-icons/MaterialIcons';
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
import Checkbox from '../components/Checkbox';
import FormField from '../components/FormField';
import { isValid, validateLogin } from '../model/validation';
import { useAuth } from '../util/AuthContext';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * The sign-in screen, and the first thing an unauthenticated user sees.
 *
 * It accepts either a username or an email, so nobody has to remember which one they
 * signed up with.
 *
 * SECURITY DECISIONS ON THIS SCREEN
 * ---------------------------------
 *  1. A failed login shows ONE generic message -- "Invalid username or password" -- and
 *     never says which half was wrong. Saying "no such user" would let someone try a
 *     list of names and learn which accounts exist, which is the first step of a
 *     targeted attack. The empty-field errors below are different: those are about what
 *     the user forgot to type, and reveal nothing about the database.
 *  2. The button is disabled and a spinner shows while the check runs. The lookup itself
 *     is now fast, but the guard stays: it also covers the session write that follows,
 *     and it is what stops a double tap firing two logins.
 */
export default function LoginScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { login } = useAuth();

  const [form, setForm] = useState({ identifier: '', password: '' });
  const [errors, setErrors] = useState({});
  const [remember, setRemember] = useState(true);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  /**
   * Updates a field, clearing its error and any previous failure banner.
   *
   * Clearing `failed` on the first keystroke matters: leaving "invalid credentials"
   * on screen while the user is fixing it makes the app look like it is still rejecting
   * what they are currently typing.
   */
  function updateField(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setFailed(false);

    if (errors[field]) {
      setErrors((previous) => {
        const next = { ...previous };
        delete next[field];
        return next;
      });
    }
  }

  async function handleLogin() {
    if (busy) return;

    const foundErrors = validateLogin(form);
    setErrors(foundErrors);
    if (!isValid(foundErrors)) {
      return;
    }

    setBusy(true);
    setFailed(false);
    try {
      const ok = await login(form.identifier, form.password, remember);
      // On success nothing else happens here on purpose: AuthProvider sets the user,
      // App.js swaps the whole navigator, and this screen unmounts. There is no
      // navigate() call to get wrong, and no way back into a form already submitted.
      if (!ok) {
        setFailed(true);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      // iOS overlays the keyboard, Android resizes the window itself (see
      // softwareKeyboardLayoutMode in app.json), so only iOS needs the padding.
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Identity block, so the login screen still looks like M-Hike rather than a
            bare form on a blank page. */}
        <View style={styles.brand}>
          <View style={styles.logo}>
            <MaterialIcons
              name="terrain"
              size={sizes.emptyArt - spacing.lg * 2}
              color={colors.onPrimaryContainer}
            />
          </View>
          <Text style={styles.appName}>M-Hike</Text>
          <Text style={styles.tagline}>Sign in to your hikes</Text>
        </View>

        <Card style={styles.card}>
          <FormField
            label="Username or email"
            required
            startIcon="person"
            value={form.identifier}
            onChangeText={(text) => updateField('identifier', text)}
            error={errors.identifier}
            placeholder="e.g. alex or alex@example.com"
            autoCapitalize="none"
          />

          <FormField
            label="Password"
            required
            secure
            textContentType="password"
            value={form.password}
            onChangeText={(text) => updateField('password', text)}
            error={errors.password}
            placeholder="Your password"
          />

          <Checkbox
            label="Remember me on this device"
            checked={remember}
            onChange={setRemember}
            style={styles.remember}
          />

          {/* The generic failure message. It sits above the button rather than on either
              field, because it deliberately does not belong to one of them. */}
          {failed ? (
            <View style={styles.failureBanner}>
              <MaterialIcons name="error-outline" size={sizes.iconMd} color={colors.error} />
              <Text style={styles.failureText}>Invalid username or password</Text>
            </View>
          ) : null}

          {busy ? (
            <View style={styles.busy}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.busyText}>Checking...</Text>
            </View>
          ) : (
            <AppButton
              label="Log in"
              icon="login"
              onPress={handleLogin}
              style={styles.submit}
            />
          )}
        </Card>

        <Pressable
          style={styles.switchLink}
          onPress={() => navigation.navigate('Register')}
          accessibilityRole="button"
        >
          <Text style={styles.switchText}>
            Don&apos;t have an account?
            <Text style={styles.switchAction}> Register</Text>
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
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: screenGutter,
    paddingVertical: spacing.xl,
  },
  brand: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logo: {
    width: sizes.emptyArt,
    height: sizes.emptyArt,
    borderRadius: sizes.emptyArt / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryContainer,
  },
  appName: {
    ...typeStyle.display,
    color: colors.onSurface,
    marginTop: spacing.md,
  },
  tagline: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    marginTop: spacing.xs,
  },
  // Each field carries its own bottom margin, so the card drops its bottom padding.
  card: {
    padding: spacing.md,
    paddingBottom: spacing.md,
  },
  remember: {
    marginBottom: spacing.sm,
  },
  failureBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    marginBottom: spacing.sm,
    borderRadius: spacing.sm,
    backgroundColor: colors.errorContainer,
  },
  failureText: {
    ...typeStyle.caption,
    flex: 1,
    color: colors.onErrorContainer,
    marginLeft: spacing.sm,
  },
  submit: {
    marginTop: spacing.xs,
  },
  busy: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizes.buttonHeight,
    marginTop: spacing.xs,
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
