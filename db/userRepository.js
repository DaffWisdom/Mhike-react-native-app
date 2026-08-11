import { getDatabase } from './database';

/**
 * All database access for the `users` table. Ported from Android's db/UserDao.java.
 *
 * PASSWORDS ARE STORED AS TYPED
 * -----------------------------
 * The `password` column holds the plaintext password. There is no hashing anywhere in
 * this app. Be ready to say so directly in the demo, and to say what it costs: anyone
 * who can pull mhike.db off the device can read every password in it. That is acceptable
 * only because this is a local, single-device coursework build with no real accounts.
 *
 * SQL INJECTION DEFENCE
 * ---------------------
 * Every statement below uses `?` placeholders with the values handed to the driver
 * separately, so a value is never parsed as SQL. This matters more now, not less. The
 * login screen feeds both a username and a password straight from text boxes into a
 * WHERE clause; if either were concatenated into the SQL text then typing  ' OR '1'='1
 * would make the condition true for the first row in the table and log the attacker in
 * as somebody else. With placeholders the same input is compared as an ordinary string,
 * so it simply matches no account.
 *
 * Every function here is synchronous, like the other repositories. They were async only
 * because hashing was slow; a plain string comparison is not.
 */

/**
 * Maps a raw row to the camelCase object the screens use.
 *
 * The password is deliberately NOT included. Nothing outside this module has any reason
 * to see it, and leaving it out means it cannot be accidentally logged, passed into a
 * navigation param, or rendered on screen. That containment is the only protection the
 * password has left now that it is not hashed, so it matters.
 */
function rowToUser(row) {
  if (!row) return null;
  return {
    id: row.user_id,
    username: row.username,
    email: row.email,
    fullName: row.full_name,
    avatarRef: row.avatar_ref,
    bio: row.bio,
    experienceLevel: row.experience_level,
    homeLocation: row.home_location,
    createdAt: row.created_at,
  };
}

/**
 * Creates an account, returning the new user id, or -1 if the username or email is
 * already taken.
 *
 * The UNIQUE constraints are the real guard, not the usernameExists/emailExists checks
 * the register screen runs first. Those checks exist to give a friendly inline error;
 * this catch is what makes a duplicate genuinely impossible, including in the gap
 * between checking and inserting.
 */
export function insertUser(user, password) {
  try {
    const result = getDatabase().runSync(
      `INSERT INTO users
         (username, email, full_name, password,
          avatar_ref, bio, experience_level, home_location, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        user.username.trim(),
        user.email.trim(),
        user.fullName ? user.fullName.trim() : null,
        // Written exactly as typed -- not trimmed, not normalised. A leading or trailing
        // space is a legitimate part of a password, and stripping it here would silently
        // store something the user cannot then type at the login screen.
        password,
        user.avatarRef ?? null,
        user.bio ?? null,
        user.experienceLevel ?? 'Beginner',
        user.homeLocation ?? null,
        new Date().toISOString(),
      ],
    );
    return result.lastInsertRowId;
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return -1;
    }
    throw error;
  }
}

/**
 * Whether a username is taken.
 *
 * `excludeUserId` lets the Edit Profile screen ask "is anyone ELSE using this?" --
 * without it, saving the form without changing your username would report your own row
 * as a clash.
 */
export function usernameExists(username, excludeUserId = null) {
  return existsInColumn('username', username, excludeUserId);
}

export function emailExists(email, excludeUserId = null) {
  return existsInColumn('email', email, excludeUserId);
}

/**
 * Checks a login and returns the user on success, or null on failure.
 *
 * The caller is told only "success" or "failure" -- never which of the two was wrong.
 * That is a deliberate security decision: replying "no such user" would let an attacker
 * enumerate valid accounts by watching which names produce a different message.
 *
 * Accepts either the username or the email, so a user does not have to remember which
 * one they signed up with. Both columns are COLLATE NOCASE, so the match is
 * case-insensitive without lower-casing anything here. The password comparison is NOT
 * case-insensitive: `password` uses SQLite's default binary collation, so it has to be
 * an exact match.
 *
 * All three values are bound as selectionArgs. The password in particular is never
 * pasted into the SQL string -- that is what stops  ' OR '1'='1  in the password box
 * from turning the WHERE clause into something always true.
 *
 * The extra brackets around the two identifier tests matter. AND binds tighter than OR,
 * so without them the condition would read
 *   username = ?  OR  (email = ? AND password = ?)
 * and a correct username with any password at all would log the user in.
 */
export function authenticate(usernameOrEmail, password) {
  const identifier = String(usernameOrEmail ?? '').trim();
  if (identifier.length === 0) {
    return null;
  }

  const row = getDatabase().getFirstSync(
    `SELECT * FROM users
     WHERE (username = ? OR email = ?) AND password = ?
     LIMIT 1;`,
    [identifier, identifier, String(password ?? '')],
  );

  // No row means either no such account or the wrong password, and the caller is told
  // the same thing in both cases.
  return rowToUser(row);
}

/** One account by id. Used to reload the logged-in user on every app start. */
export function getUserById(id) {
  const row = getDatabase().getFirstSync('SELECT * FROM users WHERE user_id = ?;', [id]);
  return rowToUser(row);
}

/**
 * Saves profile edits. Returns true if a row changed.
 *
 * Only the profile columns are listed. The password column is untouched by design --
 * changing a password goes through changePassword, which requires the old one.
 */
export function updateUser(user) {
  try {
    const result = getDatabase().runSync(
      `UPDATE users SET
         username = ?, email = ?, full_name = ?, avatar_ref = ?,
         bio = ?, experience_level = ?, home_location = ?
       WHERE user_id = ?;`,
      [
        user.username.trim(),
        user.email.trim(),
        user.fullName ? user.fullName.trim() : null,
        user.avatarRef ?? null,
        user.bio ?? null,
        user.experienceLevel ?? null,
        user.homeLocation ?? null,
        user.id,
      ],
    );
    return result.changes > 0;
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return false;
    }
    throw error;
  }
}

/**
 * Changes a password, but only on proof of the current one.
 *
 * Re-checking the old password is what stops someone who finds an unlocked phone from
 * locking the real owner out of their own account.
 *
 * The old password is compared in JavaScript with === rather than in the WHERE clause.
 * Both work; fetching the row first separates "no such user" from "wrong password" while
 * debugging, and the row is needed anyway to prove the account exists. The value still
 * arrives through a bound parameter on the SELECT, so nothing user-typed reaches the SQL
 * text.
 *
 * The rules the new password has to satisfy -- at least 8 characters, at least one letter
 * and one digit, and typed twice identically -- are enforced by validatePasswordChange in
 * model/validation.js before this is ever called, so they are shared with Register rather
 * than duplicated here.
 */
export function changePassword(userId, oldPassword, newPassword) {
  const row = getDatabase().getFirstSync('SELECT * FROM users WHERE user_id = ?;', [userId]);
  if (!row) {
    return false;
  }

  if (row.password !== String(oldPassword ?? '')) {
    return false;
  }

  const result = getDatabase().runSync(
    'UPDATE users SET password = ? WHERE user_id = ?;',
    [String(newPassword ?? ''), userId],
  );
  return result.changes > 0;
}

/**
 * Shared body of usernameExists / emailExists.
 *
 * The column name is chosen from a fixed pair by those two functions and is never user
 * input, so interpolating it does not reopen the injection hole the `?` placeholders
 * close -- the VALUE, which is the part a user controls, is still bound.
 */
function existsInColumn(column, value, excludeUserId) {
  const trimmed = String(value ?? '').trim();
  if (trimmed.length === 0) {
    return false;
  }

  const row = excludeUserId === null || excludeUserId === undefined
    ? getDatabase().getFirstSync(
      `SELECT 1 AS found FROM users WHERE ${column} = ? LIMIT 1;`,
      [trimmed],
    )
    : getDatabase().getFirstSync(
      `SELECT 1 AS found FROM users WHERE ${column} = ? AND user_id <> ? LIMIT 1;`,
      [trimmed, excludeUserId],
    );

  return Boolean(row);
}

/** SQLite reports a broken UNIQUE constraint by message rather than by error code. */
function isUniqueConstraintError(error) {
  return String(error.message ?? error).toUpperCase().includes('UNIQUE');
}
