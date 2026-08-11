import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Who is logged in, remembered across app launches.
 * The React Native counterpart of Android's util/SessionManager.java, which wraps
 * SharedPreferences -- AsyncStorage is the same idea: a small key/value store on disk.
 *
 * WHAT IS DELIBERATELY NOT STORED
 * -------------------------------
 * The password. AsyncStorage is not encrypted, so anything written here is readable by
 * anyone with access to the app's data directory. The session holds the user id, which
 * is useless on its own: it identifies a row, it does not prove anyone knows the
 * password. This stays true now that the users table stores passwords in plaintext --
 * the password lives in exactly one place, and this is not it.
 *
 * The username is stored alongside it purely so a returning user can be greeted without
 * a database read before the first screen paints.
 */

const USER_ID_KEY = '@session_user_id';
const USERNAME_KEY = '@session_username';
const REMEMBER_KEY = '@session_remember';

/** Returned by getLoggedInUserId when nobody is logged in, matching the Android API. */
export const NO_USER = -1;

/**
 * Starts a session.
 *
 * `remember` is the "Remember me" tick box on the login screen. When it is false the
 * session is still written -- the app has to know who is logged in while it is running
 * -- but it is flagged as session-only, and restoreSession clears it on the next cold
 * start. That is the behaviour a user expects on a shared or borrowed phone.
 */
export async function createSession(userId, username, remember = true) {
  await AsyncStorage.multiSet([
    [USER_ID_KEY, String(userId)],
    [USERNAME_KEY, username ?? ''],
    [REMEMBER_KEY, remember ? 'true' : 'false'],
  ]);
}

/**
 * The session to resume on a cold start, or null if there is none.
 *
 * This is where a not-remembered session is discarded. Android does it by clearing the
 * key in the last activity's onDestroy(); a React Native app cannot rely on being told
 * it is closing, so the check is made on the way back in instead -- which is more
 * reliable, because it also covers the app being killed by the OS rather than closed.
 */
export async function restoreSession() {
  const entries = await AsyncStorage.multiGet([USER_ID_KEY, USERNAME_KEY, REMEMBER_KEY]);
  const values = Object.fromEntries(entries);

  const storedId = values[USER_ID_KEY];
  if (!storedId) {
    return null;
  }

  if (values[REMEMBER_KEY] !== 'true') {
    await logout();
    return null;
  }

  const userId = Number.parseInt(storedId, 10);
  if (!Number.isFinite(userId) || userId < 0) {
    // A corrupted value is treated as no session rather than being trusted.
    await logout();
    return null;
  }

  return { userId, username: values[USERNAME_KEY] ?? '' };
}

/** The logged-in user's id, or NO_USER. */
export async function getLoggedInUserId() {
  const stored = await AsyncStorage.getItem(USER_ID_KEY);
  if (!stored) {
    return NO_USER;
  }
  const userId = Number.parseInt(stored, 10);
  return Number.isFinite(userId) ? userId : NO_USER;
}

export async function isLoggedIn() {
  return (await getLoggedInUserId()) !== NO_USER;
}

/** Ends the session by removing every key, so nothing is left half-cleared. */
export async function logout() {
  await AsyncStorage.multiRemove([USER_ID_KEY, USERNAME_KEY, REMEMBER_KEY]);
}
