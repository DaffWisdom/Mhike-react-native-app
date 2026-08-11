import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Small key/value settings, stored with AsyncStorage -- the React Native equivalent of
 * Android's SharedPreferences.
 *
 * This module used to hold the profile as well. It no longer does: since schema v3 the
 * profile is a row in the `users` table owned by the logged-in account, read and written
 * through db/userRepository. What is left here is genuinely device-level rather than
 * account-level -- the theme is a property of this phone, not of whoever is signed in,
 * so it deliberately survives logging out and is shared by every account.
 *
 * Session keys live in SessionManager rather than here, so there is one obvious place to
 * look for anything security related.
 */

const SETTINGS_KEY = '@settings_data';

const DEFAULT_SETTINGS = { theme: 'System Default' };

export const getSettings = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(SETTINGS_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : { ...DEFAULT_SETTINGS };
  } catch (e) {
    // A corrupted or unreadable value falls back to the defaults rather than throwing:
    // the app must still start even if this store is unusable.
    console.error('Error reading settings', e);
    return { ...DEFAULT_SETTINGS };
  }
};

export const saveSettings = async (settings) => {
  try {
    const jsonValue = JSON.stringify(settings);
    await AsyncStorage.setItem(SETTINGS_KEY, jsonValue);
  } catch (e) {
    console.error('Error saving settings', e);
  }
};
