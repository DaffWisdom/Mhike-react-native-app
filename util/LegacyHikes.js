import AsyncStorage from '@react-native-async-storage/async-storage';
import { claimUnownedHikes } from '../db/hikeRepository';

/**
 * The one-off tidy-up for hikes that existed before accounts did.
 *
 * THE PROBLEM
 * -----------
 * `user_id` was added to `hikes` by ALTER TABLE, which cannot fill in a value for rows
 * that are already there -- every hike saved before the upgrade has user_id IS NULL.
 * Now that every query is scoped with `user_id = ?`, a NULL owner matches nobody, so
 * those hikes would be stored but permanently invisible.
 *
 * THE FIX, AND WHY IT IS SHAPED LIKE THIS
 * ---------------------------------------
 * The first account created after the upgrade takes them. On a single-user phone -- the
 * only way ownerless hikes can exist, since they were saved before logins were possible
 * -- that first account is the person who typed them in, so the hikes end up with their
 * real owner.
 *
 * Registration is the right trigger rather than login, because a *login* means the
 * account already existed, which means it was created after accounts shipped, which
 * means it never owned pre-account data.
 *
 * The one-shot flag is what makes this safe. Without it, registering a second account
 * would run the same UPDATE and hoover up anything still NULL. In practice nothing
 * should be NULL by then, but "in practice nothing should be" is not a guarantee, and a
 * silent transfer of one user's hikes to another is the exact failure this whole change
 * exists to prevent. The flag is written whether or not any rows were actually claimed,
 * so a fresh install (zero legacy rows) also closes the door behind it.
 *
 * AsyncStorage is the React Native equivalent of the SharedPreferences boolean the
 * Android version uses, and the key name is deliberately the same.
 */

const CLAIMED_KEY = 'legacy_hikes_claimed';

/**
 * Claims ownerless hikes for `userId`, at most once in the lifetime of the install.
 * Returns the number of hikes claimed (0 if it has already run).
 *
 * Failures are logged and swallowed: this is a best-effort migration of legacy data, and
 * it must never be the reason a registration that has already succeeded appears to fail.
 */
export async function claimLegacyHikesOnce(userId) {
  try {
    if ((await AsyncStorage.getItem(CLAIMED_KEY)) === 'true') {
      return 0;
    }

    const claimed = claimUnownedHikes(userId);

    // Written after the UPDATE, not before: if the UPDATE throws, the flag stays unset
    // and the next registration can try again rather than leaving the rows stranded.
    await AsyncStorage.setItem(CLAIMED_KEY, 'true');

    return claimed;
  } catch (error) {
    console.error('Could not claim legacy hikes', error);
    return 0;
  }
}
