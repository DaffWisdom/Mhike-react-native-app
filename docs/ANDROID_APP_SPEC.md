# M-Hike — Android app specification (handoff for the React Native port)

**Purpose of this document.** It describes exactly what the native Android app (Java + SQLite)
does today, so the React Native app can mirror it. Everything below is _implemented and
building_, not planned. Where a behaviour exists only because of an Android API quirk, that is
called out so the RN version can achieve the same _user-visible_ result its own way.

Source of truth: `D:\MHike_Android`, package `com.gre.m_hike_android`, minSdk 24 / targetSdk 36,
Java 11, Material 3 (DayNight), `SQLiteOpenHelper` + DAO classes (no Room).

**Coursework scope note.** React Native only _needs_ features (e) and (f) — the hike entry form
and hike persistence (add / list / view / edit / delete / delete-all). Observations and search
are Android-only requirements. They are documented here anyway so you can port them if you want
feature (g) marks, but they are marked **[Android-only, optional in RN]**.

---

## 1. Implementation status

| Feature | Description                                                | Android status                          |
| ------- | ---------------------------------------------------------- | --------------------------------------- |
| a       | Enter hike details + validation + confirmation screen      | ✅ Done                                 |
| b       | Store / list / view / edit / delete / delete-all in SQLite | ✅ Done                                 |
| c       | Observations per hike (CRUD, cascade delete)               | ✅ Built (cascade needs device re-test) |
| d       | Basic + advanced search                                    | ✅ Built                                |
| e       | React Native prototype of (a)                              | ⬜ Not started — **this port**          |
| f       | React Native SQLite persistence                            | ⬜ Not started — **this port**          |
| g       | Extra features                                             | ⬜ Not started                          |

---

## 2. Data model

Both apps share this schema. Keep the column names identical so the report can show one schema.

### Table `hikes`

| Column                    | SQLite type                       | Required | Notes                                                                    |
| ------------------------- | --------------------------------- | -------- | ------------------------------------------------------------------------ |
| `id`                      | INTEGER PRIMARY KEY AUTOINCREMENT | —        | assigned by the DB                                                       |
| `name`                    | TEXT NOT NULL                     | ✱        | free text                                                                |
| `location`                | TEXT NOT NULL                     | ✱        | free text                                                                |
| `date`                    | TEXT NOT NULL                     | ✱        | **ISO `yyyy-MM-dd`**, from a date picker, never typed                    |
| `parking_available`       | INTEGER NOT NULL                  | ✱        | `0` / `1`                                                                |
| `length`                  | REAL NOT NULL                     | ✱        | kilometres, must be **> 0**                                              |
| `difficulty`              | TEXT NOT NULL                     | ✱        | `Easy` / `Moderate` / `Hard` / `Severe`                                  |
| `description`             | TEXT                              |          | optional, multiline                                                      |
| `terrain_type`            | TEXT                              |          | **custom field 1** — `Trail` / `Road` / `Mountain` / `Coastal` / `Mixed` |
| `estimated_duration_mins` | INTEGER                           |          | **custom field 2** — total minutes, from a picker                        |
| `group_size`              | INTEGER NOT NULL DEFAULT 1        |          | third custom field, 1–50, picker                                         |

DDL as written on Android:

```sql
CREATE TABLE hikes (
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
```

### Table `observations` **[Android-only, optional in RN]**

| Column        | SQLite type                       | Required | Notes                                                               |
| ------------- | --------------------------------- | -------- | ------------------------------------------------------------------- |
| `id`          | INTEGER PRIMARY KEY AUTOINCREMENT | —        |                                                                     |
| `hike_id`     | INTEGER NOT NULL                  | ✱        | FK → `hikes(id)` **ON DELETE CASCADE**                              |
| `observation` | TEXT NOT NULL                     | ✱        | the observation text                                                |
| `observed_at` | TEXT NOT NULL                     | ✱        | **ISO `yyyy-MM-dd HH:mm`**, defaults to _now_                       |
| `category`    | TEXT                              |          | `Wildlife` / `Vegetation` / `Weather` / `Trail condition` / `Other` |
| `comments`    | TEXT                              |          | optional                                                            |

```sql
CREATE TABLE observations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  hike_id INTEGER NOT NULL,
  observation TEXT NOT NULL,
  observed_at TEXT NOT NULL,
  category TEXT,
  comments TEXT,
  FOREIGN KEY(hike_id) REFERENCES hikes(id) ON DELETE CASCADE
);
```

### Database facts that must carry across

- DB file name `mhike.db`, schema **version 2** (v1 = hikes, v2 added observations).
- **Foreign keys must be switched on explicitly.** Android does it in
  `DatabaseHelper.onConfigure()` via `setForeignKeyConstraintsEnabled(true)`. In `expo-sqlite`
  you must run `PRAGMA foreign_keys = ON;` on every opened connection, otherwise the cascade
  silently does nothing.
- **Dates are stored ISO precisely because ISO strings sort and compare correctly as text.**
  The date-range search relies on this (`date >= ? AND date <= ?`). Do not store `dd/MM/yyyy`.
- Duration is stored as a single integer of **total minutes**, not hours+minutes.

---

## 3. Screen map

```
HikeListActivity (launcher, "Hikes" tab)
├── FAB + ──────────► AddHikeActivity ──► ConfirmHikeActivity ──► saves, back to list
├── tap row ────────► HikeDetailActivity
│                     ├── toolbar Edit ──► AddHikeActivity (pre-filled) ──► Confirm ──► update
│                     ├── toolbar Delete ► confirm dialog ──► delete, back to list
│                     └── "Add observation" ► AddObservationActivity   [Android-only]
│                         └── tap obs row  ► AddObservationActivity (pre-filled)
└── toolbar overflow ► "Delete all hikes" ► confirm dialog ──► wipe

SearchActivity ("Search" tab)  [Android-only]
└── tap result ─────► HikeDetailActivity

AboutActivity ("About" tab) — static text
```

Bottom navigation with three tabs: **Hikes | Search | About**. On Android this is a
multi-Activity setup sharing a `BaseActivity` that owns the nav wiring; tab switches use
`REORDER_TO_FRONT | SINGLE_TOP` with no transition animation so the back stack stays shallow.
In RN this is simply a bottom tab navigator with a stack inside the Hikes tab.

---

## 4. Feature (a) — Hike entry form ← **port this first**

Screen: `AddHikeActivity`. Layout is a `ConstraintLayout` inside a `ScrollView` with the toolbar
pinned above it, so the form scrolls under a fixed header and the keyboard resizes the content
(`windowSoftInputMode="adjustResize"`).

### Fields, in on-screen order

| #   | Field              | Control on Android                                                           | RN equivalent                                   |
| --- | ------------------ | ---------------------------------------------------------------------------- | ----------------------------------------------- |
| 1   | Name               | `TextInputLayout` (outlined)                                                 | `TextInput`, label above                        |
| 2   | Location           | `TextInputLayout`, `textCapWords`                                            | `TextInput`                                     |
| 3   | Date               | **read-only** field → `DatePickerDialog`                                     | `@react-native-community/datetimepicker`        |
| 4   | Parking available? | `RadioGroup` Yes / No, **no default selection**                              | segmented / radio pair, nothing preselected     |
| 5   | Length (km)        | numeric field, `numberDecimal`                                               | `TextInput` `keyboardType="decimal-pad"`        |
| 6   | Difficulty         | `Spinner`, **defaults to "Moderate"** (index 1)                              | `@react-native-picker/picker`, default Moderate |
| 7   | Terrain type       | `Spinner`                                                                    | Picker                                          |
| 8   | Estimated duration | read-only field → dialog with two `NumberPicker`s (hours 0–23, minutes 0–59) | modal with two pickers, or two Pickers inline   |
| 9   | Group size         | inline `NumberPicker`, 1–50, **defaults to 1**, no wrap                      | numeric stepper or Picker, default 1            |
| 10  | Description        | multiline `TextInputLayout`, **optional**                                    | multiline `TextInput`                           |

Primary button: **"Review"** (not "Save") — it validates and moves to the confirmation screen.

### Design rules behind the field choices

These are graded, so keep them:

- **Minimise typing.** Anything with a constrained value set is a picker, spinner, radio group
  or date picker. Only name, location, length and description are typed.
- **Sensible defaults.** Difficulty = Moderate, group size = 1. Parking is deliberately _not_
  defaulted, because "Yes" and "No" are equally likely and a default would get submitted blind.
- Date and duration fields are non-focusable/non-typeable; tapping the field _or_ its trailing
  icon opens the picker.
- Pickers are seeded with the current value if one exists, else today / zero.

### Validation — `validateForm()`

Runs on "Review". Returns a boolean; **all** failing fields are flagged at once (not one at a
time), and the screen does not advance if anything fails.

| Field    | Rule                       | Message                         |
| -------- | -------------------------- | ------------------------------- |
| Name     | non-blank after trim       | "This field is required"        |
| Location | non-blank after trim       | "This field is required"        |
| Date     | a date has been picked     | "This field is required"        |
| Parking  | one radio selected         | "Please choose Yes or No"       |
| Length   | non-blank                  | "This field is required"        |
| Length   | parses as a number **> 0** | "Enter a length greater than 0" |

Rules that matter for the port:

- Errors are **inline on the field**, never a Toast / alert. `TextInputLayout.setError()` on
  Android; in RN, an error `Text` under the input plus a red border.
- Parking has no `setError()` API, so Android turns the "Parking available?" label red and
  swaps its text to the error message. Reproduce the _effect_, not the hack.
- Errors clear as soon as the field becomes valid (and the date error clears the moment a date
  is picked).
- Difficulty, terrain, duration, group size and description can never be invalid — spinners
  always hold a selection and description is optional. Do not add validation for them.

### Rotation / state preservation

Android views with ids restore themselves; the picker-backed values do not, so
`onSaveInstanceState` persists: selected ISO date, duration in minutes, group size, and the id
of the hike being edited (so a rotation mid-edit still _updates_ rather than inserting a copy).

RN does not lose state on rotation the same way, but keep the equivalent guarantee: **the id
being edited must survive any remount**, or editing will duplicate rows.

### Edit mode

The same screen serves add and edit. It receives a full hike object; if present, it pre-fills
every field, stores its `id`, and the toolbar title becomes **"Edit Hike"** instead of
**"New Hike"**. Spinner values are matched by their string value, not index.

---

## 5. Feature (a) — Confirmation screen ← **required, marked explicitly**

Screen: `ConfirmHikeActivity`. Title **"Review Hike"**, prompt _"Please check the details before
saving."_

- Shows **every** entered value as read-only label/value rows: name, location, date (formatted
  `EEE, dd MMM yyyy`), parking (Yes/No), length + " km", difficulty, terrain, duration
  (`2h 05m`), group size, description (or an em dash `—` when blank).
- Two buttons:
  - **"Go back and edit"** — returns to the form **with every value still there**. On Android
    this is just `finish()`, because the form Activity is still alive underneath. In RN, use
    `navigation.goBack()` onto a form screen that still holds its state — do **not** re-navigate
    to a fresh form and try to pass the values back.
  - **"Confirm & Save"** — writes to SQLite: `insert` when the id is unset, `update` when
    editing. Then shows a "Hike saved" toast and returns to the list, clearing the form and this
    screen off the stack.
- Nothing is written to the database until "Confirm & Save" is pressed. That is the whole point
  of the screen.

---

## 6. Feature (b) — Hike list, detail, delete, reset

### Hike list (`HikeListActivity`) — launcher screen

- `RecyclerView` of Material cards → RN `FlatList`.
- Each row shows: **name** (bold, large, ellipsised), **difficulty** (right-aligned, primary
  colour, small), **location** (muted), **date** formatted `EEE, dd MMM yyyy` (muted).
- Sorted **`id DESC` — newest first**.
- **Empty state** replaces the list entirely: _"No hikes yet.\nTap + to add one."_ The
  RecyclerView is hidden (`GONE`) and the message shown, never a blank screen.
- FAB bottom-right opens the add form.
- Toolbar overflow menu → **"Delete all hikes"**.
- The list **reloads from the database in `onResume`**, so it is always fresh after an add,
  edit or delete. RN equivalent: reload on `useFocusEffect`.

### Hike detail (`HikeDetailActivity`)

- Opened with **only the hike's `id`**, then re-reads the row from the DB in `onResume`. If the
  row is gone (deleted elsewhere) the screen closes itself instead of showing stale data.
- Displays all fields in the same label/value style as the confirmation screen.
- Toolbar actions: **Edit** (opens the pre-filled form) and **Delete**.
- Below the fields: the **Observations** section (see §7).

### Delete single

Confirmation dialog first — title _"Delete this hike?"_, message
_"\"{name}\" and any of its observations will be permanently deleted. This cannot be undone."_,
buttons **Delete** / **Cancel**. On confirm: delete, toast "Hike deleted", close back to the list.

### Delete all / reset

- If the list is already empty → toast _"There are no hikes to delete"_ and do nothing.
- Otherwise a dialog: title _"Delete ALL hikes?"_, message _"This permanently deletes every hike
  and all their observations. This cannot be undone."_, buttons **Delete** / **Cancel**.
- On confirm: `DELETE FROM hikes` (returns the row count), reload, toast "All hikes deleted".

### Persistence requirement for RN (feature f)

Data must **survive an app restart** — that is the graded point of feature (f). Verify it
explicitly on the emulator and note it in the report.

---

## 7. Feature (c) — Observations **[Android-only, optional in RN]**

- Entry point: an **"Add observation"** button on the hike detail screen.
- Nested list of observation cards inside the detail screen, sorted **`observed_at DESC`**.
- Row shows the observation text, then a meta line `Category · Sat, 12 Jul 2025 14:30`
  (category omitted if unset), plus a trash icon on the right.
- **Tap row = view/edit** (opens the same form, pre-filled). **Trash icon = delete**, with a
  confirmation dialog first.
- Empty state: _"No observations yet. Tap \"Add observation\" to record one."_

### Observation form (`AddObservationActivity`)

| Field       | Control                                                                      | Required               |
| ----------- | ---------------------------------------------------------------------------- | ---------------------- |
| Observation | multiline text                                                               | ✱                      |
| Time        | read-only → **DatePicker, then TimePicker chained**; pre-filled with **now** | ✱ (always has a value) |
| Category    | Spinner                                                                      |                        |
| Comments    | multiline text                                                               |                        |

- The default-to-now behaviour is explicitly required by the coursework remarks — the user can
  save immediately without touching the time field.
- Only the observation text can fail validation ("This field is required"), because the time
  always holds a value.
- The time picker respects the device's 12/24-hour setting.
- Saving inserts or updates, toasts "Observation saved", and returns to the detail screen, which
  reloads its observations in `onResume`.

### Cascade delete

Deleting a hike removes its observations automatically via the `ON DELETE CASCADE` foreign key —
there is deliberately **no** "delete observations for hike" method in the DAO. This only works
with foreign keys enabled (see §2).

---

## 8. Feature (d) — Search **[Android-only, optional in RN]**

One screen (`SearchActivity`) carrying both basic and advanced search, feeding one query path.

### Layout

- Always-visible **name** field at the top (with a clear-text icon).
- A tappable **"Advanced filters"** row with a chevron; while collapsed it shows a badge
  _"N active"_ counting the active advanced filters.
- Collapsible advanced panel: **location**, **min length / max length** side by side,
  **date from / date to** side by side (both read-only, date-picker backed), and a
  **"Clear filters"** text button.
- A live result count line: _"3 hike(s) found"_, or _"Showing all N hike(s)"_ when no criteria
  are set.
- Results reuse the **same row layout and adapter as the hike list**, so the two lists look
  identical. Tapping a result opens the hike detail screen.
- The header is height-capped at 55% of the screen and scrolls internally, so expanding the
  advanced panel never pushes the results off-screen.

### Behaviour

- **Live search on every keystroke** — one shared `TextWatcher` across all four typed fields, no
  Search button. Cheap against a local SQLite table, and it makes partial matching visible
  (typing `ben` surfaces "Ben Nevis").
- Every criterion is independently optional; blank/unset means "don't filter on this". With
  nothing set, every hike is returned.
- Length and date are **ranges**, each bound optional on its own.
- **Reversed ranges** (min > max, from > to) show an inline error on the first field
  ("Min cannot be greater than max" / "\"From\" must be on or before \"To\"") and the search
  still runs, returning 0 results — so the error explains the empty list rather than replacing it.
- Partial numeric input mid-typing (e.g. just `.`) is treated as "no bound" rather than an
  error, so the screen doesn't flicker errors while typing.
- Two distinct empty states: if nothing is typed **and** nothing is found, the DB itself is
  empty → show _"No hikes yet. Tap + to add one."_; otherwise → _"No hikes match your search.\nTry
  removing a filter."_
- Re-runs the search in `onResume`, since a hike may have been edited or deleted from the detail
  screen.

### The SQL (this is the security evidence — reproduce the approach exactly)

Clauses and arguments are built as two parallel lists and passed to the driver separately.
**No user value is ever concatenated into SQL text.**

| Criterion  | Clause                       | Argument    |
| ---------- | ---------------------------- | ----------- |
| name       | `name LIKE ? ESCAPE '\'`     | `%escaped%` |
| location   | `location LIKE ? ESCAPE '\'` | `%escaped%` |
| min length | `length >= CAST(? AS REAL)`  | value       |
| max length | `length <= CAST(? AS REAL)`  | value       |
| date from  | `date >= ?`                  | ISO date    |
| date to    | `date <= ?`                  | ISO date    |

Joined with `AND`; an empty clause list means no WHERE at all. Order by `id DESC`.

Three non-obvious details, each worth a sentence in the report:

1. **`CAST(? AS REAL)`** — bound arguments arrive as text, so without the cast SQLite would
   compare strings and `"10"` would sort before `"9"`.
2. **Wildcard escaping** — the user's own `%` and `_` are escaped (backslash first, so it can't
   neutralise the escapes added after it), paired with `ESCAPE '\'`. Otherwise typing `%` would
   match every row instead of finding a literal percent sign.
3. **ISO date comparison** — `date >= ?` works as plain text comparison only because the format
   is fixed-width, largest-unit-first. This is why the storage format is ISO.

`LIKE` is already case-insensitive for ASCII in SQLite, so no `UPPER()` wrapper is needed.

---

## 9. Formatting rules (shared helper `HikeFormatter`)

Put these in one module in RN too, so the form, confirmation, list and detail screens format
identically.

| Value                | Stored as           | Displayed as                          | Example                  |
| -------------------- | ------------------- | ------------------------------------- | ------------------------ |
| Hike date            | `yyyy-MM-dd`        | `EEE, dd MMM yyyy`                    | `Sat, 12 Jul 2025`       |
| Search date fields   | `yyyy-MM-dd`        | `dd MMM yyyy` (compact — two per row) | `12 Jul 2025`            |
| Observation time     | `yyyy-MM-dd HH:mm`  | `EEE, dd MMM yyyy HH:mm`              | `Sat, 12 Jul 2025 14:30` |
| Duration             | total minutes (int) | `%dh %02dm`                           | `2h 05m`                 |
| Length               | REAL                | value + `" km"`                       | `12.5 km`                |
| Parking              | 0/1                 | `Yes` / `No`                          |                          |
| Blank optional value | `NULL`/`""`         | em dash `—`                           |                          |

Both formatters fall back to the raw string if parsing fails, so bad data displays rather than
crashing.

---

## 10. Visual language

| Token            | Value     |
| ---------------- | --------- |
| Primary (green)  | `#2E7D32` |
| Primary dark     | `#1B5E20` |
| Primary light    | `#60AD5E` |
| Accent (amber)   | `#F9A825` |
| Surface          | `#FFFBFE` |
| On-surface       | `#1C1B1F` |
| On-surface muted | `#5F6368` |
| Error            | `#B3261E` |

Spacing scale (dp): `4 / 8 / 16 / 24 / 32`. Text sizes (sp): title `20`, body `16`, caption `14`.
Cards: 12dp radius / 2dp elevation for hike rows, 10dp / 1dp for observation rows.
Toolbar is primary green with white title text. Theme is Material 3 DayNight (a `values-night`
theme exists, so dark mode already follows the system).

---

## 11. Rules the RN port must not break

These come straight from the coursework mark scheme and the project's `CLAUDE.md`:

1. **Persistence is SQLite** — `expo-sqlite`. No AsyncStorage, no Firebase, no cloud DB.
2. **Parameterised queries only.** Same rule as Android: `?` placeholders, arguments passed
   separately, never template-literal interpolation of user input.
3. **Inline per-field validation.** A blank required field shows an error _on the field_. A
   partially-valid form must not submit. Never a toast/alert for validation.
4. **The confirmation screen is mandatory**, with a working "go back and edit" that preserves
   the entered values.
5. **Minimise typing** — pickers and date pickers wherever the value is constrained.
6. **Defaults**: difficulty = Moderate, group size = 1, observation time = now.
7. **Confirmation dialogs** on delete-one and delete-all.
8. **Empty states everywhere** — empty list, no search results. Never a blank screen, never a
   crash.
9. **No crashes** on: empty list, empty results, rotation, back-navigation from every screen.
10. **Minimal third-party libraries.** `expo-sqlite`,
    `@react-native-community/datetimepicker`, `@react-native-picker/picker` and the navigator
    are the expected set; anything else needs justifying in the live demo.
11. **Code style**: functional components with hooks only, one component per file, `PascalCase`
    filenames, `/screens` `/components` `/db`, all styles via `StyleSheet.create` (no inline
    style objects in JSX), form logic extracted out of the JSX.
12. **Every borrowed snippet gets a source comment** — plagiarism protection is explicit in the
    spec.

---

## 12. Suggested RN file layout

```
/M-Hike-ReactNative/
  App.js                       navigator setup
  /db
    database.js                open DB, PRAGMA foreign_keys = ON, run schema
    hikeRepository.js          insert / getAll / getById / update / remove / removeAll  (+ search)
    observationRepository.js   [optional]
  /model
    hike.js                    field defaults, empty-hike factory
    validation.js              validateHike() → { fieldName: message } map
  /screens
    HikeListScreen.js
    AddHikeScreen.js
    ConfirmHikeScreen.js
    HikeDetailScreen.js
  /components
    HikeRow.js                 the list card
    LabelledValue.js           label/value row for detail + confirm
    FormField.js               TextInput + label + inline error
    EmptyState.js
  /util
    format.js                  the §9 formatters
```

Suggested build order, mirroring how the Android app was built: form + validation → confirmation
screen → SQLite module → list + empty state → detail → edit → delete + delete-all → verify
persistence across a restart.

---

## 13. Android file reference

For the report's code-listing section and for checking behaviour while porting.

| Path (under `app/src/main/java/com/gre/m_hike_android/`) | Role                                                                 |
| -------------------------------------------------------- | -------------------------------------------------------------------- |
| `model/Hike.java`                                        | Hike data class, Parcelable                                          |
| `model/Observation.java`                                 | Observation data class, Parcelable                                   |
| `model/HikeSearchCriteria.java`                          | Six nullable search criteria + `advancedFilterCount()`               |
| `db/DatabaseHelper.java`                                 | Schema, DDL constants, FK pragma, singleton, migrations              |
| `db/HikeDao.java`                                        | insert / update / delete / deleteAll / getAll / getById / **search** |
| `db/ObservationDao.java`                                 | insert / update / delete / getByHikeId / getById                     |
| `ui/BaseActivity.java`                                   | Shared bottom-nav wiring                                             |
| `ui/HikeListActivity.java`                               | Launcher, list, empty state, FAB, delete-all                         |
| `ui/AddHikeActivity.java`                                | Feature (a) form, validation, pickers, edit mode, rotation           |
| `ui/ConfirmHikeActivity.java`                            | Review screen + the actual insert/update                             |
| `ui/HikeDetailActivity.java`                             | Full detail, edit/delete actions, observations host                  |
| `ui/AddObservationActivity.java`                         | Observation add/edit form                                            |
| `ui/SearchActivity.java`                                 | Feature (d) basic + advanced search                                  |
| `ui/AboutActivity.java`                                  | Static about text                                                    |
| `adapter/HikeAdapter.java`                               | Hike rows (shared by list and search results)                        |
| `adapter/ObservationAdapter.java`                        | Observation rows, click + delete callbacks                           |
| `util/HikeFormatter.java`                                | Date / datetime / duration formatting                                |

Layouts live in `app/src/main/res/layout/`; all user-facing text is in
`res/values/strings.xml` (including the `difficulty_levels`, `terrain_types` and
`observation_categories` string arrays — copy the option lists from there verbatim).
