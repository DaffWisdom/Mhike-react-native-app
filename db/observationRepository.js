import { getDatabase } from './database';
import { getHikeById } from './hikeRepository';

/**
 * All database access for the `observations` table. Ported from Android's
 * db/ObservationDao.java. Same parameterised-query rule as the hike repository.
 *
 * Note there is no deleteByHikeId function, and that is deliberate: deleting a hike
 * removes its observations through the ON DELETE CASCADE foreign key declared in the
 * schema. Adding one here would hide whether the cascade actually works.
 *
 * OWNERSHIP IS INHERITED, NOT STORED
 * ----------------------------------
 * There is deliberately no user_id column on `observations`. An observation belongs to
 * a hike, and the hike already records its owner, so duplicating it here would create a
 * second copy of the same fact -- and two copies can disagree. Instead every function
 * below takes the caller's user id and checks the PARENT first, through the same
 * ownership-scoped getHikeById the rest of the app uses. If that returns null the hike
 * is missing or belongs to somebody else, and the observation call stops there.
 */

/**
 * True if `hikeId` exists AND belongs to `userId`.
 *
 * Every function in this file goes through here rather than querying `observations`
 * directly by id, so there is exactly one place the rule is written down and no way to
 * reach an observation without passing it.
 */
function ownsHike(hikeId, userId) {
  return getHikeById(hikeId, userId) !== null;
}

function rowToObservation(row) {
  if (!row) return null;
  return {
    id: row.id,
    hikeId: row.hike_id,
    observation: row.observation,
    observedAt: row.observed_at,
    category: row.category,
    comments: row.comments,
  };
}

function observationToParams(observation) {
  return [
    observation.hikeId,
    observation.observation.trim(),
    observation.observedAt,
    // Category is optional; "no category" is stored as NULL so the row's meta line
    // can omit it entirely.
    observation.category ? observation.category : null,
    observation.comments && observation.comments.trim().length > 0
      ? observation.comments.trim()
      : null,
  ];
}

/**
 * Adds an observation to a hike. Returns the new id, or -1 if the parent hike is not
 * this user's.
 *
 * -1 rather than a thrown error, matching insertUser's "username taken" result: the
 * caller has a message to show either way, and a failed ownership check is an expected
 * outcome here, not a crash.
 */
export function insertObservation(observation, userId) {
  if (!ownsHike(observation.hikeId, userId)) {
    console.error('insertObservation: refused -- hike', observation.hikeId, 'is not this user\'s');
    return -1;
  }

  const result = getDatabase().runSync(
    `INSERT INTO observations (hike_id, observation, observed_at, category, comments)
     VALUES (?, ?, ?, ?, ?);`,
    observationToParams(observation),
  );
  return result.lastInsertRowId;
}

/**
 * Updates an observation. Returns the number of rows changed, so 0 means "not yours or
 * no longer there".
 *
 * BOTH hikes are checked. The row being edited must belong to the user (checked through
 * the observation's stored hike_id), and so must the hike it is being moved to (checked
 * through the incoming hike_id). Checking only one of them would let an edit push an
 * observation onto someone else's hike, or pull someone else's observation onto one of
 * your own.
 */
export function updateObservation(observation, userId) {
  const existing = getObservationById(observation.id, userId);

  if (!existing || !ownsHike(observation.hikeId, userId)) {
    console.error('updateObservation: refused -- observation', observation.id, 'is not this user\'s');
    return 0;
  }

  const result = getDatabase().runSync(
    `UPDATE observations SET
       hike_id = ?, observation = ?, observed_at = ?, category = ?, comments = ?
     WHERE id = ?;`,
    [...observationToParams(observation), observation.id],
  );
  return result.changes;
}

/**
 * Observations for one hike, most recent first, or an empty list if the hike is not
 * this user's -- which is the same thing the screen shows for a hike with none, so
 * nothing about another account's data is revealed.
 */
export function getObservationsByHikeId(hikeId, userId) {
  if (!ownsHike(hikeId, userId)) {
    return [];
  }

  return getDatabase()
    .getAllSync(
      'SELECT * FROM observations WHERE hike_id = ? ORDER BY observed_at DESC;',
      [hikeId],
    )
    .map(rowToObservation);
}

/**
 * One observation, or null if it does not exist OR its hike belongs to someone else.
 *
 * The row is read first and then filtered by its parent, because the observation is
 * what tells us which hike to check.
 */
export function getObservationById(id, userId) {
  const found = rowToObservation(
    getDatabase().getFirstSync('SELECT * FROM observations WHERE id = ?;', [id]),
  );

  if (!found || !ownsHike(found.hikeId, userId)) {
    return null;
  }
  return found;
}

/** Deletes one observation. Returns 0 if it does not exist or is not this user's. */
export function deleteObservation(id, userId) {
  if (!getObservationById(id, userId)) {
    console.error('deleteObservation: refused -- observation', id, 'is not this user\'s');
    return 0;
  }

  return getDatabase().runSync('DELETE FROM observations WHERE id = ?;', [id]).changes;
}
