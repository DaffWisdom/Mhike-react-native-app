import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import ActionBar from '../components/ActionBar';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import FormField from '../components/FormField';
import SectionHeader from '../components/SectionHeader';
import { changePassword } from '../db/userRepository';
import { isValid, validatePasswordChange } from '../model/validation';
import { useAuth } from '../util/AuthContext';
import { showToast } from '../util/toast';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * Change the signed-in user's password.
 *
 * The current password is required, and it is checked against the stored one rather than
 * taken on trust. That is what stops someone who picks up an unlocked phone from locking
 * the real owner out of their own account.
 *
 * The new password goes through the same shared validators as Register, so the rules
 * cannot drift between the two screens.
 */
export default function ChangePasswordScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { user } = useAuth();

  const [form, setForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  function updateField(field, value) {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);

    if (errors[field]) {
      const fresh = validatePasswordChange(nextForm);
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

  async function handleSave() {
    if (busy) return;

    const foundErrors = validatePasswordChange(form);
    setErrors(foundErrors);
    if (!isValid(foundErrors)) {
      return;
    }

    setBusy(true);
    try {
      const ok = changePassword(user.id, form.oldPassword, form.newPassword);

      if (!ok) {
        // The only way this fails after validation is a wrong current password, so the
        // error goes on that field rather than in a popup.
        setErrors({ oldPassword: 'That is not your current password' });
        return;
      }

      // The session survives on purpose: the user proved they know both passwords, so
      // forcing them to log in again would be friction with no security benefit. No
      // password material is held in the session, so there is nothing stale to refresh.
      showToast('Password changed');
      navigation.goBack();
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
        <SectionHeader>Confirm it is you</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Current password"
            required
            secure
            textContentType="password"
            value={form.oldPassword}
            onChangeText={(text) => updateField('oldPassword', text)}
            error={errors.oldPassword}
            placeholder="Your password right now"
          />
        </Card>

        <SectionHeader style={styles.laterSection}>Choose a new one</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="New password"
            required
            secure
            textContentType="newPassword"
            value={form.newPassword}
            onChangeText={(text) => updateField('newPassword', text)}
            error={errors.newPassword}
            placeholder="At least 8 characters"
          />

          <FormField
            label="Confirm new password"
            required
            secure
            textContentType="newPassword"
            value={form.confirmPassword}
            onChangeText={(text) => updateField('confirmPassword', text)}
            error={errors.confirmPassword}
            placeholder="Type it again"
          />
        </Card>

        <Text style={styles.note}>
          Your current password has to be correct before a new one can be saved.
        </Text>
      </ScrollView>

      <ActionBar>
        {busy ? (
          <View style={styles.busy}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.busyText}>Updating...</Text>
          </View>
        ) : (
          <AppButton label="Change password" icon="lock" onPress={handleSave} />
        )}
      </ActionBar>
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
    paddingBottom: spacing.md,
  },
  // Each field carries its own bottom margin, so the card drops its bottom padding.
  group: {
    padding: spacing.md,
    paddingBottom: 0,
  },
  laterSection: {
    marginTop: spacing.lg,
  },
  note: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    marginTop: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  busy: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizes.buttonHeight,
  },
  busyText: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    marginLeft: spacing.sm,
  },
});
