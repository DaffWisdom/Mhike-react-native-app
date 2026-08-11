import { getDatabase, DATABASE_NAME, SCHEMA_VERSION } from "./database.js";

export function checkpointDatabase() {
  getDatabase().execSync("PRAGMA wal_checkpoint(TRUNCATE);");
}

/** Prints every table, plus the schema version, to the console. */
export function dumpDatabase() {
  const db = getDatabase();
  // So the console output and a file pulled straight afterwards agree with each other.
  checkpointDatabase();

  const version = db.getFirstSync("PRAGMA user_version;");
  console.log(
    `\n===== ${DATABASE_NAME} ===== user_version=${version ? version.user_version : 0} ` +
      `(code expects ${SCHEMA_VERSION})`,
  );

  dumpTable("users");
  dumpTable("hikes");
  dumpTable("observations");
}

/**
 * Prints one table.
 *
 * The table name is interpolated rather than bound, because SQLite cannot take a table
 * name as a `?` parameter -- placeholders stand in for values, not identifiers. It is
 * safe here only because every caller is a hardcoded string in this file and no user
 * input ever reaches it. That is the same reasoning as existsInColumn in userRepository,
 * and it is worth being able to explain rather than treating string interpolation in SQL
 * as always-fine.
 */
function dumpTable(tableName) {
  try {
    const rows = getDatabase().getAllSync(`SELECT * FROM ${tableName};`);
    console.log(
      `\n--- ${tableName} (${rows.length} row${rows.length === 1 ? "" : "s"}) ---`,
    );

    if (rows.length === 0) {
      console.log("(empty)");
      return;
    }

    // console.table is defined on Hermes but its grid never reaches the Metro terminal,
    // so every row is printed as indented JSON instead. This is what the report
    // screenshots show, and it works identically in a browser console too.
    console.log(JSON.stringify(rows, null, 2));
  } catch (error) {
    // A missing table is information, not a crash: it usually means the migration has
    // not run yet on this install.
    console.log(
      `\n--- ${tableName} --- could not be read: ${error.message ?? error}`,
    );
  }
}
