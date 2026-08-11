# TASKS — M-Hike React Native

## Status

| Feature                                  | State    |
| ---------------------------------------- | -------- |
| (e) Hike form + validation + confirmation | Done     |
| (f) expo-sqlite storage, list/edit/delete | Done     |
| (c) Observations (ported extra)           | Done     |
| (d) Search, basic + advanced (ported extra) | Done   |
| (g) GPS location autofill                 | Done     |
| (g) Material 3 UI matching the Android app | Done    |
| (g) Offline user accounts                 | Done     |
| (g) Per-account hike ownership            | Done     |

---

## Latest: hikes are owned per account

Every hike belongs to exactly one account. A logged-in user sees, opens, edits, searches
and deletes only their own rows; nothing in the app can read or write a hike without a
`user_id = ?` predicate.

### What changed

| File | Change |
| ---- | ------ |
| `db/hikeRepository.js` | `VISIBLE_TO_USER` (`user_id IS NULL OR user_id = ?`) replaced by `OWNED_BY_USER` (`user_id = ?`); `insertHike` is now async and reads the owner from the session itself; new `claimUnownedHikes` |
| `util/LegacyHikes.js` | **New.** One-shot claim of ownerless hikes, guarded by the `legacy_hikes_claimed` flag in AsyncStorage |
| `util/AuthContext.js` | `register` runs the legacy claim after the first successful sign-up |
| `db/observationRepository.js` | Every function takes the user id and checks the parent hike through `getHikeById` first |
| `db/database.js` | The v3 `ALTER TABLE` now adds `user_id INTEGER REFERENCES users(user_id)` |
| `screens/ConfirmHikeScreen.js` | `await insertHike(hike)` — no user id is passed on the insert path at all |
| `screens/HikeDetailScreen.js`, `screens/AddObservationScreen.js` | Observation calls scoped; the observation form checks the parent hike on open |
| `screens/HikeListScreen.js` | Dialog now reads "Delete all of your hikes?" |

### Decisions taken, for the report

1. **Legacy hikes are claimed, not shared.** This reverses the earlier "`user_id IS NULL`
   means visible to everybody" decision — shared-with-everybody is a leak by another
   name. The first account registered after the upgrade adopts every ownerless row.
   Registration, not login, is the trigger: a login means the account already existed,
   so it cannot be the author of pre-account data. The one-shot AsyncStorage flag is
   what stops a second registration hoovering up anything still NULL.
2. **The owner is read at the point of the INSERT.** `insertHike` calls
   `SessionManager.getLoggedInUserId()` itself instead of taking a parameter, so the
   stamp cannot be wrong, forgotten, or left stale by a logout. It returns `-1` when
   nobody is signed in, and the insert is refused and logged rather than writing an
   ownerless row. This is the reason the function is async while the rest of the
   repository is synchronous — the session lives in AsyncStorage.
3. **Observations have no `user_id`.** Ownership is inherited from the parent hike, so
   the fact is stored once and two copies cannot disagree. Every observation call
   fetches the parent with the ownership-checked `getHikeById` first.
4. **The ownership clause is seeded outside the search's criteria loop.** If it were one
   more optional clause it could be the branch nobody took, and an empty search box
   would list the whole table.
5. **No version bump was needed.** `user_id` was already added by `ALTER TABLE` at v3,
   and the requirement is explicitly non-destructive, so nothing is dropped or
   recreated. The `REFERENCES users(user_id)` clause was added to that same `ALTER`, so
   new installs and any device still on v2 get the real foreign key; a device already on
   v3 from an earlier build keeps the column without the constraint, because adding a
   constraint afterwards means rebuilding the table.

### Verification — every hike statement in the codebase

`grep` for `FROM hikes`, `UPDATE hikes` and `DELETE FROM hikes` returns these, all in
`db/hikeRepository.js` and all scoped:

| Line | Statement | Scoped by |
| ---- | --------- | --------- |
| 124 | `UPDATE hikes SET user_id = ? WHERE user_id IS NULL` | The legacy claim itself — targets only ownerless rows, runs at most once |
| 138 | `UPDATE hikes SET ... WHERE id = ? AND user_id = ?` | `OWNED_BY_USER`; `user_id` is never in the SET list |
| 151 | `SELECT * FROM hikes WHERE user_id = ? ORDER BY id DESC` | `OWNED_BY_USER` |
| 167 | `SELECT * FROM hikes WHERE id = ? AND user_id = ?` | `OWNED_BY_USER` |
| 179 | `DELETE FROM hikes WHERE id = ? AND user_id = ?` | `OWNED_BY_USER` |
| 194 | `DELETE FROM hikes WHERE user_id = ?` | `OWNED_BY_USER` — delete-all, never a bare `DELETE FROM hikes`, never touches `users` |
| 272 | `SELECT * FROM hikes WHERE <clauses>` | `clauses` is seeded with `OWNED_BY_USER` before any criteria are added |

The five `observations` statements carry no `user_id` by design; each is reached only
after `ownsHike(hikeId, userId)` has passed.

### Still to verify on a device

Run the acceptance path: as A add two hikes with observations → log out → register B →
B's list is empty → add one hike as B → B's "Delete all of your hikes" removes only B's
→ log in as A → A's two hikes and their observations are intact → searching as B for A's
hike name returns nothing.

---

## Latest: offline user authentication

Built from the Android spec previously in this file, translated to React Native. The two
apps still do not talk to each other — separate databases, separate code.

### Schema — bumped to v3

`users` table, and a nullable `user_id` owner column on `hikes`.

| Column                          | Notes                                            |
| ------------------------------- | ------------------------------------------------ |
| `user_id` INTEGER PK AUTOINCREMENT |                                               |
| `username` TEXT NOT NULL UNIQUE COLLATE NOCASE | case-insensitive uniqueness       |
| `email` TEXT NOT NULL UNIQUE COLLATE NOCASE    |                                   |
| `full_name` TEXT                |                                                  |
| `password` TEXT NOT NULL        | plaintext, as typed — see v4 below               |
| `avatar_ref` TEXT               | nullable, unused so far                          |
| `bio` TEXT                      | nullable                                         |
| `experience_level` TEXT         | mirrors what the Profile screen already showed   |
| `home_location` TEXT            | mirrors what the Profile screen already showed   |
| `created_at` TEXT NOT NULL      | ISO-8601                                         |

Migration to v3 is additive. `user_id` is added by `ALTER TABLE`, not by the CREATE
statement, so a phone upgrading from v2 gains the column without losing a single hike.

### Schema — bumped to v4, and this one wipes

`password_hash` + `password_salt` were replaced by a single `password TEXT NOT NULL`
column holding the password exactly as typed. Hashing is gone: `util/passwordUtils.js`
was deleted and nothing replaced it.

**v4 is the one destructive migration.** A hash cannot be turned back into the password
it came from, so the accounts stored under v3 could not be carried across — they would
have become rows nobody could log into. `migrate()` therefore drops `observations`,
`hikes` and `users` (child before parent, because foreign keys are on) and recreates them
empty. Every account and every hike has to be entered again.

Be ready to defend this in the demo rather than skate past it: storing plaintext means
anyone who copies `mhike.db` off the device reads every password, which is exactly what
the hash prevented. The mitigations that remain are that the password is stored in one
place only — never in the session, never on a `user` object handed to a screen — and that
every query is still parameterised.

### Files added

| File                             | What it does                                          |
| -------------------------------- | ----------------------------------------------------- |
| `util/SessionManager.js`         | AsyncStorage session, with "Remember me"               |
| `util/AuthContext.js`            | Who is signed in, for the whole app                    |
| `db/userRepository.js`           | All `users` SQL, parameterised                         |
| `screens/LoginScreen.js`         | Sign in                                                |
| `screens/RegisterScreen.js`      | Create an account                                      |
| `screens/ChangePasswordScreen.js`| Change password, old one required                      |
| `components/Checkbox.js`         | "Remember me"                                          |

### Files changed

- `db/database.js` — v3 migration
- `db/hikeRepository.js` — every query scoped to the owner
- `model/validation.js` — shared account validators (the "ValidationUtils")
- `components/FormField.js` — `secure` prop with a show/hide eye
- `screens/ProfileScreen.js` — reads the logged-in user; logout, change password
- `screens/EditProfileScreen.js` — writes to `users`, re-checks uniqueness
- `screens/{HikeList,HikeDetail,ConfirmHike,Search}Screen.js` — pass the owner id
- `util/ProfileStore.js` — profile removed; only device settings remain
- `App.js` — auth gate

### Decisions taken, for the report

1. ~~**Not PBKDF2.**~~ **Superseded at v4.** There is no hashing at all now; the password
   column holds what the user typed. `util/passwordUtils.js` has been deleted. What is
   still true, and worth saying explicitly, is that parameterised queries are doing more
   work than before: the password now goes into the `WHERE` clause of the login query, so
   `' OR '1'='1` in the password box would log anyone in if that string were ever
   concatenated into the SQL. It is bound as a `selectionArg` instead.
2. ~~**Pre-account hikes are shared.**~~ **Superseded** by the ownership change above:
   `user_id IS NULL` no longer means "visible to everybody". Legacy rows are claimed
   once, by the first account registered after the upgrade.
3. **Generic login failure.** "Invalid username or password" never says which was wrong,
   so an attacker cannot use the message to work out which usernames exist. The single
   query now returns no row for both causes, so the code could not tell them apart even
   if it wanted to. (The dummy-hash timing defence went with the hashing — there is no
   longer a slow path to hide behind, and a string comparison is too fast to time.)
4. **Route guarding by navigator, not by check.** Signed out, the hike screens are not
   mounted at all, so there is no protected route to reach and no history to go back
   into after logout.

### Still to verify on a device

- The v4 wipe. First launch after this change should show an empty hike list and no
  accounts — register a fresh one.
- `expo-crypto` is still in `package.json` but nothing imports it now. Left installed
  rather than removed unasked; say so if the lecturer spots it.

---

## Screenshots to take

1. Login screen, empty
2. Login screen showing "Invalid username or password"
3. Register screen with several inline field errors visible at once
4. Register showing "Username already taken"
5. Profile screen, populated from the `users` row
6. Logout confirmation dialog
7. Change password screen with "That is not your current password"
8. Hike list for two different accounts, showing they are separate
9. The "Delete all of your hikes?" confirmation dialog
10. Account B's search for account A's hike name, showing "No matches"

## To show in the video

1. Fresh install → Login appears → Register → land on the hike list
2. Add a hike → open Profile (your details) → Edit profile → Change password
3. Log out → log back in with the **new** password → the hike is still there
4. Register a second account → its hike list is empty → the first account's hike is not
   visible
5. Kill and reopen with "Remember me" ticked → login screen is skipped
6. Untick "Remember me", log in, kill and reopen → login screen returns
7. Ownership, end to end: two hikes with observations as A → log out → register B →
   empty list → add one hike as B → B's "Delete all of your hikes" removes only B's →
   log back in as A → both hikes and their observations are still there → search as B
   for A's hike name returns nothing
