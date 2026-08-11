import { getDatabase } from './database';
import { NO_USER, getLoggedInUserId } from '../util/SessionManager';

/**
 * All database access for the `hikes` table. Ported from Android's db/HikeDao.java.
 *
 * Every statement uses `?` placeholders with the values passed separately to the
 * driver. No user value is ever concatenated into SQL text -- that is the parameterised
 * query requirement in CLAUDE.md section 3 and it is the same approach as the Android DAO.
 */

/**
 * Maps a raw database row to the camelCase object the screens use.
 *
 * The column names stay exactly as Android writes them (snake_case) because the two
 * apps must share one schema; the JavaScript side converts at this single boundary so
 * no screen has to know about column naming.
 */
function rowToHike(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    location: row.location,
    date: row.date,
    // Stored as INTEGER 0/1 because SQLite has no boolean type.
    parkingAvailable: row.parking_available === 1,
    length: row.length,
    difficulty: row.difficulty,
    description: row.description,
    terrainType: row.terrain_type,
    estimatedDurationMins: row.estimated_duration_mins,
    groupSize: row.group_size,
    userId: row.user_id ?? null,
  };
}

/**
 * OWNERSHIP
 * ---------
 * Every hike belongs to exactly one account. Every statement in this file -- read and
 * write alike -- carries this predicate, so one account can never see, open, edit or
 * delete another's hikes, whatever hike id reaches the function.
 *
 * It is a plain `user_id = ?` equality on purpose. An earlier version also matched
 * `user_id IS NULL` so that pre-accounts hikes stayed visible to everybody, but "shared
 * with everybody" is a leak by another name once ownership is a real requirement: user B
 * would see rows user A had been working with. Legacy rows are handled once, up front,
 * by claiming them for the first account created after the upgrade -- see
 * util/LegacyHikes.js -- and after that no hike is ever ownerless again.
 *
 * NULL also fails this comparison silently rather than matching everything, which is the
 * safe direction: a call that somehow arrives with no user id returns nothing instead of
 * returning the whole table.
 *
 * The fragment is written once and reused by every query, so a new query cannot
 * accidentally forget the filter.
 */
const OWNED_BY_USER = 'user_id = ?';

/** The bound values for an insert or update, in a fixed order shared by both. */
function hikeToParams(hike) {
  return [
    hike.name.trim(),
    hike.location.trim(),
    hike.date,
    hike.parkingAvailable ? 1 : 0,
    Number(hike.length),
    hike.difficulty,
    // Description is optional: store NULL rather than "" so the em-dash display rule
    // has a single condition to test for.
    hike.description && hike.description.trim().length > 0 ? hike.description.trim() : null,
    hike.terrainType,
    hike.estimatedDurationMins,
    hike.groupSize,
  ];
}

/**
 * Inserts a new hike owned by whoever is signed in, and returns its generated id.
 *
 * The owner is read from the session HERE, at the moment of the write, rather than being
 * passed in. That is the single most important line in this file: an id that travels as
 * a screen prop or a navigation param is an id a caller can get wrong, forget, or -- if
 * it were held in a module-level variable -- leave pointing at the previous user after a
 * logout. Reading it from SessionManager at the point of the INSERT means the stamped
 * owner is, by construction, whoever is actually logged in right now.
 *
 * That is also why this function is async while the rest of the file is synchronous:
 * the session lives in AsyncStorage, which has no synchronous read. The cost is one
 * await on the save path, which is the correct place to pay it.
 *
 * No session means no insert. Writing a hike with a NULL owner would recreate exactly
 * the ownerless row the legacy claim exists to clean up, and it would be invisible to
 * every account anyway, so the write is refused and logged instead of half-succeeding.
 */
export async function insertHike(hike) {
  const userId = await getLoggedInUserId();

  if (userId === NO_USER) {
    console.error('insertHike: refused -- no user is logged in, so the hike has no owner');
    throw new Error('You must be signed in to save a hike.');
  }

  const result = getDatabase().runSync(
    `INSERT INTO hikes
       (name, location, date, parking_available, length, difficulty,
        description, terrain_type, estimated_duration_mins, group_size, user_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [...hikeToParams(hike), userId],
  );
  return result.lastInsertRowId;
}

/**
 * Gives every ownerless hike to `userId`. Returns how many rows were claimed.
 *
 * Called once, and only once, by util/LegacyHikes.js -- the one-shot guard lives there
 * rather than here so this stays a plain SQL function with no hidden state. See that
 * file for why claiming happens on the first registration.
 */
export function claimUnownedHikes(userId) {
  return getDatabase().runSync(
    'UPDATE hikes SET user_id = ? WHERE user_id IS NULL;',
    [userId],
  ).changes;
}

/**
 * Updates an existing hike. Returns the number of rows changed.
 *
 * The ownership clause is repeated here rather than trusted from the screen: a hike the
 * user cannot see is also a hike they cannot overwrite, whatever id reaches this call.
 * `user_id` itself is never in the SET list, so editing a hike cannot change who owns it.
 */
export function updateHike(hike, userId) {
  const result = getDatabase().runSync(
    `UPDATE hikes SET
       name = ?, location = ?, date = ?, parking_available = ?, length = ?,
       difficulty = ?, description = ?, terrain_type = ?,
       estimated_duration_mins = ?, group_size = ?
     WHERE id = ? AND ${OWNED_BY_USER};`,
    [...hikeToParams(hike), hike.id, userId ?? null],
  );
  return result.changes;
}

/** Every hike this user owns, newest first. `id DESC` matches the Android ordering. */
export function getAllHikes(userId) {
  return getDatabase()
    .getAllSync(`SELECT * FROM hikes WHERE ${OWNED_BY_USER} ORDER BY id DESC;`, [
      userId ?? null,
    ])
    .map(rowToHike);
}

/**
 * One hike, or null if it does not exist OR does not belong to this user.
 *
 * Collapsing "deleted" and "not yours" into the same null is intentional: the detail
 * screen already closes itself on null, so a hike id belonging to another account
 * behaves exactly like one that was deleted, and reveals nothing either way.
 */
export function getHikeById(id, userId) {
  return rowToHike(
    getDatabase().getFirstSync(
      `SELECT * FROM hikes WHERE id = ? AND ${OWNED_BY_USER};`,
      [id, userId ?? null],
    ),
  );
}

/**
 * Deletes one hike. Its observations go with it through the ON DELETE CASCADE foreign
 * key, which is why there is deliberately no "delete observations for hike" function.
 */
export function deleteHike(id, userId) {
  return getDatabase().runSync(
    `DELETE FROM hikes WHERE id = ? AND ${OWNED_BY_USER};`,
    [id, userId ?? null],
  ).changes;
}

/**
 * Deletes every hike this user owns, returning how many went, for the toast.
 *
 * Scoped, not a bare `DELETE FROM hikes`: "delete all" has to mean all of MINE, or one
 * account's tidy-up would silently wipe another account's hikes. It deletes rows from
 * `hikes` only -- it never touches the `users` table, so "delete all hikes" can never
 * become "delete my account".
 */
export function deleteAllHikes(userId) {
  return getDatabase().runSync(
    `DELETE FROM hikes WHERE ${OWNED_BY_USER};`,
    [userId ?? null],
  ).changes;
}

/**
 * Escapes the LIKE wildcards in a user's search text.
 *
 * Without this, typing `%` would match every row instead of finding a literal percent
 * sign, and `_` would match any single character. The backslash is escaped FIRST --
 * if it were done last it would double up the backslashes this function just added and
 * neutralise them. Paired with `ESCAPE '\'` in the SQL below.
 */
function escapeLikeWildcards(value) {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/%/g, '\\%')
    .replace(/_/g, '\\_');
}

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Basic + advanced search behind one query path (Android's HikeDao.search).
 *
 * The criteria object holds six independently optional fields:
 *   { name, location, minLength, maxLength, dateFrom, dateTo }
 * Anything blank or null simply contributes no clause, so with nothing set this
 * returns every hike.
 *
 * Clauses and arguments are built as two parallel arrays and handed to the driver
 * separately. The SQL text itself only ever grows by fixed literal fragments written
 * in this file -- the user's input only ever travels in the argument array.
 */
export function searchHikes(criteria = {}, userId) {
  // The ownership clause is seeded OUTSIDE the criteria-building below, and is never
  // optional, so a search with no criteria at all still only ever returns this user's
  // hikes. If it were just another optional clause it could end up as the branch nobody
  // took, and an empty search box would list the whole table.
  const clauses = [OWNED_BY_USER];
  const args = [userId ?? null];

  if (hasText(criteria.name)) {
    clauses.push("name LIKE ? ESCAPE '\\'");
    args.push(`%${escapeLikeWildcards(criteria.name.trim())}%`);
  }

  if (hasText(criteria.location)) {
    clauses.push("location LIKE ? ESCAPE '\\'");
    args.push(`%${escapeLikeWildcards(criteria.location.trim())}%`);
  }

  // CAST(? AS REAL) matters: bound arguments arrive as text, and without the cast
  // SQLite would compare them as strings, where "10" sorts before "9".
  if (criteria.minLength !== null && criteria.minLength !== undefined) {
    clauses.push('length >= CAST(? AS REAL)');
    args.push(criteria.minLength);
  }
  if (criteria.maxLength !== null && criteria.maxLength !== undefined) {
    clauses.push('length <= CAST(? AS REAL)');
    args.push(criteria.maxLength);
  }

  // Plain text comparison works here only because dates are stored ISO yyyy-MM-dd:
  // fixed width, largest unit first, so lexical order equals chronological order.
  if (hasText(criteria.dateFrom)) {
    clauses.push('date >= ?');
    args.push(criteria.dateFrom);
  }
  if (hasText(criteria.dateTo)) {
    clauses.push('date <= ?');
    args.push(criteria.dateTo);
  }

  return getDatabase()
    .getAllSync(
      `SELECT * FROM hikes WHERE ${clauses.join(' AND ')} ORDER BY id DESC;`,
      args,
    )
    .map(rowToHike);
}
