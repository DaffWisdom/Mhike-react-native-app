You are producing a code export for my COMP1786 M-Hike coursework report.
Do NOT refactor, fix, rename, or "improve" anything. Read only. The export must
be a faithful record of what is actually in the repo right now.

TASK
Scan the project(s) at the paths below and write a single Markdown file named
CODE_EXPORT_MHIKE.md at the root of the folder you are run from.

Paths:

- Hybrid (React Native): C:\Users\Admin\source\repos\M-Hike_React>

WHAT TO INCLUDE

1. A header section per project with a fact table:
   - Project name, module, package name / applicationId (Android) or app name +
     RN version (hybrid)
   - compileSdk / minSdk / targetSdk / Java version (Android)
   - Every third-party dependency with its exact version, read from
     build.gradle(.kts) and libs.versions.toml, or package.json for RN
   - Persistence mechanism actually used (Room / SQLite / AsyncStorage / etc.)
     and its version
   - Whether ViewBinding, ConstraintLayout, RecyclerView, Navigation, Fragments
     are USED, DECLARED-BUT-UNUSED, or ABSENT. Check actual usage in source, do
     not infer from the dependency list alone.
   - Min/target platforms, permissions declared in AndroidManifest.xml /
     app.json / Info.plist

2. A full folder-structure tree for each project, in a fenced code block, ASCII
   box-drawing characters, with a one-line comment per significant directory.
   Exclude build/, .gradle/, node_modules/, Pods/, .git/, .idea/.

3. A table of every file I wrote by hand: path | purpose in one line.
   Separately list generated/boilerplate files you are excluding, so it is clear
   nothing was hidden.

4. The full verbatim contents of every hand-written source file, each under a
   heading of the form:

   ### `relative/path/to/File.java` (java)

   in a fenced block with the correct language tag. Copy byte-for-byte including
   comments. Do not truncate, do not summarise, do not use "// ...".
   Include: all .java/.kt, all .xml under res/ that I authored (layouts,
   drawables, values, menus, navigation), AndroidManifest.xml, build.gradle(.kts),
   settings.gradle(.kts), libs.versions.toml; and for RN: all .js/.jsx/.ts/.tsx
   under src/, App.js, index.js, package.json, babel.config.js, metro.config.js,
   navigation and any native config files I edited.
   Exclude: R.java, BuildConfig, generated Room _Impl classes, launcher icon
   mipmaps, ic_launcher_\*.xml, backup_rules.xml, data_extraction_rules.xml,
   default ExampleUnitTest/ExampleInstrumentedTest, lock files, anything under
   build/ or node_modules/.

5. A "Feature mapping" table mapping the coursework features to the code that
   implements them. Cite exact file + method/component names. The features are:
   a) Enter hike details with required-field validation (name, location, date,
   parking yes/no, length, difficulty, description optional, plus my own
   extra fields)
   b) Store hikes in a local database
   c) View list of hikes / view details of one hike
   d) Edit and delete a hike, plus delete-all
   e) Add observations against a hike (time, comments, optional extras)
   f) Search hikes
   g) Hybrid app implementation
   h) Additional/creative features
   For each feature state: file(s), method(s), and one line on how it works.
   If something is NOT implemented, or is partially implemented, or is buggy,
   say so explicitly. Do not pad and do not claim anything you cannot point at
   in the source.

6. A "Known gaps and honest status notes" section at the end listing: TODOs left
   in the code, empty catch blocks, hardcoded strings, main-thread DB access,
   deprecated API usage, anything that would fail a code-quality review, and any
   file you could not read.

RULES

- Verbatim means verbatim. If a file is long, include all of it anyway.
- If a path does not exist, write "NOT PRESENT IN PROJECT" rather than inventing
  content.
- Report exact version numbers you read from files. Never guess a version.
- Use relative paths from the project root throughout.
- Output only the file. Do not modify any source file.
