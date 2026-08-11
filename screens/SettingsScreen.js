import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Card from '../components/Card';
import PickerField from '../components/PickerField';
import SectionHeader from '../components/SectionHeader';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * App settings. Currently one choice: which colour scheme to use.
 *
 * "System Default" is offered first and is the default, because following the device is
 * what a user expects; the explicit Light and Dark options exist so the app can be
 * demonstrated in either mode without changing the phone's settings.
 */

const THEME_OPTIONS = [
  { label: 'System Default', value: 'System Default' },
  { label: 'Light', value: 'Light' },
  { label: 'Dark', value: 'Dark' },
];

export default function SettingsScreen() {
  const { colors, themePreference, setThemePreference } = useTheme();
  const styles = getStyles(colors);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SectionHeader>Appearance</SectionHeader>

      <Card style={styles.group}>
        <PickerField
          label="App theme"
          selectedValue={themePreference}
          onValueChange={setThemePreference}
          options={THEME_OPTIONS}
        />
      </Card>

      <View style={styles.note}>
        <MaterialIcons name="palette" size={sizes.iconMd} color={colors.onSurfaceVariant} />
        <Text style={styles.noteText}>
          The whole app re-tints immediately. Every colour comes from one palette, so no
          screen has to be told about the change.
        </Text>
      </View>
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
  // The picker carries its own bottom margin, so the card drops its bottom padding.
  group: {
    padding: spacing.md,
    paddingBottom: 0,
  },
  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  noteText: {
    ...typeStyle.caption,
    flex: 1,
    color: colors.onSurfaceVariant,
    marginLeft: spacing.sm,
  },
});
