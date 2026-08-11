# CLAUDE.md — M-Hike (COMP1786 CW1)

One file for both apps. Read this before doing anything in this repo.

---

## 1. What this project is

University of Greenwich, COMP1786. Coursework 1 = 80% of the module. Individual work.
Marked by a live demo where the student must explain any line of code here.

**M-Hike** lets hikers record planned hikes, add observations during a hike, and search
saved hikes. Two separate apps are required:

| App                        | Folder                | Language          | Features   | Marks |
| -------------------------- | --------------------- | ----------------- | ---------- | ----- |
| Native Android             | `M-Hike-Android/`     | Java              | a, b, c, d | 50%   |
| Cross-platform             | `M-Hike-ReactNative/` | JavaScript (Expo) | e, f       | 20%   |
| Extra features             | either app            | —                 | g          | 10%   |
| Report + video + live demo | `docs/`               | —                 | —          | 20%   |

The two apps **do not talk to each other**. Separate databases, separate code. The React
Native app is a smaller prototype: it only repeats features a and b.

> The official spec PDF says Xamarin/MAUI. The lecturer's remarks say **React Native**.
> Follow the remarks. Do not switch frameworks.

---

## 2. Current status

- Features a–d are **built** in `M-Hike-Android/`.
- `docs/spec-parity.md` records what that code actually does. **If it exists, it wins.**
  Where this file and `spec-parity.md` disagree, follow `spec-parity.md`.
- React Native work has not started.

---

## 3. Rules that apply to both apps

**Never do these:**

- Never build SQL by joining strings with user input. Use `?` placeholders always.
- Never add a library without asking first, and explaining what it does.
- Never copy code from the internet without a comment saying where it came from.

**Always do these:**

- Every required field that is empty shows an error **on that field**, not in a popup.
- The form cannot be submitted while any required field is invalid.
- Use pickers, dropdowns and date pickers instead of text boxes wherever the value is
  limited to a set of choices.
- Every list has an empty state ("No hikes yet") instead of a blank screen.
- Every delete asks for confirmation first.
- Comment the parts that are not obvious. Assume the lecturer asks "why did you do it
  this way?" about every method.

---

## 4. Rules for the Android app only

- Java. Not Kotlin.
- `SQLiteOpenHelper` plus DAO classes. **Not Room.** This matches the taught material.
- Turn foreign keys on in `onConfigure()`.
- `ConstraintLayout` for screens, `RecyclerView` with a ViewHolder for every list.
- All text in `strings.xml`, colours in `colors.xml`, sizes in `dimens.xml`.
  No hardcoded text inside layout files.
- Package `com.gre.mhike`, with sub-packages `db`, `model`, `ui`, `adapter`, `util`.
- Java naming: `camelCase` for methods and variables, `PascalCase` for classes,
  `UPPER_SNAKE_CASE` for constants. 4-space indent. One class per file.

---

## 5. Rules for the React Native app only

- Expo. `expo-sqlite` for the database.
- Function components with hooks. No class components.
- Folders: `screens/`, `components/`, `db/`.
- One component per file, `PascalCase` filenames.
- All styles through `StyleSheet.create`. No style objects written inline in JSX.
- Run `PRAGMA foreign_keys = ON` when the database opens.
- The database schema must match the Android one exactly — same table names, same column
  names, same date formats. Copy them from `docs/spec-parity.md`.

---

## 6. ## 6. The data model

See `docs/ANDROID_APP_SPEC.md` §2. That file describes the shipped Android
schema and is the single source of truth. Do not restate the schema here.

---

## 7. What each feature must do

| Feature | App          | Requirement                                                                                           |
| ------- | ------------ | ----------------------------------------------------------------------------------------------------- |
| a       | Android      | Hike form with all fields above, validation, then a confirmation screen the user can go back and edit |
| b       | Android      | Save to SQLite. List all hikes, open one, edit it, delete one, delete all                             |
| c       | Android      | Add multiple observations to a hike. View, edit, delete each one                                      |
| d       | Android      | Search by partial name. Advanced search on name, location, length and date together                   |
| e       | React Native | Same hike form as feature a, including validation and confirmation screen                             |
| f       | React Native | Same storage as feature b, using expo-sqlite                                                          |
| g       | either       | Extra features chosen by the student, added on top of a–f                                             |

---

## 8. How to work with me

1. **One feature at a time**, following `TASKS.md`. Do not build several at once.
2. **Explain before writing.** For each new file, two or three sentences on what it does
   and why, then the code.
3. **Ask when the spec is unclear.** Navigation style, screen layout, wording of messages —
   these are my decisions. You implement them.
4. **After each feature**, update `TASKS.md` and tell me which screenshots to take for the
   report and what to show in the video.
5. **Do not write the report prose.** Sections 3 and 4 are my reflection and evaluation and
   must be my own thinking. You may suggest a structure and check my grammar. Nothing more.
