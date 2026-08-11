import * as SQLite from 'expo-sqlite';

/**
 * Opens the SQLite database, switches foreign keys on and creates/migrates the schema.
 *
 * This is the React Native counterpart of Android's db/DatabaseHelper.java. The file
 * name and schema version are identical on both apps, and the CREATE TABLE statements
 * below are copied verbatim from the Android DDL so the report can show one schema.
 */

export const DATABASE_NAME = 'mhike.db';

/**
 * v1 = hikes only, v2 added observations, v3 added user accounts and gave hikes an
 * owner, v4 replaced the two password columns with one, v5 is an empty bump that
 * keeps the number in step with the Android helper. Same numbering as the Android
 * helper.
 */
export const SCHEMA_VERSION = 4;

const CREATE_HIKES_TABLE = `
  CREATE TABLE IF NOT EXISTS hikes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    location TEXT NOT NULL,
    date TEXT NOT NULL,
    parking_available INTEGER NOT NULL,
    length REAL NOT NULL,
    difficulty TEXT NOT NULL,
    description TEXT,
    terrain_type TEXT,
    estimated_duration_mins INTEGER,
    group_size INTEGER NOT NULL DEFAULT 1
  );
`;

const CREATE_OBSERVATIONS_TABLE = `
  CREATE TABLE IF NOT EXISTS observations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hike_id INTEGER NOT NULL,
    observation TEXT NOT NULL,
    observed_at TEXT NOT NULL,
    category TEXT,
    comments TEXT,
    FOREIGN KEY(hike_id) REFERENCES hikes(id) ON DELETE CASCADE
  );
`;

/**
 * The accounts table, added in v3.
 *
 * COLLATE NOCASE on username and email is what makes "Alex" and "alex" the same
 * account. Doing it in the schema rather than by lower-casing in JavaScript means the
 * UNIQUE constraint itself is case-insensitive, so a duplicate is rejected by the
 * database even if some future code path forgets to normalise first.
 *
 * `password` holds the password exactly as it was typed. This is a deliberate decision
 * taken for this coursework build: it replaced a salted, iterated-SHA-256 hash so that
 * the stored value can be read straight out of the table during the demo. The trade-off
 * is worth stating plainly rather than hiding -- anyone who can read the .db file off
 * the device can read every account's password, which is precisely what the hash
 * prevented. It is safe here only because the database is local to one device and holds
 * no real accounts. A shipped app would hash.
 *
 * The column is NOT declared COLLATE NOCASE, unlike username and email. A password is
 * case-sensitive: "Summit2024" and "summit2024" must be two different passwords, so this
 * column keeps SQLite's default binary comparison.
 *
 * experience_level and home_location mirror the fields the Profile screen already
 * showed when it was backed by AsyncStorage, so nothing disappears from that screen
 * when it moves onto the logged-in user's row.
 */
const CREATE_USERS_TABLE = `
  CREATE TABLE IF NOT EXISTS users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    full_name TEXT,
    password TEXT NOT NULL,
    avatar_ref TEXT,
    bio TEXT,
    experience_level TEXT,
    home_location TEXT,
    created_at TEXT NOT NULL
  );
`;

// Cached so the whole app shares one connection, mirroring the singleton
// DatabaseHelper on Android. Opening a second connection would need the foreign-key
// pragma applying again, which is exactly the bug this avoids.
let database = null;

/**
 * Returns the shared database handle, opening and migrating it on first use.
 *
 * The synchronous API is used throughout. The tables are tiny and every query is a
 * local disk read, so the cost is negligible, and it keeps the repository functions
 * plain function calls -- no loading state has to be threaded through every screen.
 */
export function getDatabase() {
  if (database === null) {
    database = SQLite.openDatabaseSync(DATABASE_NAME);
    configure(database);
    migrate(database);
  }
  return database;
}

/**
 * Foreign key enforcement is OFF by default in SQLite and is a per-connection
 * setting, not a property of the file. Android does this in onConfigure() via
 * setForeignKeyConstraintsEnabled(true). Without this line the ON DELETE CASCADE on
 * observations is accepted by the parser but never enforced, so deleting a hike would
 * silently leave its observations behind as orphan rows.
 */
function configure(db) {
  db.execSync('PRAGMA foreign_keys = ON;');
}

/**
 * Creates the schema and records the version, using SQLite's own user_version counter
 * as the equivalent of the version number passed to SQLiteOpenHelper.
 *
 * v1 -> v3 were additive: each step only added a table or a column, so an existing
 * database gained the new pieces without losing the hikes already stored in it.
 *
 * v4 CANNOT be additive, and this is the one destructive step in the app. It replaces
 * password_hash and password_salt with a single `password` column, and there is no way
 * to fill that column in for the accounts already stored: a hash is one-way by design,
 * so the passwords those rows were built from cannot be recovered. Keeping the rows
 * would leave accounts nobody could ever log into. Any database older than v4 is
 * therefore dropped and rebuilt empty, and every account and hike has to be created
 * again -- which is exactly what was wanted here.
 */
function migrate(db) {
  const row = db.getFirstSync('PRAGMA user_version;');
  const currentVersion = row ? row.user_version : 0;

  // 0 means a brand new file with nothing in it to drop.
  if (currentVersion > 0 && currentVersion < 4) {
    dropEverything(db);
  }

  // Safe to run unconditionally: every statement is CREATE TABLE IF NOT EXISTS, so on an
  // up-to-date database this is a no-op, and after the drop above it rebuilds the lot.
  db.execSync(CREATE_HIKES_TABLE);
  db.execSync(CREATE_OBSERVATIONS_TABLE);
  db.execSync(CREATE_USERS_TABLE);
  addHikeOwnerColumn(db);

  if (currentVersion < SCHEMA_VERSION) {
    // PRAGMA statements cannot take a bound `?` parameter, so the version is
    // interpolated. It is a hardcoded constant in this file and never user input,
    // so the no-string-concatenation rule is not being broken here.
    db.execSync(`PRAGMA user_version = ${SCHEMA_VERSION};`);
  }
}

/**
 * Empties the database by dropping all three tables.
 *
 * The order is child-before-parent -- observations reference hikes, hikes reference
 * users -- because foreign keys are ON. Dropping users first would either fail or, worse,
 * leave rows pointing at an account that no longer exists.
 *
 * DROP TABLE IF EXISTS rather than plain DROP TABLE: a v1 database has no observations
 * table and a v2 one has no users table, and a missing table here is expected, not an
 * error.
 */
function dropEverything(db) {
  db.execSync('DROP TABLE IF EXISTS observations;');
  db.execSync('DROP TABLE IF EXISTS hikes;');
  db.execSync('DROP TABLE IF EXISTS users;');
}

/**
 * Adds the nullable `user_id` owner column to an existing hikes table.
 *
 * Deliberately NOT part of CREATE_HIKES_TABLE: that statement only runs on a brand new
 * database, so a phone upgrading from v2 would never gain the column. ALTER TABLE is
 * what carries an existing table forward, and it is additive -- no hike row is dropped
 * or rewritten, which is the requirement in TASKS.md that existing data must survive.
 *
 * The column has to be nullable, because ALTER TABLE ADD COLUMN cannot add a NOT NULL
 * column without a default and there is no sensible default owner. Rows left with
 * user_id IS NULL are hikes saved before accounts existed; they are invisible to every
 * account until the first registration claims them (see util/LegacyHikes.js). Nothing
 * else in the app ever leaves user_id NULL -- insertHike refuses to write a row without
 * a logged-in user.
 *
 * REFERENCES users(user_id) makes the owner a real foreign key rather than a loose
 * integer, so with PRAGMA foreign_keys ON a hike cannot point at an account that does
 * not exist. SQLite only allows a REFERENCES clause on ADD COLUMN when the new column
 * defaults to NULL, which is exactly the case here. Note that a database already on v3
 * from an earlier build has the column without the constraint: adding a constraint
 * afterwards requires rebuilding the table, and the requirement is explicitly that this
 * migration must not drop or recreate hikes.
 *
 * The try/catch handles the one case ALTER TABLE cannot: a database that already has
 * the column. SQLite has no "ADD COLUMN IF NOT EXISTS", so a re-run raises "duplicate
 * column name", which is the expected no-op here rather than a failure.
 */
function addHikeOwnerColumn(db) {
  try {
    db.execSync(
      'ALTER TABLE hikes ADD COLUMN user_id INTEGER REFERENCES users(user_id);',
    );
  } catch (error) {
    if (!String(error.message ?? error).includes('duplicate column')) {
      throw error;
    }
  }
}
