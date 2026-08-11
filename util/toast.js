import { Alert, Platform, ToastAndroid } from 'react-native';

/**
 * Brief confirmation message after a save or delete.
 *
 * The Android app uses Toast for "Hike saved" / "Hike deleted" / "All hikes deleted".
 * React Native exposes ToastAndroid only on Android, so on iOS this degrades to a
 * one-button alert. These are success confirmations, never validation errors --
 * validation is always shown inline on the field (CLAUDE.md section 3).
 */
export function showToast(message) {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert(message);
  }
}
