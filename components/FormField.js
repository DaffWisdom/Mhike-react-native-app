import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import FieldLabel from './FieldLabel';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing, typeStyle } from '../util/theme';

/**
 * A labelled text input with its validation error shown directly underneath it.
 *
 * This is the React Native stand-in for Android's outlined TextInputLayout +
 * setError(): a rounded outlined box that turns red and thickens its stroke when the
 * value is rejected. The mark scheme requires that an invalid field is flagged ON the
 * field, never in a popup, so the error text and the red border live inside this
 * component and every typed field in the app goes through it.
 *
 *   startIcon   - a leading glyph naming the field at a glance (a pin for location)
 *   suffix      - a fixed unit drawn after the text ("km"), so the user never types it
 *   onClear     - adds the clear-text button the search screen's name field uses
 *   rightElement - an arbitrary trailing control (the GPS autofill button)
 *   secure      - masks the text and adds the show/hide eye, for password fields
 */
export default function FormField({
  label,
  value,
  onChangeText,
  error,
  onClear,
  required = false,
  placeholder,
  multiline = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  compact = false,
  startIcon,
  suffix,
  rightElement,
  secure = false,
  textContentType,
}) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const showClear = Boolean(onClear) && value.length > 0;

  /**
   * Whether a password field is currently readable.
   *
   * Offering this at all is a usability decision: a masked field with no way to check it
   * makes a typo invisible, and the usual result is the user picking a shorter, weaker
   * password because it is easier to get right. It always starts masked, so the password
   * is never on screen unless the user asks for it.
   */
  const [revealed, setRevealed] = useState(false);

  return (
    <View style={[styles.container, compact && styles.compact]}>
      <FieldLabel required={required}>{label}</FieldLabel>

      {/* The border sits on this wrapper rather than the TextInput itself, so the
          leading icon, the suffix and the clear button all live inside the same
          outlined box as the text. */}
      <View
        style={[
          styles.inputWrapper,
          multiline && styles.multilineWrapper,
          error && styles.inputError,
        ]}
      >
        {startIcon ? (
          <MaterialIcons
            name={startIcon}
            size={sizes.iconMd}
            color={colors.onSurfaceVariant}
            style={styles.startIcon}
          />
        ) : null}

        <TextInput
          style={[styles.input, multiline && styles.multiline]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.onSurfaceVariant}
          multiline={multiline}
          keyboardType={keyboardType}
          // A password field must never autocapitalise or autocorrect: both would
          // silently rewrite what the user typed, and the field is masked so they could
          // not see it happen.
          autoCapitalize={secure ? 'none' : autoCapitalize}
          autoCorrect={!secure}
          secureTextEntry={secure && !revealed}
          textContentType={textContentType}
          textAlignVertical={multiline ? 'top' : 'center'}
        />

        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}

        {secure ? (
          <Pressable
            style={styles.iconButton}
            onPress={() => setRevealed((shown) => !shown)}
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Hide password' : 'Show password'}
          >
            <MaterialIcons
              name={revealed ? 'visibility-off' : 'visibility'}
              size={sizes.iconMd}
              color={colors.onSurfaceVariant}
            />
          </Pressable>
        ) : null}

        {showClear ? (
          <Pressable
            style={styles.iconButton}
            onPress={onClear}
            accessibilityRole="button"
            accessibilityLabel={`Clear ${label}`}
          >
            <MaterialIcons
              name="cancel"
              size={sizes.iconMd}
              color={colors.onSurfaceVariant}
            />
          </Pressable>
        ) : null}

        {rightElement}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  compact: {
    flex: 1,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizes.touchTarget,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },
  multilineWrapper: {
    alignItems: 'flex-start',
  },
  // Red AND thicker: the state has to survive being read on a greyscale screenshot,
  // and by a user who cannot separate the red from the grey.
  inputError: {
    borderColor: colors.error,
    borderWidth: 2,
  },
  input: {
    ...typeStyle.body,
    flex: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm + spacing.xs,
    color: colors.onSurface,
  },
  multiline: {
    minHeight: 96,
  },
  startIcon: {
    marginLeft: spacing.sm,
  },
  suffix: {
    ...typeStyle.body,
    color: colors.onSurfaceVariant,
    paddingHorizontal: spacing.sm,
  },
  iconButton: {
    padding: spacing.sm,
  },
  error: {
    ...typeStyle.caption,
    color: colors.error,
    marginTop: spacing.xs,
    marginLeft: spacing.xs,
  },
});
