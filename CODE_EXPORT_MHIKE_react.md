# M-Hike (React Native) — Code Export

## 1. Header / fact table

| Fact | Value |
| --- | --- |
| Project name | M-Hike (React Native prototype) |
| Module | University of Greenwich, COMP1786, Coursework 1 |
| App name (app.json) | `M-Hike`, slug `m-hike`, version `1.0.0` |
| Framework | Expo, managed workflow (no `android/`/`ios/`, no `babel.config.js`/`metro.config.js` present) |
| React | `19.1.0` |
| React Native | `0.81.5` |
| Expo SDK | `~54.0.0` |

### Dependencies (exact, from `package.json`)

| Package | Version |
| --- | --- |
| `@expo/vector-icons` | `^15.0.3` |
| `@react-native-async-storage/async-storage` | `2.2.0` |
| `@react-native-community/datetimepicker` | `8.4.4` |
| `@react-native-picker/picker` | `2.11.1` |
| `@react-navigation/bottom-tabs` | `^7.18.14` |
| `@react-navigation/native` | `^7.3.14` |
| `@react-navigation/native-stack` | `^7.18.6` |
| `expo` | `~54.0.0` |
| `expo-crypto` | `~15.0.9` |
| `expo-font` | `~14.0.12` |
| `expo-location` | `~19.0.8` |
| `expo-sqlite` | `~16.0.10` |
| `expo-status-bar` | `~3.0.9` |
| `react` | `19.1.0` |
| `react-native` | `0.81.5` |
| `react-native-safe-area-context` | `~5.6.0` |
| `react-native-screens` | `~4.16.0` |

There is no `libs.versions.toml` or `build.gradle` in this repo — the Android app is out of scope / not present at this path. `expo-crypto` is listed in `package.json` but no source file in `db/`, `util/`, `screens/`, or `components/` imports it (passwords are stored as plaintext by design — see `db/userRepository.js`); it is an unused dependency in the code actually present.

### Persistence

- Mechanism actually used: **`expo-sqlite`**, version `~16.0.10` (per `package.json`), confirmed by `import * as SQLite from 'expo-sqlite';` and `SQLite.openDatabaseSync(...)` in `db/database.js`.
- `PRAGMA foreign_keys = ON;` is run once per opened connection, in `configure(db)` inside `db/database.js`.
- Database file: `mhike.db`. Schema version tracked via SQLite's own `PRAGMA user_version`, currently `4` (`SCHEMA_VERSION` in `db/database.js`).

### Navigation / Android-concept flags

| Item | Status |
| --- | --- |
| Navigation (React Navigation) | **USED** — `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs` are all imported and wired up in `App.js` (`NavigationContainer`, `createBottomTabNavigator`, `createNativeStackNavigator`, four tabs: Hikes, Search, ProfileTab, About, plus an `AuthStack` for logged-out users) |
| Fragments | NOT APPLICABLE (RN project, Android concept) |
| ViewBinding | NOT APPLICABLE (RN project, Android concept) |
| ConstraintLayout | NOT APPLICABLE (RN project, Android concept) |
| RecyclerView | NOT APPLICABLE (RN project, Android concept) — lists are `FlatList`/mapped `ScrollView` content |

### Platforms / permissions (from `app.json`)

- `orientation`: `portrait`
- `userInterfaceStyle`: `light`
- `ios.supportsTablet`: `true`
- `android.adaptiveIcon`: foreground/background/monochrome images set, `backgroundColor: "#2E7D32"`
- `android.softwareKeyboardLayoutMode`: `resize`
- `web.favicon`: `./assets/favicon.png`
- Plugins declared: `expo-sqlite`, `@react-native-community/datetimepicker`, `expo-font`
- No `expo-location` plugin entry and no explicit `permissions` array in `app.json`, despite `expo-location` being a dependency and used in `screens/AddHikeScreen.js` (`Location.requestForegroundPermissionsAsync()`, GPS autofill for the Location field). This means the location permission strings/config rely entirely on Expo's default plugin behaviour rather than an explicit `app.json` permissions block — flagged again in the gaps section.
- No `minSdkVersion`/`targetSdkVersion` keys present (managed workflow; Expo controls these at build time) — NOT PRESENT IN PROJECT as explicit config.

---

## 2. Folder structure

```
M-Hike_React/
├── App.js                      # navigation root: tab/stack setup, auth gate, theme/db bootstrap
├── app.json                    # Expo config: icons, plugins, orientation, android/ios/web blocks
├── index.js                    # Expo entry point, registers App as the root component
├── package.json                # dependencies and npm scripts (start/android/ios/web/db:pull)
├── package-lock.json           # lock file (excluded from verbatim dump)
├── refactor_theme.js           # one-off Node script used to migrate screens onto ThemeContext
├── CLAUDE.md                   # project instructions for the AI assistant (not app source)
├── TASKS.md                    # feature task tracker (not app source)
├── change_request.md           # change-request notes (not app source)
├── code_export_pr.md           # export/PR notes (not app source)
├── .gitignore                  # not app source
├── components/                 # 23 reusable, hand-written UI components (PascalCase, one per file)
│   ├── ActionBar.js            # fixed button bar pinned below a scrolling form
│   ├── AppButton.js            # five-variant button (filled/outlined/tonal/text/danger)
│   ├── Card.js                 # flat/tonal card container, default/container/accent variants
│   ├── Checkbox.js             # labelled tick box ("Remember me")
│   ├── Chip.js                 # read-only label chip (difficulty, flags, filter counts)
│   ├── DatePickerModal.js      # hand-built calendar dialog (avoids native picker mis-position)
│   ├── DetailRow.js            # icon + label + value row for detail/confirm cards
│   ├── Dialog.js               # shared centred-modal shell for the picker dialogs
│   ├── Divider.js              # hairline rule between card rows
│   ├── DurationPickerModal.js  # hours/minutes wheel dialog, returns total minutes
│   ├── EmptyState.js           # "No hikes yet"-style empty list placeholder
│   ├── FieldLabel.js           # small-caps field label, required/error states
│   ├── FormField.js            # labelled text input with inline error, icons, secure entry
│   ├── HikeHero.js             # brand-coloured hero block (name/location/difficulty)
│   ├── HikeRow.js              # one hike card in a list (list + search share this)
│   ├── ObservationRow.js       # one observation card with edit/delete touch targets
│   ├── OverflowMenu.js         # three-dot header menu ("Delete all hikes")
│   ├── ParkingChoice.js        # Yes/No segmented choice, no default selection
│   ├── PickerField.js          # labelled dropdown wrapper around @react-native-picker/picker
│   ├── ReadOnlyField.js        # tap-to-open field for date/time/duration pickers
│   ├── SectionHeader.js        # small-caps section header inside forms
│   ├── StatTile.js             # one tile in the 2x2 "at a glance" stat grid
│   └── TimePickerModal.js      # hour/minute wheel dialog for observation timestamps
├── screens/                    # 13 hand-written screen components (PascalCase, one per file)
│   ├── AboutScreen.js          # static app info, feature list, schema/version display
│   ├── AddHikeScreen.js        # feature a/e: hike entry form (add + edit), GPS autofill
│   ├── AddObservationScreen.js # feature c: observation add/edit form
│   ├── ChangePasswordScreen.js # change password, requires current password
│   ├── ConfirmHikeScreen.js    # feature a/e: read-only review step before hike is saved
│   ├── EditProfileScreen.js    # edit signed-in user's profile row
│   ├── HikeDetailScreen.js     # feature b/f/c: hike detail + its observations list
│   ├── HikeListScreen.js       # feature b/f: hike list, FAB, delete-all
│   ├── LoginScreen.js          # sign-in screen (extra feature: accounts)
│   ├── ProfileScreen.js        # read-only profile view + logout
│   ├── RegisterScreen.js       # account creation form
│   ├── SearchScreen.js         # feature d: basic + advanced search
│   └── SettingsScreen.js       # theme preference picker
├── db/                         # 5 hand-written files: SQLite access layer
│   ├── database.js             # opens mhike.db, PRAGMA foreign_keys, schema create/migrate
│   ├── debugDump.js            # dev-only console dump of all tables (not imported anywhere)
│   ├── hikeRepository.js       # all `hikes` table CRUD + search, ownership-scoped
│   ├── observationRepository.js# all `observations` table CRUD, ownership inherited from hike
│   └── userRepository.js       # all `users` table CRUD, login/register/password-change
├── model/                      # 3 hand-written files: shape/defaults/validation
│   ├── hike.js                 # hike form shape, option lists, form<->db converters
│   ├── observation.js          # observation form shape, categories, form<->db converters
│   └── validation.js           # field validators for hike/observation/account forms
├── util/                       # 9 hand-written files: cross-cutting helpers
│   ├── AuthContext.js          # React context: session state, login/register/logout
│   ├── difficultyStyle.js      # difficulty -> colour pair lookup
│   ├── format.js                # date/duration/length display formatting
│   ├── LegacyHikes.js          # one-shot claim of pre-account ownerless hikes
│   ├── ProfileStore.js         # AsyncStorage-backed device settings (theme preference)
│   ├── SessionManager.js       # AsyncStorage-backed "who is logged in" session
│   ├── theme.js                # design tokens: colours, spacing, type scale, radii, sizes
│   ├── ThemeContext.js         # React context: light/dark scheme resolution + setter
│   └── toast.js                # cross-platform brief confirmation message helper
├── scripts/                    # 1 hand-written PowerShell helper
│   └── pull-db.ps1             # pulls mhike.db off a device/emulator for inspection
├── docs/
│   └── ANDROID_APP_SPEC.md     # documentation only; Android schema source of truth (not RN source)
├── assets/                     # EXCLUDED — binary PNG icons, see manifest table below
├── node_modules/                # EXCLUDED — installed dependencies
├── .expo/                       # EXCLUDED — Expo tooling cache/state
└── dist/                        # EXCLUDED — generated bundle output
```

No `android/`, `ios/`, `babel.config.js`, or `metro.config.js` exist in this project (managed Expo workflow, single hybrid codebase). No `.git` directory is present, so no git-based provenance claims are made.

---

## 3. File manifest

### 3a. Hand-written files (path | purpose)

| Path | Purpose |
| --- | --- |
| `App.js` | Builds the navigation tree (auth stack vs. main tabs), opens the database on mount, wires theme/status-bar. |
| `app.json` | Expo config: app identity, icons, Android/iOS/web blocks, Expo plugins list. |
| `index.js` | Registers `App` as the RN root component via `registerRootComponent`. |
| `package.json` | Declares dependencies, npm scripts (`start`, `android`, `ios`, `web`, `db:pull`). |
| `refactor_theme.js` | One-off Node script (not part of the running app) that mechanically rewrote screens/components to pull colours from `ThemeContext` instead of a static import, via regex text replacement. |
| `components/ActionBar.js` | Fixed, surface-toned bar pinned below a scrolling form for commit buttons. |
| `components/AppButton.js` | Single button component with `filled`/`outlined`/`tonal`/`text`/`danger` variants. |
| `components/Card.js` | Flat/tonal card container (`default`/`container`/`accent`), optionally pressable. |
| `components/Checkbox.js` | Labelled tick box with full-row touch target and checkbox accessibility role. |
| `components/Chip.js` | Non-interactive label chip with optional icon and custom container colours. |
| `components/DatePickerModal.js` | Hand-drawn calendar picker in a centred `Dialog`, month/year paging. |
| `components/DetailRow.js` | Icon + label + value row used in detail/confirmation/profile cards. |
| `components/Dialog.js` | Shared `Modal` shell (translucent status/nav bars) that every picker dialog builds on. |
| `components/Divider.js` | Hairline rule between rows inside a card. |
| `components/DurationPickerModal.js` | Hours/minutes wheel dialog returning a single total-minutes integer. |
| `components/EmptyState.js` | Icon + title + message + optional action, used by every empty list. |
| `components/FieldLabel.js` | Small-caps field label with required asterisk and error colouring. |
| `components/FormField.js` | Outlined text input with inline error, leading icon, suffix, clear button, secure-entry toggle. |
| `components/HikeHero.js` | Brand-coloured hero card (name/location/difficulty chip), shared by confirm & detail screens. |
| `components/HikeRow.js` | One hike list-row card (difficulty strip, name, location, date, length). |
| `components/ObservationRow.js` | One observation card with separate tap-to-edit and tap-to-delete targets. |
| `components/OverflowMenu.js` | Three-dot header menu rendered in a `Modal`, used for "Delete all hikes". |
| `components/ParkingChoice.js` | Yes/No segmented control with no default selection and label-based error display. |
| `components/PickerField.js` | Labelled wrapper around `@react-native-picker/picker`. |
| `components/ReadOnlyField.js` | Tap-only field (no keyboard) that opens a picker; used for date/duration/time. |
| `components/SectionHeader.js` | Small-caps section heading inside forms. |
| `components/StatTile.js` | One tile of the 2x2 "at a glance" numeric grid. |
| `components/TimePickerModal.js` | Hour/minute wheel dialog for observation timestamps. |
| `screens/AboutScreen.js` | Static app-info screen: identity hero, feature list, storage/schema summary. |
| `screens/AddHikeScreen.js` | Hike entry/edit form (feature a/e); validates then pushes `ConfirmHike`; includes GPS autofill for Location. |
| `screens/AddObservationScreen.js` | Observation add/edit form (feature c); chained date-then-time picker; writes straight to DB. |
| `screens/ChangePasswordScreen.js` | Change-password form; re-checks current password before writing a new one. |
| `screens/ConfirmHikeScreen.js` | Read-only review of a not-yet-saved hike; only this screen performs the insert/update. |
| `screens/EditProfileScreen.js` | Edits the logged-in user's `users` row; reuses register's shared validators. |
| `screens/HikeDetailScreen.js` | Full hike detail (feature b/f) plus its observations list (feature c) with delete actions. |
| `screens/HikeListScreen.js` | Home screen: hike list (feature b/f), FAB to add, overflow menu "Delete all". |
| `screens/LoginScreen.js` | Sign-in screen; accepts username or email; single generic failure message. |
| `screens/ProfileScreen.js` | Read-only profile view with edit/change-password/logout actions. |
| `screens/RegisterScreen.js` | Account creation form; shared validators with Edit Profile/Change Password. |
| `screens/SearchScreen.js` | Feature d: basic name search plus collapsible advanced filters (location/length/date range). |
| `screens/SettingsScreen.js` | Theme preference picker (System Default/Light/Dark). |
| `db/database.js` | Opens `mhike.db`, sets `PRAGMA foreign_keys = ON`, creates/migrates the `hikes`/`observations`/`users` schema. |
| `db/debugDump.js` | Dev-only console dump of all three tables plus WAL checkpoint helper; not imported by any screen. |
| `db/hikeRepository.js` | All parameterised `hikes` table CRUD and `searchHikes`, every query scoped by `user_id`. |
| `db/observationRepository.js` | All parameterised `observations` table CRUD; ownership checked via the parent hike, not stored locally. |
| `db/userRepository.js` | All parameterised `users` table CRUD: insert, authenticate, update, change-password, uniqueness checks. |
| `model/hike.js` | Hike form defaults/option lists and the form↔database object converters. |
| `model/observation.js` | Observation form defaults/category list and the form↔database object converters. |
| `model/validation.js` | Pure validators (map of field→message) for hike, observation, login, register, profile, password-change forms. |
| `util/AuthContext.js` | React context providing `user`/`loading`/`login`/`register`/`logout`/`refreshUser`; gates which navigator mounts. |
| `util/difficultyStyle.js` | Maps a difficulty string to its `{container, onContainer}` colour pair. |
| `util/format.js` | Date/time/duration/length/parking display formatters, all locale-independent. |
| `util/LegacyHikes.js` | One-shot AsyncStorage-flagged claim of ownerless (pre-account) hikes for the first registered user. |
| `util/ProfileStore.js` | AsyncStorage-backed device-level settings store (currently just theme preference). |
| `util/SessionManager.js` | AsyncStorage-backed session (logged-in user id/username, "remember me"). |
| `util/theme.js` | Design tokens: light/dark colour palettes, spacing, type scale, radii, sizes, elevation. |
| `util/ThemeContext.js` | React context resolving theme preference + system scheme into the active colour set. |
| `util/toast.js` | `showToast` helper: `ToastAndroid` on Android, `Alert.alert` fallback elsewhere. |

### 3b. Generated / boilerplate / binary files (excluded from verbatim dump)

| Path | Reason excluded |
| --- | --- |
| `scripts/pull-db.ps1` | Dev-only tooling script (pulls `mhike.db` off a device/emulator via `adb`); not app source, excluded from this export at request. |
| `package-lock.json` | Generated lock file; exact dependency versions already cited from `package.json` above. |
| `assets/icon.png` | Binary image (app icon). |
| `assets/splash-icon.png` | Binary image (splash icon). |
| `assets/favicon.png` | Binary image (web favicon). |
| `assets/android-icon-foreground.png` | Binary image (Android adaptive icon layer). |
| `assets/android-icon-background.png` | Binary image (Android adaptive icon layer). |
| `assets/android-icon-monochrome.png` | Binary image (Android adaptive icon layer). |
| `node_modules/` | Installed third-party dependencies. |
| `.expo/` | Expo CLI tooling cache/state. |
| `dist/` | Generated JS bundle + hashed asset output. |
| `CLAUDE.md`, `TASKS.md`, `change_request.md`, `code_export_pr.md` | Project meta/instruction docs, not app source (mentioned here, contents not dumped). |
| `docs/ANDROID_APP_SPEC.md` | Documentation, not RN app source (schema summarised in §1/§5, not dumped in full). |
| `.gitignore` | Not app source. |

---

## 4. Full verbatim source

### `App.js` (javascript)

```javascript
// Imported from the specific icon module rather than the '@expo/vector-icons' barrel.
// The barrel re-exports all 19 icon families, which makes Metro bundle every one of
// their font files (~3.6 MB) even though only MaterialIcons is used.
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { getDatabase } from './db/database';
import AboutScreen from './screens/AboutScreen';
import AddHikeScreen from './screens/AddHikeScreen';
import AddObservationScreen from './screens/AddObservationScreen';
import ChangePasswordScreen from './screens/ChangePasswordScreen';
import ConfirmHikeScreen from './screens/ConfirmHikeScreen';
import EditProfileScreen from './screens/EditProfileScreen';
import HikeDetailScreen from './screens/HikeDetailScreen';
import HikeListScreen from './screens/HikeListScreen';
import LoginScreen from './screens/LoginScreen';
import ProfileScreen from './screens/ProfileScreen';
import RegisterScreen from './screens/RegisterScreen';
import SearchScreen from './screens/SearchScreen';
import SettingsScreen from './screens/SettingsScreen';
import { AuthProvider, useAuth } from './util/AuthContext';
import { ThemeProvider, useTheme } from './util/ThemeContext';
import { fontSize, spacing, typeStyle } from './util/theme';

/**
 * Navigation setup.
 *
 * Four bottom tabs -- Hikes, Search, Profile, About -- mirroring the bottom navigation
 * in the Android app. Hikes and Profile each contain a stack, because those flows have
 * depth (list -> form -> confirm, and list -> detail -> observation) while Search and
 * About are single screens.
 *
 * The app bar is surface-coloured rather than a block of brand green. Material 3 treats
 * the app bar as part of the page, which keeps the green for things the user can act
 * on -- the same decision as Widget.MHike.Toolbar in the Android styles.xml.
 */

const Tab = createBottomTabNavigator();
const HikesStack = createNativeStackNavigator();
const ProfileStack = createNativeStackNavigator();
const AuthStack = createNativeStackNavigator();

/**
 * The signed-out half of the app: log in, or register.
 *
 * This is the route guard. Because the two halves are separate navigators and only one
 * is ever mounted, the hikes and profile screens simply do not exist while signed out --
 * there is no protected route for a stray navigate() or a back press to reach, which is
 * a stronger guarantee than checking a session at the top of each screen.
 */
function AuthNavigator() {
  const { colors } = useTheme();
  return (
    <AuthStack.Navigator screenOptions={getStackScreenOptions(colors)}>
      {/* The login screen draws its own branding, so the app bar would just be an empty
          strip above it. */}
      <AuthStack.Screen
        name="Login"
        component={LoginScreen}
        options={{ headerShown: false }}
      />
      <AuthStack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ title: 'Create account' }}
      />
    </AuthStack.Navigator>
  );
}

/**
 * The Hikes tab's stack.
 *
 * One ordering detail matters: ConfirmHike is PUSHED on top of AddHike rather than
 * replacing it, which is what allows "Go back and edit" to return to a form that still
 * holds everything the user typed.
 */
function HikesStackNavigator() {
  const { colors } = useTheme();
  return (
    <HikesStack.Navigator screenOptions={getStackScreenOptions(colors)}>
      <HikesStack.Screen name="HikeList" component={HikeListScreen} options={hikeListOptions} />
      <HikesStack.Screen name="AddHike" component={AddHikeScreen} />
      <HikesStack.Screen name="ConfirmHike" component={ConfirmHikeScreen} options={confirmOptions} />
      <HikesStack.Screen name="HikeDetail" component={HikeDetailScreen} options={detailOptions} />
      <HikesStack.Screen name="AddObservation" component={AddObservationScreen} />
      <HikesStack.Screen name="Settings" component={SettingsScreen} options={settingsOptions} />
    </HikesStack.Navigator>
  );
}

function ProfileStackNavigator() {
  const { colors } = useTheme();
  return (
    <ProfileStack.Navigator screenOptions={getStackScreenOptions(colors)}>
      <ProfileStack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
      <ProfileStack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{ title: 'Edit Profile' }}
      />
      <ProfileStack.Screen
        name="ChangePassword"
        component={ChangePasswordScreen}
        options={{ title: 'Change Password' }}
      />
      <ProfileStack.Screen name="Settings" component={SettingsScreen} options={settingsOptions} />
    </ProfileStack.Navigator>
  );
}

/**
 * AuthProvider sits INSIDE ThemeProvider but OUTSIDE everything else: it reads the
 * database on mount, so it must not be created before the schema exists -- which is why
 * the database is opened by AppContent below and the provider is mounted under it.
 */
export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

function AppContent() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Open the database once, before any screen queries it.
   *
   * Doing it here rather than lazily inside the first screen means the schema exists
   * and foreign keys are switched on no matter which tab the user opens first, and a
   * failure to open shows a readable message instead of crashing on a random query.
   */
  useEffect(() => {
    try {
      getDatabase();
      setReady(true);
    } catch (openError) {
      setError(String(openError.message ?? openError));
    }
  }, []);

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorTitle}>Could not open the database</Text>
        <Text style={styles.errorBody}>{error}</Text>
      </View>
    );
  }

  if (!ready) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

/**
 * Chooses which half of the app to mount, based on whether anyone is signed in.
 *
 * Swapping the navigator rather than navigating between screens is what makes logging
 * out final: the entire tab tree is unmounted, taking its navigation history with it, so
 * there is no back press that can return to a hike list after signing out.
 */
function RootNavigator() {
  const { colors, isDark } = useTheme();
  const styles = getStyles(colors);
  const { user, loading } = useAuth();

  // Held until the stored session has been read. Without this the login screen would
  // flash for a moment on every launch for a user who is already signed in -- the same
  // flash the Android version avoids by checking the session before setContentView.
  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      {/* The app bar is surface-coloured, so the status bar icons have to invert with
          the theme rather than always being light. */}
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <NavigationContainer>
        {user ? (
          <Tab.Navigator screenOptions={getTabScreenOptions(colors)}>
            <Tab.Screen name="Hikes" component={HikesStackNavigator} options={hikesTabOptions} />
            <Tab.Screen name="Search" component={SearchScreen} options={searchTabOptions} />
            <Tab.Screen
              name="ProfileTab"
              component={ProfileStackNavigator}
              options={profileTabOptions}
            />
            <Tab.Screen name="About" component={AboutScreen} options={aboutTabOptions} />
          </Tab.Navigator>
        ) : (
          <AuthNavigator />
        )}
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const getStyles = (colors) => StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: colors.surface,
  },
  errorTitle: {
    ...typeStyle.title,
    color: colors.error,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  errorBody: {
    ...typeStyle.body,
    color: colors.onSurface,
    textAlign: 'center',
  },
  header: {
    backgroundColor: colors.surface,
  },
  headerTitle: {
    ...typeStyle.headline,
    color: colors.onSurface,
  },
  // The bottom bar is one tone up from the page, which is how Material 3 separates it
  // in dark mode where a shadow or a divider would be invisible.
  tabBar: {
    backgroundColor: colors.surfaceContainer,
    borderTopWidth: 0,
    height: 72,
    paddingBottom: spacing.md,
    paddingTop: spacing.sm,
  },
  tabLabel: {
    fontSize: fontSize.label,
    fontWeight: '600',
    letterSpacing: 0.24,
  },
});

// Navigator options are configuration objects rather than JSX styles. They are declared
// once here so every screen gets the same surface-toned app bar.
const getStackScreenOptions = (colors) => {
  const styles = getStyles(colors);
  return {
    headerStyle: styles.header,
    // Removes the hairline under the header: the page and the bar are the same tone,
    // so a divider between them would be the only thing drawing the eye there.
    headerShadowVisible: false,
    headerTintColor: colors.onSurface,
    headerTitleStyle: styles.headerTitle,
  };
};

const getTabScreenOptions = (colors) => {
  const styles = getStyles(colors);
  return {
    headerStyle: styles.header,
    headerShadowVisible: false,
    headerTintColor: colors.onSurface,
    headerTitleStyle: styles.headerTitle,
    tabBarActiveTintColor: colors.onSecondaryContainer,
    tabBarInactiveTintColor: colors.onSurfaceVariant,
    tabBarStyle: styles.tabBar,
    tabBarLabelStyle: styles.tabLabel,
    // The pill that sits behind the selected tab's icon, matching the Material 3
    // active indicator on Android's BottomNavigationView.
    tabBarActiveBackgroundColor: 'transparent',
  };
};

/**
 * Tab icons, from the MaterialIcons set that ships with @expo/vector-icons -- the same
 * icon family the native Android app uses, so the two apps read the same way.
 *
 * React Navigation passes `color` already resolved to the active or inactive tint from
 * getTabScreenOptions above, so simply forwarding it is what makes the selected tab
 * change colour. `size` is forwarded too rather than hardcoded, so the icons stay in
 * proportion if the platform adjusts the tab bar.
 */
const hikesTabOptions = {
  // The nested stack draws its own headers, so the tab navigator must not add a second.
  headerShown: false,
  tabBarIcon: ({ color, size }) => <MaterialIcons name="terrain" color={color} size={size} />,
};

const searchTabOptions = {
  tabBarIcon: ({ color, size }) => <MaterialIcons name="search" color={color} size={size} />,
};

const aboutTabOptions = {
  tabBarIcon: ({ color, size }) => <MaterialIcons name="info-outline" color={color} size={size} />,
};

const profileTabOptions = {
  title: 'Profile',
  headerShown: false,
  tabBarIcon: ({ color, size }) => <MaterialIcons name="person" color={color} size={size} />,
};

const hikeListOptions = { title: 'Hikes' };
const confirmOptions = { title: 'Review Hike' };
const detailOptions = { title: 'Hike Details' };
const settingsOptions = { title: 'Settings' };
```

### `app.json` (json)

```json
{
  "expo": {
    "name": "M-Hike",
    "slug": "m-hike",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "adaptiveIcon": {
        "backgroundColor": "#2E7D32",
        "foregroundImage": "./assets/android-icon-foreground.png",
        "backgroundImage": "./assets/android-icon-background.png",
        "monochromeImage": "./assets/android-icon-monochrome.png"
      },
      "softwareKeyboardLayoutMode": "resize"
    },
    "web": {
      "favicon": "./assets/favicon.png"
    },
    "plugins": [
      "expo-sqlite",
      "@react-native-community/datetimepicker",
      "expo-font"
    ]
  }
}
```

### `index.js` (javascript)

```javascript
import { registerRootComponent } from 'expo';

import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
```

### `package.json` (json)

```json
{
  "name": "m-hike",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "@expo/vector-icons": "^15.0.3",
    "@react-native-async-storage/async-storage": "2.2.0",
    "@react-native-community/datetimepicker": "8.4.4",
    "@react-native-picker/picker": "2.11.1",
    "@react-navigation/bottom-tabs": "^7.18.14",
    "@react-navigation/native": "^7.3.14",
    "@react-navigation/native-stack": "^7.18.6",
    "expo": "~54.0.0",
    "expo-crypto": "~15.0.9",
    "expo-font": "~14.0.12",
    "expo-location": "~19.0.8",
    "expo-sqlite": "~16.0.10",
    "expo-status-bar": "~3.0.9",
    "react": "19.1.0",
    "react-native": "0.81.5",
    "react-native-safe-area-context": "~5.6.0",
    "react-native-screens": "~4.16.0"
  },
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web",
    "db:pull": "powershell -NoProfile -ExecutionPolicy Bypass -File scripts/pull-db.ps1"
  },
  "private": true
}
```

### `refactor_theme.js` (javascript)

```javascript
const fs = require('fs');
const path = require('path');

const dirs = ['./screens', './components', './App.js'];

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  if (!content.includes('colors')) return;

  // 1. Update imports
  if (content.includes("import { colors")) {
    content = content.replace(/import\s+\{([^}]*?)colors([^}]*?)\}\s+from\s+['"]\.\.\/util\/theme['"];?/, (match, p1, p2) => {
      const otherImports = [p1, p2].join('').replace(/,/g, ' ').trim().split(/\s+/).filter(Boolean);
      let res = `import { useTheme } from '../util/ThemeContext';\n`;
      if (otherImports.length > 0) {
        res += `import { ${otherImports.join(', ')} } from '../util/theme';`;
      }
      return res;
    });
  } else if (content.includes("import { colors") && filePath === './App.js') {
    content = content.replace(/import\s+\{([^}]*?)colors([^}]*?)\}\s+from\s+['"]\.\/util\/theme['"];?/, (match, p1, p2) => {
      const otherImports = [p1, p2].join('').replace(/,/g, ' ').trim().split(/\s+/).filter(Boolean);
      let res = `import { useTheme } from './util/ThemeContext';\n`;
      if (otherImports.length > 0) {
        res += `import { ${otherImports.join(', ')} } from './util/theme';`;
      }
      return res;
    });
  }

  // 2. Wrap StyleSheet.create
  content = content.replace(/const styles = StyleSheet\.create\(\{/g, 'const getStyles = (colors) => StyleSheet.create({');

  // 3. AppButton variantStyles hack
  if (filePath.includes('AppButton.js')) {
    content = content.replace(/const variantStyles = \{([\s\S]*?)\};/, 'const getVariantStyles = (styles) => ({$1});');
    content = content.replace(/variantStyles\[variant\]/g, 'getVariantStyles(styles)[variant]');
  }

  // 4. Inject hook into components
  // Match export default function XYZ(...) {
  content = content.replace(/export default function\s+\w+\s*\([^)]*\)\s*\{/g, (match) => {
    return `${match}\n  const { colors } = useTheme();\n  const styles = getStyles(colors);`;
  });
  
  // App.js HikesStackNavigator etc...
  if (filePath === './App.js' || filePath.endsWith('App.js')) {
     content = content.replace(/function HikesStackNavigator\s*\([^)]*\)\s*\{/g, (match) => {
       return `${match}\n  const { colors } = useTheme();`;
     });
     content = content.replace(/function ProfileStackNavigator\s*\([^)]*\)\s*\{/g, (match) => {
       return `${match}\n  const { colors } = useTheme();`;
     });
     // App.js tabScreenOptions needs colors
     // Actually, it's easier to just pass colors into tabScreenOptions
     content = content.replace(/const stackScreenOptions = \{/g, 'const getStackScreenOptions = (colors) => ({');
     content = content.replace(/const tabScreenOptions = \{/g, 'const getTabScreenOptions = (colors) => ({');
     
     content = content.replace(/<HikesStack\.Navigator screenOptions=\{stackScreenOptions\}>/g, '<HikesStack.Navigator screenOptions={getStackScreenOptions(colors)}>');
     content = content.replace(/<ProfileStack\.Navigator screenOptions=\{stackScreenOptions\}>/g, '<ProfileStack.Navigator screenOptions={getStackScreenOptions(colors)}>');
     content = content.replace(/<Tab\.Navigator screenOptions=\{tabScreenOptions\}>/g, '<Tab.Navigator screenOptions={getTabScreenOptions(colors)}>');
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Processed', filePath);
}

function walk(dir) {
  if (dir.endsWith('.js')) {
    processFile(dir);
    return;
  }
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (fullPath.endsWith('.js')) {
      processFile(fullPath);
    }
  }
}

dirs.forEach(walk);
```

### `components/ActionBar.js` (javascript)

```javascript
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, spacing } from '../util/theme';

/**
 * The fixed bar of buttons pinned below a scrolling form.
 *
 * Used by the hike form ("Review"), the confirmation screen ("Confirm" / "Go back and
 * edit") and the observation form ("Save"). Keeping the commit action out of the scroll
 * area means it stays reachable with the keyboard open and never has to be hunted for
 * at the bottom of a long form.
 *
 * Its own surface tone is what separates it from the form above, so it reads as a fixed
 * control rather than as the next field in the list.
 */
export default function ActionBar({ children, style }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return <View style={[styles.bar, style]}>{children}</View>;
}

const getStyles = (colors) => StyleSheet.create({
  bar: {
    backgroundColor: colors.surfaceContainer,
    paddingHorizontal: screenGutter,
    paddingVertical: spacing.md,
  },
});
```

### `components/AppButton.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing, typeStyle } from '../util/theme';

/**
 * The app's button, in five variants -- the Widget.MHike.Button family from styles.xml.
 *
 *   filled   - the main action on a screen (Review, Confirm & Save). Pill-shaped and
 *              56dp tall: a comfortable primary target on a phone held one-handed.
 *   outlined - the alternative action of equal weight (Change password, Log out)
 *   tonal    - a secondary action sitting inside content (Add observation, Add first
 *              hike). Shorter, because it is not the screen's main target.
 *   text     - the lightest action, for "go back and edit" style escapes
 *   danger   - destructive actions, outlined in red
 *
 * One component rather than five keeps height, radius and text weight consistent, so
 * every screen's buttons line up with each other. `primary` and `secondary` are kept as
 * aliases of `filled` and `outlined` so older call sites still read correctly.
 */
export default function AppButton({
  label,
  onPress,
  variant = 'filled',
  icon,
  disabled = false,
  style,
}) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const resolved = VARIANT_ALIASES[variant] ?? variant;
  const variantStyles = getVariantStyles(styles)[resolved] ?? getVariantStyles(styles).filled;
  const labelColor = StyleSheet.flatten(variantStyles.label).color;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        variantStyles.button,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
    >
      {/* The icon sits before the label (Android's iconGravity="textStart") and takes
          the label's colour, so a variant only has to declare one foreground colour. */}
      {icon ? (
        <MaterialIcons
          name={icon}
          size={sizes.iconMd}
          color={labelColor}
          style={styles.icon}
        />
      ) : null}
      <Text style={[styles.label, variantStyles.label]}>{label}</Text>
    </Pressable>
  );
}

const VARIANT_ALIASES = {
  primary: 'filled',
  secondary: 'outlined',
};

const getStyles = (colors) => StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizes.buttonHeight,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
  },
  // A pressed state matters here: these buttons write to the database, and without
  // visible feedback a user cannot tell whether their tap registered.
  pressed: {
    opacity: 0.75,
  },
  disabled: {
    opacity: 0.4,
  },
  icon: {
    marginRight: spacing.sm,
  },
  label: {
    ...typeStyle.body,
    fontWeight: '700',
    letterSpacing: 0.16,
  },

  filledButton: {
    backgroundColor: colors.primary,
  },
  filledLabel: {
    color: colors.onPrimary,
  },

  outlinedButton: {
    borderWidth: 1,
    borderColor: colors.outline,
  },
  outlinedLabel: {
    color: colors.primary,
  },

  // Shorter and quieter than the primary variants, and caption sized rather than body
  // sized, because a tonal button never carries a screen's main action.
  tonalButton: {
    minHeight: sizes.touchTarget,
    backgroundColor: colors.secondaryContainer,
  },
  tonalLabel: {
    fontSize: typeStyle.caption.fontSize,
    color: colors.onSecondaryContainer,
  },

  textButton: {
    minHeight: sizes.touchTarget,
  },
  textLabel: {
    fontSize: typeStyle.caption.fontSize,
    color: colors.primary,
  },

  dangerButton: {
    borderWidth: 1,
    borderColor: colors.error,
  },
  dangerLabel: {
    color: colors.error,
  },
});

// Looked up by name so the variant prop maps straight onto a pair of styles.
const getVariantStyles = (styles) => ({
  filled: { button: styles.filledButton, label: styles.filledLabel },
  outlined: { button: styles.outlinedButton, label: styles.outlinedLabel },
  tonal: { button: styles.tonalButton, label: styles.tonalLabel },
  text: { button: styles.textButton, label: styles.textLabel },
  danger: { button: styles.dangerButton, label: styles.dangerLabel },
});
```

### `components/Card.js` (javascript)

```javascript
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { radius } from '../util/theme';

/**
 * The app's card, in three tones. The equivalent of Widget.MHike.Card in styles.xml.
 *
 *   default  - the standard grouping container for a set of fields
 *   container - a step brighter, for a card that sits on top of other cards (the
 *               search criteria panel, an observation row inside the detail screen)
 *   accent   - carries brand colour, used for the one "hero" block per screen
 *
 * Flat and tonal rather than raised: a card is separated from the page by a fill and a
 * hairline outline instead of a shadow, because a shadow is invisible in dark mode.
 *
 * Passing `onPress` turns the card into a button and adds a pressed state, which is
 * what the hike and observation rows use.
 */
export default function Card({ children, variant = 'default', onPress, style, ...rest }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const variantStyle = styles[variant] ?? styles.default;

  if (!onPress) {
    return <View style={[styles.card, variantStyle, style]}>{children}</View>;
  }

  return (
    <Pressable
      style={({ pressed }) => [styles.card, variantStyle, pressed && styles.pressed, style]}
      onPress={onPress}
      accessibilityRole="button"
      {...rest}
    >
      {children}
    </Pressable>
  );
}

const getStyles = (colors) => StyleSheet.create({
  card: {
    borderRadius: radius.md,
    // overflow:hidden is what lets a child (the hike row's accent strip) run to the
    // card's edge and still be clipped to its rounded corners.
    overflow: 'hidden',
  },
  // A pressed state matters on a tappable card: without visible feedback a user cannot
  // tell whether their tap registered.
  pressed: {
    opacity: 0.7,
  },

  default: {
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  container: {
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  accent: {
    backgroundColor: colors.primaryContainer,
    borderRadius: radius.lg,
  },
});
```

### `components/Checkbox.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing, typeStyle } from '../util/theme';

/**
 * A labelled tick box, used for "Remember me" on the login screen.
 *
 * The whole row is the touch target, not just the small square, because a 20dp box is
 * well under the 48dp accessibility floor and is genuinely hard to hit one-handed.
 * `accessibilityRole="checkbox"` with a `checked` state is what tells a screen reader
 * this is a toggle and which way it is currently set.
 */
export default function Checkbox({ label, checked, onChange, style }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  return (
    <Pressable
      style={[styles.row, style]}
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
    >
      <Pressable
        style={[styles.box, checked && styles.boxChecked]}
        onPress={() => onChange(!checked)}
        // The box itself is not separately focusable: it is decoration inside a row that
        // already announces itself, and a second stop would make the row read twice.
        accessibilityElementsHidden
        importantForAccessibility="no"
      >
        {checked ? (
          <MaterialIcons name="check" size={sizes.iconSm} color={colors.onPrimary} />
        ) : null}
      </Pressable>

      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const getStyles = (colors) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizes.touchTarget,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: radius.sm / 2,
    borderWidth: 2,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  label: {
    ...typeStyle.caption,
    flex: 1,
    color: colors.onSurface,
    marginLeft: spacing.sm,
  },
});
```

### `components/Chip.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing, typeStyle } from '../util/theme';

/**
 * A read-only chip (Widget.MHike.Chip.Display).
 *
 * It labels a value, it is not tappable -- so there is no press state and no
 * accessibility button role. Used for the difficulty on a hike row and hero card, the
 * "Not saved yet" flag on the confirmation screen, the active-filter count on search,
 * and the version number on About.
 *
 * The colours are passed in rather than fixed, because the difficulty chip's pair comes
 * from difficultyStyle.js and changes with the value being displayed.
 */
export default function Chip({ label, icon, container, onContainer, style }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const background = container ?? colors.secondaryContainer;
  const foreground = onContainer ?? colors.onSecondaryContainer;

  return (
    <View style={[styles.chip, { backgroundColor: background }, style]}>
      {icon ? (
        <MaterialIcons
          name={icon}
          size={sizes.iconSm}
          color={foreground}
          style={styles.icon}
        />
      ) : null}
      <Text style={[styles.label, { color: foreground }]}>{label}</Text>
    </View>
  );
}

const getStyles = () => StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    minHeight: 28,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
  },
  icon: {
    marginRight: spacing.xs,
  },
  label: {
    ...typeStyle.overline,
  },
});
```

### `components/DatePickerModal.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Dialog from './Dialog';
import { formatHikeDate, toIsoDate } from '../util/format';
import { useTheme } from '../util/ThemeContext';
import { fontSize, sizes, spacing, typeStyle } from '../util/theme';

/**
 * A calendar date picker, drawn in a dialog centred on the screen.
 *
 * WHY THIS IS NOT THE NATIVE PICKER
 * ---------------------------------
 * @react-native-community/datetimepicker renders nothing itself on Android: it asks the
 * OS to open a DatePickerDialog. Under the edge-to-edge window layout that Android 15
 * forces on apps built with Expo 54, that dialog measures itself against the full screen
 * including the system bars and lands docked against the navigation bar instead of
 * centred, only snapping into place once it is touched. There is no prop on the native
 * picker that moves it -- the window is positioned by the platform.
 *
 * Drawing the calendar ourselves puts the position back under our control, and building
 * it from the app's own colour and type tokens means it matches the Android app's
 * MaterialDatePicker rather than inheriting whatever the OS dialog looks like on a given
 * device. Dialog handles the centring; see the note in that file for why a plain Modal
 * is not enough on its own.
 *
 * The draft state lives in this component, so paging through months and then pressing
 * Cancel leaves the field's value untouched.
 */

/**
 * Weekday headings, Monday first.
 *
 * Monday rather than Sunday because the app's dates are British; `WEEK_START` is
 * declared next to them so the grid offset below can never drift from the headings.
 */
const WEEKDAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const WEEK_START = 1;

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** Two dates are "the same day" if the calendar day matches, whatever the time is. */
function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate()
  );
}

/**
 * The cells for one month's grid: leading blanks, then every day.
 *
 * The blanks are what line day 1 up under its correct weekday. `getDay()` returns 0 for
 * Sunday, so shifting by WEEK_START and wrapping with `% 7` converts it to a
 * Monday-first column index without a lookup table.
 */
function buildMonthCells(year, month) {
  const leadingBlanks = (new Date(year, month, 1).getDay() - WEEK_START + 7) % 7;
  // Day 0 of the *next* month is the last day of this one, which is the shortest way to
  // get a month's length that also handles February in a leap year.
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < leadingBlanks; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(day);
  }
  return cells;
}

export default function DatePickerModal({
  visible,
  value,
  onCancel,
  onConfirm,
  title = 'Select date',
}) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  const [selected, setSelected] = useState(() => value || new Date());
  // The month on screen, which is not the same as the selected day: the user can page to
  // another month, look around, and page back without changing their choice.
  const [visibleMonth, setVisibleMonth] = useState(() => value || new Date());

  /**
   * The latest `value`, held in a ref so the reseed effect below can read it without
   * depending on it.
   *
   * That indirection is not decoration. Callers pass `value={storedDate || new Date()}`,
   * so while no date has been chosen the prop is a brand new object on every render. If
   * the effect depended on it, each reseed would set state, re-render, produce another
   * new Date, and reseed again -- an endless loop. Depending on `visible` alone runs the
   * reseed exactly once per opening, which is the actual intent.
   */
  const valueRef = useRef(value);
  valueRef.current = value;

  // Reseed both from the current value each time the dialog opens, so it always starts
  // on the date the field is showing rather than wherever it was left before.
  useEffect(() => {
    if (visible) {
      const seed = valueRef.current || new Date();
      setSelected(seed);
      setVisibleMonth(seed);
    }
  }, [visible]);

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const cells = useMemo(() => buildMonthCells(year, month), [year, month]);
  const today = new Date();

  /** Steps the visible month by a number of months, rolling the year over with it. */
  function shiftMonth(delta) {
    setVisibleMonth(new Date(year, month + delta, 1));
  }

  function shiftYear(delta) {
    setVisibleMonth(new Date(year + delta, month, 1));
  }

  return (
    <Dialog visible={visible} onDismiss={onCancel}>
      {/* Header: what is being chosen, and what is currently chosen. Brand-coloured like
          MaterialDatePicker's header, so the dialog reads as part of the app. */}
      <View style={styles.header}>
        <Text style={styles.headerLabel}>{title}</Text>
        <Text style={styles.headerValue}>{formatHikeDate(toIsoDate(selected))}</Text>
      </View>

      <View style={styles.body}>
        {/* Month navigation. The double arrows step a whole year, so reaching a date
            months away does not mean twelve taps on the single arrow. */}
        <View style={styles.monthBar}>
          <NavButton
            icon="keyboard-double-arrow-left"
            label="Previous year"
            onPress={() => shiftYear(-1)}
            styles={styles}
            colors={colors}
          />
          <NavButton
            icon="chevron-left"
            label="Previous month"
            onPress={() => shiftMonth(-1)}
            styles={styles}
            colors={colors}
          />

          <Text style={styles.monthTitle}>{`${MONTH_NAMES[month]} ${year}`}</Text>

          <NavButton
            icon="chevron-right"
            label="Next month"
            onPress={() => shiftMonth(1)}
            styles={styles}
            colors={colors}
          />
          <NavButton
            icon="keyboard-double-arrow-right"
            label="Next year"
            onPress={() => shiftYear(1)}
            styles={styles}
            colors={colors}
          />
        </View>

        <View style={styles.weekRow}>
          {WEEKDAY_LABELS.map((label, index) => (
            // The labels are not unique (two Ts, two Ss), so the index is the key.
            // eslint-disable-next-line react/no-array-index-key
            <Text key={index} style={styles.weekday}>
              {label}
            </Text>
          ))}
        </View>

        {/* The grid is a wrapping flex row of 1/7-width cells rather than a nested list
            of week rows: one flat array is simpler to build and cannot get the week
            boundaries wrong. */}
        <View style={styles.grid}>
          {cells.map((day, index) => {
            if (day === null) {
              // eslint-disable-next-line react/no-array-index-key
              return <View key={`blank-${index}`} style={styles.cell} />;
            }

            const date = new Date(year, month, day);
            const isSelected = isSameDay(date, selected);
            const isToday = isSameDay(date, today);

            return (
              <Pressable
                key={day}
                style={styles.cell}
                onPress={() => setSelected(date)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={formatHikeDate(toIsoDate(date))}
              >
                <View
                  style={[
                    styles.dayCircle,
                    // Today is outlined and the selection is filled, so the two can be
                    // told apart when they are different days AND when they are the
                    // same one.
                    isToday && !isSelected && styles.dayToday,
                    isSelected && styles.daySelected,
                  ]}
                >
                  <Text style={[styles.dayText, isSelected && styles.dayTextSelected]}>
                    {day}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.actions}>
          <Pressable style={styles.actionButton} onPress={onCancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
          <Pressable style={styles.actionButton} onPress={() => onConfirm(selected)}>
            <Text style={styles.confirmText}>OK</Text>
          </Pressable>
        </View>
      </View>
    </Dialog>
  );
}

/** One arrow in the month bar, sized to the 48dp touch target. */
function NavButton({ icon, label, onPress, styles, colors }) {
  return (
    <Pressable
      style={styles.navButton}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <MaterialIcons name={icon} size={sizes.iconMd} color={colors.onSurfaceVariant} />
    </Pressable>
  );
}

const getStyles = (colors) => StyleSheet.create({
  header: {
    backgroundColor: colors.primaryContainer,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerLabel: {
    ...typeStyle.overline,
    color: colors.onPrimaryContainer,
  },
  headerValue: {
    ...typeStyle.title,
    color: colors.onPrimaryContainer,
    marginTop: spacing.xs,
  },
  body: {
    padding: spacing.md,
  },
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  monthTitle: {
    ...typeStyle.titleSmall,
    flex: 1,
    color: colors.onSurface,
    textAlign: 'center',
  },
  navButton: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekRow: {
    flexDirection: 'row',
    marginTop: spacing.sm,
  },
  weekday: {
    ...typeStyle.overline,
    // 1/7 of the row, matching the day cells below so the columns line up.
    width: `${100 / 7}%`,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.xs,
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayToday: {
    borderWidth: 1,
    borderColor: colors.primary,
  },
  daySelected: {
    backgroundColor: colors.primary,
  },
  dayText: {
    fontSize: fontSize.caption,
    color: colors.onSurface,
  },
  dayTextSelected: {
    color: colors.onPrimary,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing.sm,
  },
  actionButton: {
    justifyContent: 'center',
    minHeight: sizes.touchTarget,
    paddingHorizontal: spacing.md,
    marginLeft: spacing.sm,
  },
  cancelText: {
    ...typeStyle.caption,
    fontWeight: '700',
    color: colors.onSurfaceVariant,
  },
  confirmText: {
    ...typeStyle.caption,
    fontWeight: '700',
    color: colors.primary,
  },
});
```

### `components/DetailRow.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, Text, View } from 'react-native';
import FieldLabel from './FieldLabel';
import { useTheme } from '../util/ThemeContext';
import { sizes, spacing, typeStyle } from '../util/theme';

/**
 * One read-only icon + label + value row inside a details card.
 *
 * Shared by the confirmation screen, the detail screen and the profile screen, so a
 * saved value looks identical wherever it is read back. That matters most between the
 * first two: if the review step laid values out differently from the detail screen, it
 * would not really be a review of what you are about to get.
 *
 * This replaces the older LabelledValue, which drew its own bottom border; the rule
 * between rows is now a separate Divider, so an optional row that is hidden takes its
 * rule with it.
 */
export default function DetailRow({ icon, label, value, style }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  return (
    <View style={[styles.row, style]}>
      <MaterialIcons name={icon} size={sizes.iconLg} color={colors.onSurfaceVariant} />
      <View style={styles.text}>
        <FieldLabel>{label}</FieldLabel>
        <Text style={styles.value}>{value}</Text>
      </View>
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    // Aligned to the top, not centred: a long description wraps over several lines and
    // its icon must stay level with the label rather than drifting to the middle.
    alignItems: 'flex-start',
  },
  text: {
    flex: 1,
    marginLeft: spacing.md,
  },
  value: {
    ...typeStyle.body,
    color: colors.onSurface,
    marginTop: spacing.xs,
  },
});
```

### `components/Dialog.js` (javascript)

```javascript
import { Modal, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { radius, spacing } from '../util/theme';

/**
 * The shell every centred dialog in the app is built in: the date picker, the time
 * picker and the duration picker.
 *
 * WHY THE TWO TRANSLUCENCY PROPS MATTER
 * -------------------------------------
 * On Android a Modal is its own window. By default that window is inset by the system
 * bars, but under the edge-to-edge layout Expo 54 enables it is still laid out at full
 * screen height -- so `justifyContent: 'center'` centres the content against a box that
 * is offset downwards from what the user actually sees, and a tall dialog drifts down
 * the screen until it sits behind whatever is pinned to the bottom of the page.
 *
 * `statusBarTranslucent` makes the modal window start at the true top of the screen and
 * `navigationBarTranslucent` makes it end at the true bottom, so the window and the
 * screen finally agree on where the middle is. React Native warns if the second is used
 * without the first, which is why they always travel together.
 *
 * Keeping this in one component rather than repeating the Modal in each picker means
 * there is exactly one place this can be got wrong.
 */
export default function Dialog({ visible, onDismiss, children, style }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
      statusBarTranslucent
      navigationBarTranslucent
    >
      {/* Tapping the dimmed backdrop dismisses, which is the standard dialog behaviour
          on Android and stops the dialog feeling like a trap. */}
      <Pressable style={styles.backdrop} onPress={onDismiss}>
        {/* This inner Pressable swallows taps so tapping the dialog itself does not
            dismiss it. */}
        <Pressable style={[styles.dialog, style]} onPress={() => {}}>
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const getStyles = (colors) => StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.scrim,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  dialog: {
    // A ceiling rather than a fixed height: it never engages on a normal phone, and on
    // a very short screen it stops the dialog growing past the edges instead of pushing
    // its buttons out of reach.
    maxHeight: '90%',
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceContainerHigh,
    // Clips a coloured header to the dialog's rounded top corners.
    overflow: 'hidden',
  },
});
```

### `components/Divider.js` (javascript)

```javascript
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { spacing } from '../util/theme';

/**
 * The hairline rule between rows inside a card (Widget.MHike.Divider).
 *
 * A separate component rather than a border on each row, because an optional row that
 * is hidden must take its rule with it -- a border left behind would leave a line
 * floating in the middle of the card.
 */
export default function Divider({ style }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return <View style={[styles.divider, style]} />;
}

const getStyles = (colors) => StyleSheet.create({
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.outlineVariant,
    marginVertical: spacing.md,
  },
});
```

### `components/DurationPickerModal.js` (javascript)

```javascript
import { Picker } from '@react-native-picker/picker';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Dialog from './Dialog';
import FieldLabel from './FieldLabel';
import { HOUR_OPTIONS, MINUTE_OPTIONS } from '../model/hike';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing, typeStyle } from '../util/theme';

/**
 * Modal with an hours picker (0-23) and a minutes picker (0-59), matching Android's
 * dialog_duration_picker.xml.
 *
 * The value is handed back to the caller as a single total-minutes integer, because that
 * is how the column is stored -- the hours/minutes split exists only in this UI.
 *
 * The pickers hold their own draft state so that scrolling them and then pressing Cancel
 * leaves the form's value untouched.
 *
 * Built on Dialog like the date and time pickers, so all three centre the same way; see
 * that file for why a plain Modal is not enough under edge-to-edge.
 */
export default function DurationPickerModal({ visible, totalMinutes, onCancel, onConfirm }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);

  // Reseed the draft from the current value each time the modal opens, so it always
  // starts on the value the field is showing rather than wherever it was left before.
  // `totalMinutes` is a plain number, so unlike the date pickers it can be depended on
  // directly without risking a reseed loop.
  useEffect(() => {
    if (visible) {
      const safe = Number.isFinite(totalMinutes) && totalMinutes > 0 ? totalMinutes : 0;
      setHours(Math.floor(safe / 60));
      setMinutes(safe % 60);
    }
  }, [visible, totalMinutes]);

  return (
    <Dialog visible={visible} onDismiss={onCancel}>
      <View style={styles.header}>
        <Text style={styles.headerLabel}>Estimated duration</Text>
        <Text style={styles.headerValue}>
          {`${hours}h ${minutes < 10 ? `0${minutes}` : minutes}m`}
        </Text>
      </View>

      <View style={styles.body}>
        <View style={styles.wheelRow}>
          <View style={styles.wheelColumn}>
            <FieldLabel>Hours</FieldLabel>
            <View style={styles.wheelBox}>
              <Picker selectedValue={hours} onValueChange={setHours} style={styles.wheel}>
                {HOUR_OPTIONS.map((hour) => (
                  <Picker.Item
                    key={hour}
                    label={String(hour)}
                    value={hour}
                    color={colors.onSurface}
                  />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.wheelColumn}>
            <FieldLabel>Minutes</FieldLabel>
            <View style={styles.wheelBox}>
              <Picker selectedValue={minutes} onValueChange={setMinutes} style={styles.wheel}>
                {MINUTE_OPTIONS.map((minute) => (
                  <Picker.Item
                    key={minute}
                    // Two digits so the wheel reads 00, 01, 05 rather than 0, 1, 5.
                    label={minute < 10 ? `0${minute}` : String(minute)}
                    value={minute}
                    color={colors.onSurface}
                  />
                ))}
              </Picker>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable style={styles.actionButton} onPress={onCancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
          <Pressable
            style={styles.actionButton}
            onPress={() => onConfirm(hours * 60 + minutes)}
          >
            <Text style={styles.confirmText}>Set</Text>
          </Pressable>
        </View>
      </View>
    </Dialog>
  );
}

const getStyles = (colors) => StyleSheet.create({
  header: {
    backgroundColor: colors.primaryContainer,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerLabel: {
    ...typeStyle.overline,
    color: colors.onPrimaryContainer,
  },
  headerValue: {
    ...typeStyle.display,
    color: colors.onPrimaryContainer,
    marginTop: spacing.xs,
  },
  body: {
    padding: spacing.md,
  },
  wheelRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  wheelColumn: {
    flex: 1,
  },
  wheelBox: {
    marginTop: spacing.xs,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  wheel: {
    color: colors.onSurface,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing.md,
  },
  actionButton: {
    justifyContent: 'center',
    minHeight: sizes.touchTarget,
    paddingHorizontal: spacing.md,
    marginLeft: spacing.sm,
  },
  cancelText: {
    ...typeStyle.caption,
    fontWeight: '700',
    color: colors.onSurfaceVariant,
  },
  confirmText: {
    ...typeStyle.caption,
    fontWeight: '700',
    color: colors.primary,
  },
});
```

### `components/EmptyState.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, Text, View } from 'react-native';
import AppButton from './AppButton';
import { useTheme } from '../util/ThemeContext';
import { sizes, spacing, typeStyle } from '../util/theme';

/**
 * What a list shows in place of the rows it does not have.
 *
 * Every list in the app uses this. A blank screen leaves the user unsure whether the
 * app is broken, still loading, or genuinely empty, so an empty list always explains
 * what the screen is for and -- where there is one -- offers the action, rather than
 * leaving a blank rectangle and expecting the user to find the button on their own.
 *
 * The artwork is a large glyph on a tinted disc, big enough to read as an illustration
 * rather than as a stray icon.
 */
export default function EmptyState({
  icon = 'terrain',
  title,
  message,
  actionLabel,
  onAction,
}) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  return (
    <View style={styles.container}>
      <View style={styles.art}>
        <MaterialIcons
          name={icon}
          size={sizes.emptyArt - spacing.lg * 2}
          color={colors.onSecondaryContainer}
        />
      </View>

      {title ? <Text style={styles.title}>{title}</Text> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}

      {/* Tonal, not filled: the screen's primary action is the floating button, and two
          competing filled buttons on one empty screen would be one too many. */}
      {actionLabel && onAction ? (
        <AppButton
          label={actionLabel}
          variant="tonal"
          icon="add"
          onPress={onAction}
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  art: {
    width: sizes.emptyArt,
    height: sizes.emptyArt,
    borderRadius: sizes.emptyArt / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondaryContainer,
  },
  title: {
    ...typeStyle.title,
    color: colors.onSurface,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  message: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  action: {
    marginTop: spacing.lg,
  },
});
```

### `components/FieldLabel.js` (javascript)

```javascript
import { StyleSheet, Text } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { typeStyle } from '../util/theme';

/**
 * The small caps label that sits above the value it describes
 * (Widget.MHike.FieldLabel).
 *
 * Used by every form field and every read-only detail row, which is why a label looks
 * the same on the entry form, the confirmation screen and the detail screen.
 *
 * `error` turns it red. That is not decoration: a radio group has no equivalent of a
 * text field's inline error, so the parking question reports its failure by recolouring
 * this label and swapping its text -- the same trick AddHikeActivity.markParkingError
 * uses on Android.
 */
export default function FieldLabel({ children, required = false, error = false, style }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <Text style={[styles.label, error && styles.error, style]}>
      {children}
      {required ? <Text style={styles.asterisk}> *</Text> : null}
    </Text>
  );
}

const getStyles = (colors) => StyleSheet.create({
  label: {
    ...typeStyle.overline,
    color: colors.onSurfaceVariant,
  },
  error: {
    color: colors.error,
  },
  asterisk: {
    color: colors.error,
  },
});
```

### `components/FormField.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import FieldLabel from './FieldLabel';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing, typeStyle } from '../util/theme';

/**
 * A labelled text input with its validation error shown directly underneath it.
 *
 * This is the React Native stand-in for Android's outlined TextInputLayout +
 * setError(): a rounded outlined box that turns red and thickens its stroke when the
 * value is rejected. The mark scheme requires that an invalid field is flagged ON the
 * field, never in a popup, so the error text and the red border live inside this
 * component and every typed field in the app goes through it.
 *
 *   startIcon   - a leading glyph naming the field at a glance (a pin for location)
 *   suffix      - a fixed unit drawn after the text ("km"), so the user never types it
 *   onClear     - adds the clear-text button the search screen's name field uses
 *   rightElement - an arbitrary trailing control (the GPS autofill button)
 *   secure      - masks the text and adds the show/hide eye, for password fields
 */
export default function FormField({
  label,
  value,
  onChangeText,
  error,
  onClear,
  required = false,
  placeholder,
  multiline = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  compact = false,
  startIcon,
  suffix,
  rightElement,
  secure = false,
  textContentType,
}) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const showClear = Boolean(onClear) && value.length > 0;

  /**
   * Whether a password field is currently readable.
   *
   * Offering this at all is a usability decision: a masked field with no way to check it
   * makes a typo invisible, and the usual result is the user picking a shorter, weaker
   * password because it is easier to get right. It always starts masked, so the password
   * is never on screen unless the user asks for it.
   */
  const [revealed, setRevealed] = useState(false);

  return (
    <View style={[styles.container, compact && styles.compact]}>
      <FieldLabel required={required}>{label}</FieldLabel>

      {/* The border sits on this wrapper rather than the TextInput itself, so the
          leading icon, the suffix and the clear button all live inside the same
          outlined box as the text. */}
      <View
        style={[
          styles.inputWrapper,
          multiline && styles.multilineWrapper,
          error && styles.inputError,
        ]}
      >
        {startIcon ? (
          <MaterialIcons
            name={startIcon}
            size={sizes.iconMd}
            color={colors.onSurfaceVariant}
            style={styles.startIcon}
          />
        ) : null}

        <TextInput
          style={[styles.input, multiline && styles.multiline]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.onSurfaceVariant}
          multiline={multiline}
          keyboardType={keyboardType}
          // A password field must never autocapitalise or autocorrect: both would
          // silently rewrite what the user typed, and the field is masked so they could
          // not see it happen.
          autoCapitalize={secure ? 'none' : autoCapitalize}
          autoCorrect={!secure}
          secureTextEntry={secure && !revealed}
          textContentType={textContentType}
          textAlignVertical={multiline ? 'top' : 'center'}
        />

        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}

        {secure ? (
          <Pressable
            style={styles.iconButton}
            onPress={() => setRevealed((shown) => !shown)}
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Hide password' : 'Show password'}
          >
            <MaterialIcons
              name={revealed ? 'visibility-off' : 'visibility'}
              size={sizes.iconMd}
              color={colors.onSurfaceVariant}
            />
          </Pressable>
        ) : null}

        {showClear ? (
          <Pressable
            style={styles.iconButton}
            onPress={onClear}
            accessibilityRole="button"
            accessibilityLabel={`Clear ${label}`}
          >
            <MaterialIcons
              name="cancel"
              size={sizes.iconMd}
              color={colors.onSurfaceVariant}
            />
          </Pressable>
        ) : null}

        {rightElement}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  compact: {
    flex: 1,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizes.touchTarget,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },
  multilineWrapper: {
    alignItems: 'flex-start',
  },
  // Red AND thicker: the state has to survive being read on a greyscale screenshot,
  // and by a user who cannot separate the red from the grey.
  inputError: {
    borderColor: colors.error,
    borderWidth: 2,
  },
  input: {
    ...typeStyle.body,
    flex: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm + spacing.xs,
    color: colors.onSurface,
  },
  multiline: {
    minHeight: 96,
  },
  startIcon: {
    marginLeft: spacing.sm,
  },
  suffix: {
    ...typeStyle.body,
    color: colors.onSurfaceVariant,
    paddingHorizontal: spacing.sm,
  },
  iconButton: {
    padding: spacing.sm,
  },
  error: {
    ...typeStyle.caption,
    color: colors.error,
    marginTop: spacing.xs,
    marginLeft: spacing.xs,
  },
});
```

### `components/HikeHero.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, Text, View } from 'react-native';
import Card from './Card';
import Chip from './Chip';
import { difficultyColors } from '../util/difficultyStyle';
import { useTheme } from '../util/ThemeContext';
import { sizes, spacing, typeStyle } from '../util/theme';

/**
 * The brand-coloured block at the top of the confirmation and detail screens: which
 * hike this is, where it is, and how hard it is.
 *
 * Both screens use this same component on purpose. Reviewing a hike should look exactly
 * like the saved hike will look, so what you approve is what you get. The one
 * difference is the "Not saved yet" chip, which is the whole point of the review step
 * and is passed in through `flag`.
 */
export default function HikeHero({ name, location, difficulty, flag }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const difficultyPair = difficultyColors(colors, difficulty);

  return (
    <Card variant="accent">
      <View style={styles.body}>
        {flag ? (
          <Chip
            label={flag}
            container={colors.tertiaryContainer}
            onContainer={colors.onTertiaryContainer}
            style={styles.flag}
          />
        ) : null}

        <Text style={styles.name}>{name}</Text>

        <View style={styles.locationRow}>
          <MaterialIcons
            name="place"
            size={sizes.iconMd}
            color={colors.onPrimaryContainer}
          />
          <Text style={styles.location}>{location}</Text>
        </View>

        <Chip
          label={difficulty}
          icon="flag"
          container={difficultyPair.container}
          onContainer={difficultyPair.onContainer}
          style={styles.difficulty}
        />
      </View>
    </Card>
  );
}

const getStyles = (colors) => StyleSheet.create({
  body: {
    padding: spacing.lg,
  },
  flag: {
    marginBottom: spacing.sm,
  },
  name: {
    ...typeStyle.headline,
    color: colors.onPrimaryContainer,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  location: {
    ...typeStyle.body,
    flex: 1,
    color: colors.onPrimaryContainer,
    marginLeft: spacing.sm,
  },
  difficulty: {
    marginTop: spacing.md,
  },
});
```

### `components/HikeRow.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, Text, View } from 'react-native';
import Card from './Card';
import Chip from './Chip';
import { difficultyColors } from '../util/difficultyStyle';
import { formatHikeDate, formatLength } from '../util/format';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * One hike card in a list. The React Native equivalent of Android's item_hike.xml.
 *
 * The row is built as a scanning aid rather than a dump of fields: the name leads, the
 * difficulty sits opposite it as a colour-coded chip, and the three facts a hiker
 * actually picks a walk on -- where, when, how far -- follow underneath with an icon
 * each. The coloured strip down the leading edge repeats the difficulty as a shape as
 * well as a colour, so the list is still readable if the hues are hard to tell apart.
 *
 * Deliberately used by BOTH the hike list and the search results, exactly as the
 * Android adapter is shared between HikeListActivity and SearchActivity, so a hike
 * looks the same wherever it appears.
 */
export default function HikeRow({ hike, onPress }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const difficultyPair = difficultyColors(colors, hike.difficulty);

  return (
    <Card
      style={styles.card}
      onPress={onPress}
      accessibilityLabel={`${hike.name}, ${hike.location}, ${formatHikeDate(hike.date)}`}
    >
      <View style={styles.row}>
        {/* Difficulty as a colour strip. Decorative: the chip states it in words. */}
        <View style={[styles.accent, { backgroundColor: difficultyPair.container }]} />

        <View style={styles.body}>
          <View style={styles.titleRow}>
            {/* numberOfLines keeps a long hike name on one line and ellipsises it, so a
                long name cannot push the difficulty chip off the card. */}
            <Text style={styles.name} numberOfLines={1}>
              {hike.name}
            </Text>
            <Chip
              label={hike.difficulty}
              container={difficultyPair.container}
              onContainer={difficultyPair.onContainer}
              style={styles.difficulty}
            />
          </View>

          {/* Where. */}
          <View style={styles.metaRow}>
            <MaterialIcons name="place" size={sizes.iconSm} color={colors.onSurfaceVariant} />
            <Text style={styles.meta} numberOfLines={1}>
              {hike.location}
            </Text>
          </View>

          {/* When, and how far. Two facts on one line keeps the row compact. */}
          <View style={styles.metaRowTight}>
            <MaterialIcons name="event" size={sizes.iconSm} color={colors.onSurfaceVariant} />
            <Text style={styles.metaFixed} numberOfLines={1}>
              {formatHikeDate(hike.date)}
            </Text>

            <MaterialIcons
              name="straighten"
              size={sizes.iconSm}
              color={colors.onSurfaceVariant}
              style={styles.secondIcon}
            />
            <Text style={styles.meta} numberOfLines={1}>
              {formatLength(hike.length)}
            </Text>
          </View>
        </View>
      </View>
    </Card>
  );
}

const getStyles = (colors) => StyleSheet.create({
  card: {
    marginHorizontal: screenGutter,
    marginTop: spacing.sm,
  },
  row: {
    flexDirection: 'row',
  },
  // No fixed height: alignItems defaults to 'stretch', so the strip grows to whatever
  // height the text beside it ends up needing.
  accent: {
    width: sizes.accentStrip,
  },
  body: {
    flex: 1,
    padding: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    ...typeStyle.titleSmall,
    // flex: 1 makes the name take the leftover width and forces the chip to sit hard
    // against the right edge.
    flex: 1,
    color: colors.onSurface,
    marginRight: spacing.sm,
  },
  difficulty: {
    // Overrides the chip's own alignSelf so it centres against the name's line box.
    alignSelf: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  metaRowTight: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  meta: {
    ...typeStyle.caption,
    flex: 1,
    color: colors.onSurfaceVariant,
    marginLeft: spacing.sm,
  },
  // The date takes only the width it needs, so the length that follows it sits
  // immediately after rather than being pushed to the far edge.
  metaFixed: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    marginLeft: spacing.sm,
  },
  secondIcon: {
    marginLeft: spacing.md,
  },
});
```

### `components/ObservationRow.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Card from './Card';
import { formatObservationDateTime } from '../util/format';
import { useTheme } from '../util/ThemeContext';
import { fontSize, sizes, spacing, typeStyle } from '../util/theme';

/**
 * One observation card inside the hike detail screen (item_observation.xml).
 *
 * An observation is a note, so the note itself is the largest thing in the row and the
 * category/time line sits under it as supporting detail. The leading tinted disc gives
 * the list a consistent left edge to scan down.
 *
 * The row has two separate touch targets: tapping the body opens the observation for
 * editing, tapping the bin deletes it. They are separate Pressables, and the bin is a
 * full 48dp target held at the far end, so reaching for delete can never be misread as
 * a tap on the row and vice versa.
 */
export default function ObservationRow({ observation, onPress, onDelete }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  // The meta line reads "Category · Sat, 12 Jul 2025 14:30", but the category is
  // optional, so when it is unset the separator has to disappear with it rather than
  // leaving a stray middot at the start of the line.
  const timestamp = formatObservationDateTime(observation.observedAt);
  const meta = observation.category ? `${observation.category} · ${timestamp}` : timestamp;

  return (
    <Card variant="container" style={styles.card}>
      <View style={styles.row}>
        <Pressable
          style={styles.body}
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`Observation: ${observation.observation}. ${meta}. Opens for editing.`}
        >
          <View style={styles.badge}>
            <MaterialIcons
              name="visibility"
              size={sizes.iconLg}
              color={colors.onSecondaryContainer}
            />
          </View>

          <View style={styles.text}>
            <Text style={styles.observation} numberOfLines={3}>
              {observation.observation}
            </Text>
            <Text style={styles.meta}>{meta}</Text>
          </View>
        </Pressable>

        <Pressable
          style={styles.deleteButton}
          onPress={onDelete}
          accessibilityRole="button"
          accessibilityLabel={`Delete observation: ${observation.observation}`}
        >
          <MaterialIcons
            name="delete-outline"
            size={sizes.iconLg}
            color={colors.onSurfaceVariant}
          />
        </Pressable>
      </View>
    </Card>
  );
}

const getStyles = (colors) => StyleSheet.create({
  card: {
    marginTop: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
    paddingVertical: spacing.md,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    width: sizes.badge,
    height: sizes.badge,
    borderRadius: sizes.badge / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondaryContainer,
  },
  text: {
    flex: 1,
    marginLeft: spacing.md,
  },
  observation: {
    ...typeStyle.body,
    color: colors.onSurface,
  },
  meta: {
    ...typeStyle.caption,
    // A step smaller than a normal caption: this line is supporting detail under the
    // note, not a peer of it.
    fontSize: fontSize.label,
    color: colors.onSurfaceVariant,
    marginTop: spacing.xs,
  },
  deleteButton: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
```

### `components/OverflowMenu.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing, typeStyle } from '../util/theme';

/**
 * The three-dot toolbar menu, holding "Delete all hikes".
 *
 * Android gets this for free from the Activity's options menu; React Navigation has no
 * equivalent, so it is a header button plus a small positioned Modal. A Modal is used
 * rather than an absolutely positioned View because the menu has to float above the
 * list and the floating action button, and a Modal is the only reliable way to escape
 * the parent's stacking context.
 *
 * It is drawn on `surfaceContainerHigh` -- a step brighter than the page -- because
 * that is how Material 3 expresses a raised sheet in dark mode, where a shadow would be
 * invisible.
 *
 * `items` is an array of { label, onPress, destructive }.
 */
export default function OverflowMenu({ items }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [open, setOpen] = useState(false);

  // Close first, then run the action, so the menu is never left hanging over the
  // confirmation dialog the action is about to raise.
  function handlePress(item) {
    setOpen(false);
    item.onPress();
  }

  return (
    <View>
      <Pressable
        style={styles.trigger}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="More options"
      >
        <MaterialIcons name="more-vert" size={sizes.iconLg} color={colors.onSurface} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        {/* Tapping anywhere outside dismisses, the way a real overflow menu does. */}
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <View style={styles.menu}>
            {items.map((item) => (
              <Pressable
                key={item.label}
                style={styles.item}
                onPress={() => handlePress(item)}
                accessibilityRole="menuitem"
              >
                <Text style={[styles.itemText, item.destructive && styles.destructive]}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  trigger: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backdrop: {
    flex: 1,
  },
  // Pinned to the top right, roughly under the header button that opened it.
  menu: {
    position: 'absolute',
    top: spacing.xxl + spacing.sm,
    right: spacing.sm,
    minWidth: 200,
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    overflow: 'hidden',
  },
  item: {
    justifyContent: 'center',
    minHeight: sizes.touchTarget,
    paddingHorizontal: spacing.md,
  },
  itemText: {
    ...typeStyle.body,
    color: colors.onSurface,
  },
  destructive: {
    color: colors.error,
  },
});
```

### `components/ParkingChoice.js` (javascript)

```javascript
import { Pressable, StyleSheet, Text, View } from 'react-native';
import FieldLabel from './FieldLabel';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing, typeStyle } from '../util/theme';

/**
 * The "Parking available?" Yes / No choice -- Android's RadioGroup.
 *
 * Nothing is preselected on purpose. Yes and No are equally likely answers, so a
 * default would simply be submitted without being read, and the app would record
 * parking information the user never actually gave.
 *
 * Android has no setError() for a RadioGroup, so AddHikeActivity.markParkingError turns
 * the group's label red and swaps its text for the message. The same effect is
 * reproduced here: the label goes red and becomes the error, and both segments pick up
 * a red outline.
 */
export default function ParkingChoice({ label, value, onChange, error }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const hasError = Boolean(error);

  return (
    <View style={styles.container}>
      <FieldLabel required={!hasError} error={hasError}>
        {hasError ? error : label}
      </FieldLabel>

      <View style={styles.row}>
        <Option
          label="Yes"
          selected={value === true}
          onPress={() => onChange(true)}
          hasError={hasError}
          styles={styles}
        />
        <Option
          label="No"
          selected={value === false}
          onPress={() => onChange(false)}
          hasError={hasError}
          styles={styles}
        />
      </View>
    </View>
  );
}

/**
 * One of the two segments. A filled pill reads more clearly than a small radio dot on a
 * phone screen, and `accessibilityState.checked` keeps the radio semantics for screen
 * readers.
 */
function Option({ label, selected, onPress, hasError, styles }) {
  return (
    <Pressable
      style={[styles.option, selected && styles.optionSelected, hasError && styles.optionError]}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
    >
      <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{label}</Text>
    </Pressable>
  );
}

const getStyles = (colors) => StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    marginTop: spacing.xs,
    gap: spacing.sm,
  },
  option: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizes.touchTarget,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.pill,
  },
  optionSelected: {
    backgroundColor: colors.secondaryContainer,
    borderColor: colors.secondaryContainer,
  },
  optionError: {
    borderColor: colors.error,
  },
  optionText: {
    ...typeStyle.body,
    color: colors.onSurfaceVariant,
  },
  optionTextSelected: {
    color: colors.onSecondaryContainer,
    fontWeight: '700',
  },
});
```

### `components/PickerField.js` (javascript)

```javascript
import { Picker } from '@react-native-picker/picker';
import { StyleSheet, View } from 'react-native';
import FieldLabel from './FieldLabel';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing } from '../util/theme';

/**
 * A labelled dropdown, the equivalent of a Spinner styled with Widget.MHike.Spinner.
 *
 * Used wherever the value comes from a fixed set -- difficulty, terrain, group size,
 * observation category, theme. Choosing a picker over a text box is a graded design
 * decision ("minimise typing"): the user cannot mistype it, and it cannot produce a
 * value the database does not expect.
 *
 * The box is drawn to match the outlined text fields around it, so a form made of both
 * reads as one column of controls rather than two different kinds of widget.
 *
 * `options` is an array of { label, value }.
 */
export default function PickerField({ label, selectedValue, onValueChange, options }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <View style={styles.container}>
      <FieldLabel>{label}</FieldLabel>

      {/* The border lives on a wrapper View: the native picker draws its own background
          and will not take a border radius directly on Android. */}
      <View style={styles.pickerBox}>
        <Picker
          selectedValue={selectedValue}
          onValueChange={onValueChange}
          dropdownIconColor={colors.onSurfaceVariant}
          style={styles.picker}
        >
          {options.map((option) => (
            <Picker.Item
              key={String(option.value)}
              label={option.label}
              value={option.value}
              color={colors.onSurface}
              style={styles.item}
            />
          ))}
        </Picker>
      </View>
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  pickerBox: {
    justifyContent: 'center',
    minHeight: sizes.touchTarget,
    marginTop: spacing.xs,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  picker: {
    color: colors.onSurface,
  },
  // Styles the dropdown list itself, which is drawn outside the wrapper above and so
  // does not inherit its background.
  item: {
    backgroundColor: colors.surfaceContainerHigh,
    color: colors.onSurface,
  },
});
```

### `components/ReadOnlyField.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import FieldLabel from './FieldLabel';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing, typeStyle } from '../util/theme';

/**
 * A field that looks like a text input but cannot be typed into -- tapping it opens a
 * picker instead. Used for the hike date, the estimated duration, the observation
 * timestamp and the two search date bounds.
 *
 * Making these non-typeable is deliberate. A date typed by hand could arrive in any
 * format, and the whole date-range search depends on every stored date being exactly
 * ISO yyyy-MM-dd. Forcing the value to come from a picker makes a malformed date
 * impossible rather than merely unlikely.
 *
 * The trailing icon names the picker that will open (a calendar for a date, a clock for
 * a duration), which is the same signal Android's endIconDrawable gives.
 */
export default function ReadOnlyField({
  label,
  value,
  placeholder,
  onPress,
  error,
  required = false,
  compact = false,
  icon = 'event',
}) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const hasValue = Boolean(value);

  return (
    <View style={[styles.container, compact && styles.compact]}>
      <FieldLabel required={required}>{label}</FieldLabel>

      {/* The whole field is the touch target, not just the trailing icon, so the field
          behaves the way a user expects a date box to behave. */}
      <Pressable
        style={[styles.field, error && styles.fieldError]}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${label}. ${hasValue ? value : 'Not set'}. Opens a picker.`}
      >
        <Text style={[styles.value, !hasValue && styles.placeholder]} numberOfLines={1}>
          {hasValue ? value : placeholder}
        </Text>
        <MaterialIcons name={icon} size={sizes.iconMd} color={colors.onSurfaceVariant} />
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  compact: {
    flex: 1,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizes.touchTarget,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },
  fieldError: {
    borderColor: colors.error,
    borderWidth: 2,
  },
  value: {
    ...typeStyle.body,
    flex: 1,
    color: colors.onSurface,
    marginRight: spacing.sm,
  },
  placeholder: {
    color: colors.onSurfaceVariant,
  },
  error: {
    ...typeStyle.caption,
    color: colors.error,
    marginTop: spacing.xs,
    marginLeft: spacing.xs,
  },
});
```

### `components/SectionHeader.js` (javascript)

```javascript
import { StyleSheet, Text } from 'react-native';
import { useTheme } from '../util/ThemeContext';
import { spacing, typeStyle } from '../util/theme';

/**
 * The small caps header introducing a group of related fields
 * (Widget.MHike.SectionHeader).
 *
 * Every long screen in the app is broken into labelled groups rather than one unbroken
 * column of fields: eleven inputs in a row is intimidating and hard to proof-read. This
 * is the label that names each group, and it is drawn in the brand colour so the groups
 * are findable when scrolling quickly.
 */
export default function SectionHeader({ children, style }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return <Text style={[styles.header, style]}>{children}</Text>;
}

const getStyles = (colors) => StyleSheet.create({
  header: {
    ...typeStyle.overline,
    color: colors.primary,
    marginLeft: spacing.xs,
    marginBottom: spacing.sm,
  },
});
```

### `components/StatTile.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, Text, View } from 'react-native';
import Card from './Card';
import FieldLabel from './FieldLabel';
import { useTheme } from '../util/ThemeContext';
import { sizes, spacing, typeStyle } from '../util/theme';

/**
 * One tile in the "At a glance" grid on the confirmation and detail screens.
 *
 * The old version of those screens was ten label/value pairs stacked in a column, which
 * reads as a database dump. The four numbers a hiker actually checks before setting off
 * -- when, how far, how long, how many -- are pulled out into a 2x2 grid of these, each
 * led by its icon so the grid can be read without reading the labels.
 *
 * `flex: 1` on the tile is what makes two of them share a row evenly.
 */
export default function StatTile({ icon, label, value, style }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  return (
    <Card style={[styles.tile, style]}>
      <View style={styles.body}>
        <MaterialIcons name={icon} size={sizes.iconMd} color={colors.primary} />
        <FieldLabel style={styles.label}>{label}</FieldLabel>
        <Text style={styles.value}>{value}</Text>
      </View>
    </Card>
  );
}

const getStyles = (colors) => StyleSheet.create({
  tile: {
    flex: 1,
  },
  body: {
    padding: spacing.md,
  },
  label: {
    marginTop: spacing.sm,
  },
  value: {
    ...typeStyle.body,
    color: colors.onSurface,
    marginTop: spacing.xs,
  },
});
```

### `components/TimePickerModal.js` (javascript)

```javascript
import { Picker } from '@react-native-picker/picker';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Dialog from './Dialog';
import FieldLabel from './FieldLabel';
import { useTheme } from '../util/ThemeContext';
import { radius, sizes, spacing, typeStyle } from '../util/theme';

/**
 * An hour / minute picker, drawn in a dialog centred on the screen.
 *
 * The second half of the observation timestamp chain: DatePickerModal picks the day,
 * this picks the time on it.
 *
 * It exists for the same reason as DatePickerModal -- the native Android
 * TimePickerDialog is positioned by the OS and lands against the navigation bar under
 * the edge-to-edge window layout -- and it is built out of the same two wheels as
 * DurationPickerModal, so "set a time" and "set a duration" behave identically.
 *
 * The wheels hold their own draft state, so scrolling them and then pressing Cancel
 * leaves the field's value untouched.
 */

const HOURS = Array.from({ length: 24 }, (unused, index) => index);
const MINUTES = Array.from({ length: 60 }, (unused, index) => index);

/** Two digits, so the wheel and the header read 09:05 rather than 9:5. */
function pad2(value) {
  return value < 10 ? `0${value}` : String(value);
}

export default function TimePickerModal({ visible, value, onCancel, onConfirm }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);

  // Held in a ref for the same reason as in DatePickerModal: callers pass a freshly
  // built Date while nothing is set, so depending on the prop would reseed forever.
  const valueRef = useRef(value);
  valueRef.current = value;

  // Reseed from the current value each time the dialog opens, so it always starts on
  // the time the field is showing rather than wherever it was left before.
  useEffect(() => {
    if (visible) {
      const seed = valueRef.current || new Date();
      setHours(seed.getHours());
      setMinutes(seed.getMinutes());
    }
  }, [visible]);

  return (
    <Dialog visible={visible} onDismiss={onCancel}>
      <View style={styles.header}>
        <Text style={styles.headerLabel}>Select time</Text>
        <Text style={styles.headerValue}>{`${pad2(hours)}:${pad2(minutes)}`}</Text>
      </View>

      <View style={styles.body}>
        <View style={styles.wheelRow}>
          <View style={styles.wheelColumn}>
            <FieldLabel>Hour</FieldLabel>
            <View style={styles.wheelBox}>
              <Picker selectedValue={hours} onValueChange={setHours} style={styles.wheel}>
                {HOURS.map((hour) => (
                  <Picker.Item
                    key={hour}
                    label={pad2(hour)}
                    value={hour}
                    color={colors.onSurface}
                  />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.wheelColumn}>
            <FieldLabel>Minute</FieldLabel>
            <View style={styles.wheelBox}>
              <Picker selectedValue={minutes} onValueChange={setMinutes} style={styles.wheel}>
                {MINUTES.map((minute) => (
                  <Picker.Item
                    key={minute}
                    label={pad2(minute)}
                    value={minute}
                    color={colors.onSurface}
                  />
                ))}
              </Picker>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable style={styles.actionButton} onPress={onCancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
          <Pressable
            style={styles.actionButton}
            onPress={() => onConfirm({ hours, minutes })}
          >
            <Text style={styles.confirmText}>OK</Text>
          </Pressable>
        </View>
      </View>
    </Dialog>
  );
}

const getStyles = (colors) => StyleSheet.create({
  header: {
    backgroundColor: colors.primaryContainer,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerLabel: {
    ...typeStyle.overline,
    color: colors.onPrimaryContainer,
  },
  headerValue: {
    ...typeStyle.display,
    color: colors.onPrimaryContainer,
    marginTop: spacing.xs,
  },
  body: {
    padding: spacing.md,
  },
  wheelRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  wheelColumn: {
    flex: 1,
  },
  wheelBox: {
    marginTop: spacing.xs,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  wheel: {
    color: colors.onSurface,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing.md,
  },
  actionButton: {
    justifyContent: 'center',
    minHeight: sizes.touchTarget,
    paddingHorizontal: spacing.md,
    marginLeft: spacing.sm,
  },
  cancelText: {
    ...typeStyle.caption,
    fontWeight: '700',
    color: colors.onSurfaceVariant,
  },
  confirmText: {
    ...typeStyle.caption,
    fontWeight: '700',
    color: colors.primary,
  },
});
```

### `screens/AboutScreen.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Card from '../components/Card';
import Chip from '../components/Chip';
import SectionHeader from '../components/SectionHeader';
import { DATABASE_NAME, SCHEMA_VERSION } from '../db/database';
import { useTheme } from '../util/ThemeContext';
import { fontSize, screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * Static information about the app, matching AboutActivity on Android.
 *
 * It leads with the app's identity in a brand-coloured hero, then answers "what can I
 * actually do with this?" as a short scannable list rather than a paragraph, and closes
 * with the module note.
 *
 * The database name and schema version are imported rather than typed out, so this
 * screen cannot drift out of date if the schema is ever bumped -- the same reason the
 * Android screen reads its version number from BuildConfig.
 */

/** The feature list, as data, so the rows below cannot drift apart from each other. */
const FEATURES = [
  { icon: 'terrain', text: 'Record a hike with full validation and a review step before saving.' },
  { icon: 'visibility', text: 'Add observations to a hike as you walk it.' },
  { icon: 'search', text: 'Search by name, location, length range and date range.' },
  { icon: 'shield', text: 'Works completely offline. Nothing leaves the device.' },
];

export default function AboutScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* ===== Identity ===== */}
      <Card variant="accent">
        <View style={styles.hero}>
          <MaterialIcons
            name="terrain"
            size={sizes.emptyArt - spacing.md * 2}
            color={colors.onPrimaryContainer}
          />
          <Text style={styles.appName}>M-Hike</Text>
          <Text style={styles.tagline}>Plan a walk. Record what you see.</Text>
          <Chip
            label="React Native prototype"
            container={colors.surface}
            onContainer={colors.onSurface}
            style={styles.versionChip}
          />
        </View>
      </Card>

      <Text style={styles.body}>
        M-Hike records planned hikes and the observations made during them. This is the
        cross-platform prototype, built with Expo and expo-sqlite. It stores its data on
        the device only -- there is no account, no network access and no cloud service.
      </Text>

      {/* ===== What it does ===== */}
      <SectionHeader style={styles.section}>What it does</SectionHeader>

      <Card style={styles.card}>
        {FEATURES.map((feature, index) => (
          <View
            key={feature.icon}
            style={[styles.featureRow, index > 0 && styles.featureRowLater]}
          >
            <MaterialIcons name={feature.icon} size={sizes.iconLg} color={colors.primary} />
            <Text style={styles.featureText}>{feature.text}</Text>
          </View>
        ))}
      </Card>

      {/* ===== Storage ===== */}
      <SectionHeader style={styles.section}>Storage</SectionHeader>

      <Card style={styles.card}>
        <Text style={styles.cardBody}>
          {`Local SQLite database "${DATABASE_NAME}", schema version ${SCHEMA_VERSION}. `}
          Hikes survive closing and reopening the app. Deleting a hike also deletes its
          observations, through a foreign key with ON DELETE CASCADE.
        </Text>
      </Card>

      <Text style={styles.module}>
        University of Greenwich, COMP1786 Mobile Application Design and Development.
        Coursework 1, cross-platform features (e) and (f).
      </Text>
    </ScrollView>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: screenGutter,
    paddingBottom: spacing.lg,
  },
  hero: {
    alignItems: 'center',
    padding: spacing.lg,
  },
  appName: {
    ...typeStyle.display,
    color: colors.onPrimaryContainer,
    marginTop: spacing.sm,
  },
  tagline: {
    ...typeStyle.body,
    color: colors.onPrimaryContainer,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  versionChip: {
    marginTop: spacing.md,
  },
  body: {
    ...typeStyle.body,
    color: colors.onSurface,
    marginTop: spacing.lg,
  },
  section: {
    marginTop: spacing.lg,
  },
  card: {
    padding: spacing.md,
  },
  cardBody: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  featureRowLater: {
    marginTop: spacing.md,
  },
  featureText: {
    ...typeStyle.caption,
    flex: 1,
    color: colors.onSurfaceVariant,
    marginLeft: spacing.md,
  },
  module: {
    ...typeStyle.caption,
    fontSize: fontSize.label,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
```

### `screens/AddHikeScreen.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import * as Location from 'expo-location';
import { useLayoutEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import ActionBar from '../components/ActionBar';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import DatePickerModal from '../components/DatePickerModal';
import Divider from '../components/Divider';
import DurationPickerModal from '../components/DurationPickerModal';
import FormField from '../components/FormField';
import ParkingChoice from '../components/ParkingChoice';
import PickerField from '../components/PickerField';
import ReadOnlyField from '../components/ReadOnlyField';
import SectionHeader from '../components/SectionHeader';
import {
  DIFFICULTY_LEVELS,
  GROUP_SIZE_OPTIONS,
  TERRAIN_TYPES,
  emptyHikeForm,
  formToHike,
  hikeToForm,
} from '../model/hike';
import { isValid, validateHike } from '../model/validation';
import { formatDuration, formatHikeDate, parseIsoDate, toIsoDate } from '../util/format';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, sizes, spacing } from '../util/theme';

/**
 * Feature (a)/(e): the hike entry form.
 *
 * One screen serves both adding and editing. When it is opened with a `hike` route
 * param it pre-fills every field and remembers that hike's id; without one it starts
 * blank. That is why the toolbar title is computed rather than fixed.
 *
 * Eleven fields in one unbroken column is intimidating and hard to proof-read, so the
 * form is grouped into four labelled cards that follow the order a walk is actually
 * planned: where and when, the route itself, who is going, then any notes. The Review
 * button is pinned below the scrolling area so it stays reachable with the keyboard
 * open and never has to be hunted for at the bottom of a long scroll.
 *
 * This screen holds the entered values in its own state and NOTHING here touches the
 * database. Pressing "Review" only validates and pushes the confirmation screen on top
 * of this one -- so when the user comes back with "Go back and edit", this screen is
 * still mounted and every value is still exactly where they left it.
 */
export default function AddHikeScreen({ navigation, route }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const editingHike = route.params?.hike ?? null;

  const [form, setForm] = useState(() =>
    editingHike ? hikeToForm(editingHike) : emptyHikeForm(),
  );
  const [errors, setErrors] = useState({});
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showDurationPicker, setShowDurationPicker] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  async function handleAutoLocation() {
    setIsLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Allow location access to use GPS autofill.');
        setIsLocating(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });

      const addresses = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (addresses && addresses.length > 0) {
        const address = addresses[0];
        // Formatting to be the most precise human-readable street address possible
        let addressText = '';
        if (address.formattedAddress) {
          addressText = address.formattedAddress;
        } else {
          addressText = [address.streetNumber, address.street, address.city, address.region]
            .filter(Boolean)
            .join(' ');
        }
        updateField('location', addressText.trim());
      }
    } catch (e) {
      Alert.alert('Location Error', String(e.message ?? e));
    } finally {
      setIsLocating(false);
    }
  }

  /**
   * The id of the hike being edited, captured once in a ref.
   *
   * On Android this is what onSaveInstanceState persists across a rotation. The reason
   * matters more than the mechanism: if this id were ever lost, saving would insert a
   * brand new row instead of updating, and editing a hike would silently duplicate it.
   * A ref is read from the route param on first render and then never reassigned.
   */
  const editingIdRef = useRef(editingHike ? editingHike.id : null);

  useLayoutEffect(() => {
    navigation.setOptions({ title: editingHike ? 'Edit Hike' : 'New Hike' });
  }, [navigation, editingHike]);

  /**
   * Updates one field and clears its error once it becomes valid.
   *
   * Validation is re-run only for the field that changed, and only when that field was
   * already flagged. A field the user has not reached yet is never marked red before
   * they have pressed Review -- errors appear on demand and disappear on their own.
   */
  function updateField(field, value) {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);

    if (errors[field]) {
      const freshErrors = validateHike(nextForm);
      const nextErrors = { ...errors };
      if (freshErrors[field]) {
        nextErrors[field] = freshErrors[field];
      } else {
        delete nextErrors[field];
      }
      setErrors(nextErrors);
    }
  }

  /**
   * Validates everything, then moves on. Because validateHike returns a map of every
   * failure, all bad fields light up together in one pass rather than the user fixing
   * one, pressing Review, and being shown the next.
   */
  function handleReview() {
    const foundErrors = validateHike(form);
    setErrors(foundErrors);

    if (!isValid(foundErrors)) {
      return;
    }

    const hike = { ...formToHike(form), id: editingIdRef.current };
    navigation.navigate('ConfirmHike', { hike });
  }

  function handleDateConfirm(selectedDate) {
    setShowDatePicker(false);
    // Stored ISO immediately; the display formatting happens only when rendering.
    updateField('date', toIsoDate(selectedDate));
  }

  return (
    <View style={styles.screen}>
      {/* keyboardShouldPersistTaps lets a picker or button be tapped directly while the
          keyboard is open, instead of the first tap only dismissing the keyboard. */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* ==================== Where and when ==================== */}
        <SectionHeader>Where and when</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Name"
            required
            value={form.name}
            onChangeText={(text) => updateField('name', text)}
            error={errors.name}
            placeholder="e.g. Ben Nevis"
            autoCapitalize="words"
          />

          <FormField
            label="Location"
            required
            startIcon="place"
            value={form.location}
            onChangeText={(text) => updateField('location', text)}
            error={errors.location}
            placeholder="e.g. Fort William"
            autoCapitalize="words"
            // Feature (g): fills the field from GPS instead of making the user type it.
            rightElement={
              <Pressable
                style={styles.trailingButton}
                onPress={handleAutoLocation}
                accessibilityRole="button"
                accessibilityLabel="Use my current location"
              >
                {isLocating ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <MaterialIcons
                    name="my-location"
                    size={sizes.iconMd}
                    color={colors.primary}
                  />
                )}
              </Pressable>
            }
          />

          <ReadOnlyField
            label="Date"
            required
            icon="event"
            value={form.date ? formatHikeDate(form.date) : null}
            placeholder="Tap to pick a date"
            onPress={() => setShowDatePicker(true)}
            error={errors.date}
          />
        </Card>

        {/* ==================== The route ==================== */}
        <SectionHeader style={styles.laterSection}>The route</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Length"
            required
            startIcon="straighten"
            suffix="km"
            value={form.lengthText}
            onChangeText={(text) => updateField('lengthText', text)}
            error={errors.lengthText}
            placeholder="e.g. 12.5"
            keyboardType="decimal-pad"
          />

          {/* Difficulty and terrain are constrained values, so pickers rather than free
              text: the user cannot mistype them and cannot produce a value the database
              does not expect. */}
          <PickerField
            label="Difficulty"
            selectedValue={form.difficulty}
            onValueChange={(value) => updateField('difficulty', value)}
            options={DIFFICULTY_LEVELS.map((level) => ({ label: level, value: level }))}
          />

          <PickerField
            label="Terrain type"
            selectedValue={form.terrainType}
            onValueChange={(value) => updateField('terrainType', value)}
            options={TERRAIN_TYPES.map((terrain) => ({ label: terrain, value: terrain }))}
          />

          <ReadOnlyField
            label="Estimated duration"
            icon="schedule"
            // 0 means "not set", so the placeholder shows instead of a meaningless
            // 0h 00m.
            value={
              form.estimatedDurationMins > 0 ? formatDuration(form.estimatedDurationMins) : null
            }
            placeholder="Tap to set hours and minutes"
            onPress={() => setShowDurationPicker(true)}
          />
        </Card>

        {/* ==================== The group ==================== */}
        <SectionHeader style={styles.laterSection}>The group</SectionHeader>

        <Card style={styles.group}>
          <ParkingChoice
            label="Parking available?"
            value={form.parkingAvailable}
            onChange={(value) => updateField('parkingAvailable', value)}
            error={errors.parkingAvailable}
          />

          <Divider style={styles.groupDivider} />

          <PickerField
            label="Group size"
            selectedValue={form.groupSize}
            onValueChange={(value) => updateField('groupSize', value)}
            options={GROUP_SIZE_OPTIONS.map((size) => ({ label: String(size), value: size }))}
          />
        </Card>

        {/* ==================== Notes ==================== */}
        <SectionHeader style={styles.laterSection}>Notes</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Description"
            value={form.description}
            onChangeText={(text) => updateField('description', text)}
            placeholder="Optional notes about this hike"
            multiline
          />
        </Card>
      </ScrollView>

      {/* "Review", not "Save" -- the button's label has to tell the truth about what it
          does, and nothing is written until the confirmation screen. */}
      <ActionBar>
        <AppButton label="Review" icon="check-circle" onPress={handleReview} />
      </ActionBar>

      <DatePickerModal
        visible={showDatePicker}
        title="Hike date"
        // Seeded with the already-chosen date so reopening the picker starts where the
        // user left it, and with today when nothing has been chosen yet.
        value={(form.date && parseIsoDate(form.date)) || new Date()}
        onCancel={() => setShowDatePicker(false)}
        onConfirm={handleDateConfirm}
      />

      <DurationPickerModal
        visible={showDurationPicker}
        totalMinutes={form.estimatedDurationMins}
        onCancel={() => setShowDurationPicker(false)}
        onConfirm={(totalMinutes) => {
          setShowDurationPicker(false);
          updateField('estimatedDurationMins', totalMinutes);
        }}
      />
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: screenGutter,
    paddingBottom: spacing.md,
  },
  // Every field carries its own 16dp bottom margin, so the card's bottom padding is
  // dropped to zero to keep the gaps inside the card even.
  group: {
    padding: spacing.md,
    paddingBottom: 0,
  },
  // Sections after the first need air above them to read as a new group.
  laterSection: {
    marginTop: spacing.lg,
  },
  // Cancels the top half of the divider's own margin, because the field above it has
  // already contributed 16dp -- otherwise the rule sits closer to the control below.
  groupDivider: {
    marginTop: 0,
  },
  trailingButton: {
    padding: spacing.sm,
  },
});
```

### `screens/AddObservationScreen.js` (javascript)

```javascript
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import ActionBar from '../components/ActionBar';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import DatePickerModal from '../components/DatePickerModal';
import FormField from '../components/FormField';
import PickerField from '../components/PickerField';
import ReadOnlyField from '../components/ReadOnlyField';
import SectionHeader from '../components/SectionHeader';
import TimePickerModal from '../components/TimePickerModal';
import { getHikeById } from '../db/hikeRepository';
import { insertObservation, updateObservation } from '../db/observationRepository';
import { useAuth } from '../util/AuthContext';
import {
  NO_CATEGORY,
  NO_CATEGORY_LABEL,
  OBSERVATION_CATEGORIES,
  emptyObservationForm,
  formToObservation,
  observationToForm,
} from '../model/observation';
import { isValid, validateObservation } from '../model/validation';
import { formatObservationDateTime, parseIsoDateTime, toIsoDateTime } from '../util/format';
import { showToast } from '../util/toast';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, spacing } from '../util/theme';

/**
 * Feature (c): the observation add/edit form.
 *
 * Same grammar as the hike form -- labelled card groups, a pinned Save button -- so a
 * user who has filled in one already knows how this one behaves. The observation text
 * leads because it is the required field; the time is pre-filled with "now" so the
 * common case needs no input at all.
 *
 * Unlike the hike form there is no separate confirmation step: an observation is a
 * short note taken in the field, and the coursework asks for it to be quick to record.
 * Saving writes straight to the database and returns to the detail screen.
 */
export default function AddObservationScreen({ navigation, route }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { user } = useAuth();
  const { hikeId, observation: editingObservation } = route.params;

  /**
   * An observation is only ever reachable through its hike, so before this form is
   * usable the parent is fetched with the ownership-checked getHikeById. A null answer
   * means the hike was deleted or belongs to another account, and the screen closes
   * itself rather than offering to attach a note to something that is not there.
   *
   * This runs once on mount, before anything can be typed; the repository re-checks on
   * the way in to the write as well, so a hike deleted while this form is open still
   * cannot be written to.
   */
  useEffect(() => {
    if (!getHikeById(hikeId, user.id)) {
      showToast('That hike is no longer available');
      navigation.goBack();
    }
  }, [hikeId, user.id, navigation]);

  const [form, setForm] = useState(() =>
    editingObservation ? observationToForm(editingObservation) : emptyObservationForm(hikeId),
  );
  const [errors, setErrors] = useState({});

  /**
   * Which half of the chained picker is currently open: null, 'date' or 'time'.
   *
   * An observation is stamped with a day AND a time, and neither dialog can capture
   * both, so the date one is shown first and the time one opens as soon as it closes --
   * the same two-step flow the Android app runs with its DatePickerDialog followed by
   * its TimePickerDialog.
   */
  const [pickerMode, setPickerMode] = useState(null);

  // The half-built date between the two steps. A ref, not state, because changing it
  // must not trigger a re-render mid-flow.
  const draftDateRef = useRef(null);

  // Same reasoning as the hike form: losing this id would turn an edit into a new row.
  const editingIdRef = useRef(editingObservation ? editingObservation.id : null);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: editingObservation ? 'Edit Observation' : 'New Observation',
    });
  }, [navigation, editingObservation]);

  function updateField(field, value) {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);

    if (errors[field]) {
      const freshErrors = validateObservation(nextForm);
      const nextErrors = { ...errors };
      if (freshErrors[field]) {
        nextErrors[field] = freshErrors[field];
      } else {
        delete nextErrors[field];
      }
      setErrors(nextErrors);
    }
  }

  function openTimePicker() {
    // Start from the value the field is already showing, falling back to now if the
    // stored text could not be parsed.
    draftDateRef.current = parseIsoDateTime(form.observedAt) || new Date();
    setPickerMode('date');
  }

  /**
   * Cancelling either step abandons the whole change and leaves the stored value alone
   * -- a half-applied timestamp would be worse than no change at all.
   */
  function cancelPicker() {
    setPickerMode(null);
  }

  /**
   * Step one: keep the chosen day, carry the existing hours and minutes across, then
   * hand straight on to the time dialog.
   */
  function handleDateConfirm(selected) {
    const base = draftDateRef.current || new Date();
    draftDateRef.current = new Date(
      selected.getFullYear(),
      selected.getMonth(),
      selected.getDate(),
      base.getHours(),
      base.getMinutes(),
    );
    setPickerMode('time');
  }

  /** Step two: keep the day chosen above and apply the time on top of it. */
  function handleTimeConfirm({ hours, minutes }) {
    const base = draftDateRef.current || new Date();
    const merged = new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate(),
      hours,
      minutes,
    );
    setPickerMode(null);
    updateField('observedAt', toIsoDateTime(merged));
  }

  function handleSave() {
    const foundErrors = validateObservation(form);
    setErrors(foundErrors);

    if (!isValid(foundErrors)) {
      return;
    }

    try {
      const observation = { ...formToObservation(form), id: editingIdRef.current };

      // Both calls check the parent hike's owner before touching the table, and report
      // a refusal as -1 / 0 rows. Treating that as an error rather than ignoring it is
      // what stops the screen saying "saved" when nothing was written.
      const written =
        observation.id === null || observation.id === undefined
          ? insertObservation(observation, user.id)
          : updateObservation(observation, user.id);

      if (written <= 0) {
        throw new Error('That hike is no longer available.');
      }

      showToast('Observation saved');
      // The detail screen reloads its observations on focus, so going back is enough.
      navigation.goBack();
    } catch (error) {
      Alert.alert('Could not save observation', String(error.message ?? error));
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* ==================== What you saw ==================== */}
        <SectionHeader>What you saw</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Observation"
            required
            value={form.observation}
            onChangeText={(text) => updateField('observation', text)}
            error={errors.observation}
            placeholder="What did you see?"
            multiline
          />
        </Card>

        {/* ==================== When, and what kind ==================== */}
        <SectionHeader style={styles.laterSection}>When, and what kind</SectionHeader>

        <Card style={styles.group}>
          {/* Pre-filled with the current date and time, so a user recording something
              they are looking at right now can save without touching this field. */}
          <ReadOnlyField
            label="Time"
            required
            icon="schedule"
            value={formatObservationDateTime(form.observedAt)}
            placeholder="Tap to set"
            onPress={openTimePicker}
          />

          <PickerField
            label="Category"
            selectedValue={form.category}
            onValueChange={(value) => updateField('category', value)}
            options={[
              { label: NO_CATEGORY_LABEL, value: NO_CATEGORY },
              ...OBSERVATION_CATEGORIES.map((category) => ({
                label: category,
                value: category,
              })),
            ]}
          />
        </Card>

        {/* ==================== Notes ==================== */}
        <SectionHeader style={styles.laterSection}>Notes</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Comments"
            value={form.comments}
            onChangeText={(text) => updateField('comments', text)}
            placeholder="Optional extra detail"
            multiline
          />
        </Card>
      </ScrollView>

      <ActionBar>
        <AppButton label="Save observation" icon="check-circle" onPress={handleSave} />
      </ActionBar>

      <DatePickerModal
        visible={pickerMode === 'date'}
        title="Observation date"
        value={draftDateRef.current || new Date()}
        onCancel={cancelPicker}
        onConfirm={handleDateConfirm}
      />

      <TimePickerModal
        visible={pickerMode === 'time'}
        value={draftDateRef.current || new Date()}
        onCancel={cancelPicker}
        onConfirm={handleTimeConfirm}
      />
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: screenGutter,
    paddingBottom: spacing.md,
  },
  // Each field carries its own bottom margin, so the card drops its bottom padding to
  // keep the internal gaps even.
  group: {
    padding: spacing.md,
    paddingBottom: 0,
  },
  laterSection: {
    marginTop: spacing.lg,
  },
});
```

### `screens/ChangePasswordScreen.js` (javascript)

```javascript
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import ActionBar from '../components/ActionBar';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import FormField from '../components/FormField';
import SectionHeader from '../components/SectionHeader';
import { changePassword } from '../db/userRepository';
import { isValid, validatePasswordChange } from '../model/validation';
import { useAuth } from '../util/AuthContext';
import { showToast } from '../util/toast';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * Change the signed-in user's password.
 *
 * The current password is required, and it is checked against the stored one rather than
 * taken on trust. That is what stops someone who picks up an unlocked phone from locking
 * the real owner out of their own account.
 *
 * The new password goes through the same shared validators as Register, so the rules
 * cannot drift between the two screens.
 */
export default function ChangePasswordScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { user } = useAuth();

  const [form, setForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  function updateField(field, value) {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);

    if (errors[field]) {
      const fresh = validatePasswordChange(nextForm);
      setErrors((previous) => {
        const next = { ...previous };
        if (fresh[field]) {
          next[field] = fresh[field];
        } else {
          delete next[field];
        }
        return next;
      });
    }
  }

  async function handleSave() {
    if (busy) return;

    const foundErrors = validatePasswordChange(form);
    setErrors(foundErrors);
    if (!isValid(foundErrors)) {
      return;
    }

    setBusy(true);
    try {
      const ok = changePassword(user.id, form.oldPassword, form.newPassword);

      if (!ok) {
        // The only way this fails after validation is a wrong current password, so the
        // error goes on that field rather than in a popup.
        setErrors({ oldPassword: 'That is not your current password' });
        return;
      }

      // The session survives on purpose: the user proved they know both passwords, so
      // forcing them to log in again would be friction with no security benefit. No
      // password material is held in the session, so there is nothing stale to refresh.
      showToast('Password changed');
      navigation.goBack();
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <SectionHeader>Confirm it is you</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Current password"
            required
            secure
            textContentType="password"
            value={form.oldPassword}
            onChangeText={(text) => updateField('oldPassword', text)}
            error={errors.oldPassword}
            placeholder="Your password right now"
          />
        </Card>

        <SectionHeader style={styles.laterSection}>Choose a new one</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="New password"
            required
            secure
            textContentType="newPassword"
            value={form.newPassword}
            onChangeText={(text) => updateField('newPassword', text)}
            error={errors.newPassword}
            placeholder="At least 8 characters"
          />

          <FormField
            label="Confirm new password"
            required
            secure
            textContentType="newPassword"
            value={form.confirmPassword}
            onChangeText={(text) => updateField('confirmPassword', text)}
            error={errors.confirmPassword}
            placeholder="Type it again"
          />
        </Card>

        <Text style={styles.note}>
          Your current password has to be correct before a new one can be saved.
        </Text>
      </ScrollView>

      <ActionBar>
        {busy ? (
          <View style={styles.busy}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.busyText}>Updating...</Text>
          </View>
        ) : (
          <AppButton label="Change password" icon="lock" onPress={handleSave} />
        )}
      </ActionBar>
    </KeyboardAvoidingView>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: screenGutter,
    paddingBottom: spacing.md,
  },
  // Each field carries its own bottom margin, so the card drops its bottom padding.
  group: {
    padding: spacing.md,
    paddingBottom: 0,
  },
  laterSection: {
    marginTop: spacing.lg,
  },
  note: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    marginTop: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  busy: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizes.buttonHeight,
  },
  busyText: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    marginLeft: spacing.sm,
  },
});
```

### `screens/ConfirmHikeScreen.js` (javascript)

```javascript
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import ActionBar from '../components/ActionBar';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import DetailRow from '../components/DetailRow';
import Divider from '../components/Divider';
import HikeHero from '../components/HikeHero';
import SectionHeader from '../components/SectionHeader';
import StatTile from '../components/StatTile';
import { insertHike, updateHike } from '../db/hikeRepository';
import { useAuth } from '../util/AuthContext';
import {
  EM_DASH,
  formatDuration,
  formatHikeDate,
  formatLength,
  formatParking,
  orDash,
} from '../util/format';
import { showToast } from '../util/toast';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, spacing, typeStyle } from '../util/theme';

/**
 * Feature (a)/(e): the confirmation screen. Explicitly marked, so it is not optional.
 *
 * The entire point of this screen is that NOTHING has been written to the database yet.
 * The hike arrives as a route param, is displayed read-only, and only the "Confirm"
 * button performs the insert or update. Backing out of here leaves the database
 * untouched.
 *
 * It deliberately mirrors the hike detail screen field for field -- same hero, same
 * "at a glance" tiles, same detail card. Reviewing a hike should look exactly like the
 * saved hike will look, so what you approve is what you get. The one difference is the
 * "Not saved yet" chip, which is the whole point of the screen.
 *
 * Both actions sit in a fixed bar at the bottom, with "Confirm" filled and "Go back and
 * edit" as a text button, so the committing action is the visually heavier of the two.
 */
export default function ConfirmHikeScreen({ navigation, route }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { user } = useAuth();
  const { hike } = route.params;

  // Guards against a fast double-tap firing two inserts and saving the hike twice.
  const [saving, setSaving] = useState(false);

  /**
   * Insert or update, decided by whether the hike carries an id.
   *
   * An id is only present when the form was opened in edit mode, so this single check
   * is what stops editing a hike from creating a second copy of it.
   *
   * Async because insertHike reads the owner out of the session itself rather than
   * being handed one -- no user id is passed on the insert path at all, so this screen
   * cannot get the ownership stamp wrong.
   */
  async function handleSave() {
    if (saving) return;
    setSaving(true);

    try {
      if (hike.id === null || hike.id === undefined) {
        await insertHike(hike);
      } else {
        // The update path still passes the id, as an ownership predicate rather than a
        // value to write: `user_id` is never in the SET list, so editing a hike cannot
        // change who owns it, and a hike that is not yours simply updates no rows.
        const changed = updateHike(hike, user.id);
        if (changed === 0) {
          throw new Error('That hike is no longer available.');
        }
      }

      showToast('Hike saved');

      // popToTop clears both this screen and the form off the stack, so pressing back
      // from the list cannot return the user into a form they have already submitted.
      navigation.popToTop();
    } catch (error) {
      setSaving(false);
      Alert.alert('Could not save hike', String(error.message ?? error));
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.prompt}>Please check the details before saving.</Text>

        <HikeHero
          name={hike.name}
          location={hike.location}
          difficulty={hike.difficulty}
          flag="Not saved yet"
        />

        {/* ===== At a glance =====
            The four numbers a hiker checks before setting off, pulled out of the list
            of fields into a 2x2 grid so they can be read without reading the labels. */}
        <SectionHeader style={styles.section}>At a glance</SectionHeader>

        <View style={styles.tileRow}>
          <StatTile icon="event" label="Date" value={formatHikeDate(hike.date)} />
          <StatTile icon="straighten" label="Length" value={formatLength(hike.length)} />
        </View>

        <View style={[styles.tileRow, styles.tileRowSecond]}>
          <StatTile
            icon="schedule"
            label="Duration"
            value={
              hike.estimatedDurationMins > 0
                ? formatDuration(hike.estimatedDurationMins)
                : EM_DASH
            }
          />
          <StatTile icon="group" label="Group size" value={String(hike.groupSize)} />
        </View>

        {/* ===== Everything else, grouped in one card =====
            Every entered value is shown, including the optional ones, so "review" means
            reviewing the whole record rather than just the required fields. */}
        <SectionHeader style={styles.section}>Details</SectionHeader>

        <Card style={styles.detailsCard}>
          <DetailRow
            icon="local-parking"
            label="Parking available"
            value={formatParking(hike.parkingAvailable)}
          />
          <Divider />
          <DetailRow icon="terrain" label="Terrain" value={orDash(hike.terrainType)} />
          <Divider />
          {/* Description last: it is the longest value, so it does not push the short,
              scannable rows down the card. */}
          <DetailRow icon="notes" label="Description" value={orDash(hike.description)} />
        </Card>
      </ScrollView>

      <ActionBar>
        <AppButton label="Confirm & Save" icon="check-circle" onPress={handleSave} />
        {/* goBack() returns to the form screen that is still mounted underneath this
            one, so every value the user typed is still there. Navigating to a fresh
            form and trying to pass the values back would lose focus state and any
            half-typed text. */}
        <AppButton
          label="Go back and edit"
          variant="text"
          icon="edit"
          onPress={() => navigation.goBack()}
          style={styles.editButton}
        />
      </ActionBar>
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: screenGutter,
    paddingBottom: spacing.lg,
  },
  prompt: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    marginBottom: spacing.md,
  },
  section: {
    marginTop: spacing.lg,
  },
  tileRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  tileRowSecond: {
    marginTop: spacing.sm,
  },
  detailsCard: {
    padding: spacing.md,
  },
  editButton: {
    marginTop: spacing.xs,
  },
});
```

### `screens/EditProfileScreen.js` (javascript)

```javascript
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import ActionBar from '../components/ActionBar';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import FormField from '../components/FormField';
import PickerField from '../components/PickerField';
import SectionHeader from '../components/SectionHeader';
import { emailExists, updateUser, usernameExists } from '../db/userRepository';
import { isValid, validateProfile } from '../model/validation';
import { useAuth } from '../util/AuthContext';
import { showToast } from '../util/toast';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * Edits the signed-in user's row in the `users` table.
 *
 * Pre-populated from the logged-in user and saved with updateUser -- the old
 * AsyncStorage profile is no longer involved.
 *
 * Built with the same grammar as the hike form (labelled card groups, a pinned Save
 * button) and validated with the same shared rules as Register, so a username that
 * would be rejected at sign-up is also rejected here. The avatar at the top updates live
 * as the name is typed, showing the effect of the change before it is committed.
 */

const EXPERIENCE_OPTIONS = [
  { label: 'Beginner', value: 'Beginner' },
  { label: 'Intermediate', value: 'Intermediate' },
  { label: 'Advanced', value: 'Advanced' },
  { label: 'Expert', value: 'Expert' },
];

export default function EditProfileScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { user, refreshUser } = useAuth();

  const [form, setForm] = useState(() => ({
    fullName: user?.fullName ?? '',
    username: user?.username ?? '',
    email: user?.email ?? '',
    experienceLevel: user?.experienceLevel ?? 'Beginner',
    homeLocation: user?.homeLocation ?? '',
    bio: user?.bio ?? '',
  }));
  const [errors, setErrors] = useState({});

  /**
   * Asks the database which unique fields clash with SOMEONE ELSE.
   *
   * Excluding the user's own row is the whole point: without it, saving the form without
   * touching your username would report your own account as the clash and block a save
   * that changes nothing.
   */
  function currentClashes(candidate) {
    return {
      username: usernameExists(candidate.username, user.id),
      email: emailExists(candidate.email, user.id),
    };
  }

  function updateField(field, value) {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);

    if (errors[field]) {
      const fresh = validateProfile(nextForm, currentClashes(nextForm));
      setErrors((previous) => {
        const next = { ...previous };
        if (fresh[field]) {
          next[field] = fresh[field];
        } else {
          delete next[field];
        }
        return next;
      });
    }
  }

  function handleSave() {
    const foundErrors = validateProfile(form, currentClashes(form));
    setErrors(foundErrors);
    if (!isValid(foundErrors)) {
      return;
    }

    const saved = updateUser({ ...form, id: user.id, avatarRef: user.avatarRef });

    if (!saved) {
      // The UNIQUE constraint rejected the update despite the check above. Re-running it
      // turns that into an inline error on whichever field actually clashed.
      setErrors(validateProfile(form, currentClashes(form)));
      return;
    }

    // Pull the saved row back into the auth context so the Profile screen and anything
    // else reading `user` shows the new values immediately.
    refreshUser();
    showToast('Profile updated');
    navigation.goBack();
  }

  const initials = (form.fullName || form.username || '?').substring(0, 2).toUpperCase();

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>

        {/* ==================== Who you are ==================== */}
        <SectionHeader style={styles.section}>Who you are</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Full name"
            required
            value={form.fullName}
            onChangeText={(text) => updateField('fullName', text)}
            error={errors.fullName}
            placeholder="e.g. Alex Morgan"
            autoCapitalize="words"
          />

          <FormField
            label="Username"
            required
            startIcon="person"
            value={form.username}
            onChangeText={(text) => updateField('username', text)}
            error={errors.username}
            placeholder="3-20 letters, numbers or _"
            autoCapitalize="none"
          />

          {/* Experience is a constrained value, so a picker rather than free text. */}
          <PickerField
            label="Experience level"
            selectedValue={form.experienceLevel}
            onValueChange={(value) => updateField('experienceLevel', value)}
            options={EXPERIENCE_OPTIONS}
          />
        </Card>

        {/* ==================== How to reach you ==================== */}
        <SectionHeader style={styles.laterSection}>How to reach you</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Email"
            required
            startIcon="mail-outline"
            value={form.email}
            onChangeText={(text) => updateField('email', text)}
            error={errors.email}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <FormField
            label="Home location"
            startIcon="place"
            value={form.homeLocation}
            onChangeText={(text) => updateField('homeLocation', text)}
            placeholder="e.g. London, UK"
            autoCapitalize="words"
          />
        </Card>

        {/* ==================== About you ==================== */}
        <SectionHeader style={styles.laterSection}>About you</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Short bio"
            value={form.bio}
            onChangeText={(text) => updateField('bio', text)}
            placeholder="Optional. e.g. Weekend walker, mostly the South Downs."
            multiline
          />
        </Card>
      </ScrollView>

      <ActionBar>
        <AppButton label="Save profile" icon="check-circle" onPress={handleSave} />
      </ActionBar>
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: screenGutter,
    paddingBottom: spacing.md,
  },
  avatar: {
    width: sizes.avatar,
    height: sizes.avatar,
    borderRadius: sizes.avatar / 2,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    backgroundColor: colors.primaryContainer,
  },
  avatarText: {
    fontSize: sizes.avatarText,
    fontWeight: '700',
    color: colors.onPrimaryContainer,
  },
  section: {
    marginTop: spacing.xl,
  },
  laterSection: {
    marginTop: spacing.lg,
  },
  // Each field carries its own bottom margin, so the card drops its bottom padding.
  group: {
    padding: spacing.md,
    paddingBottom: 0,
  },
});
```

### `screens/HikeDetailScreen.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useLayoutEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import DetailRow from '../components/DetailRow';
import Divider from '../components/Divider';
import HikeHero from '../components/HikeHero';
import ObservationRow from '../components/ObservationRow';
import SectionHeader from '../components/SectionHeader';
import StatTile from '../components/StatTile';
import { deleteHike, getHikeById } from '../db/hikeRepository';
import { deleteObservation, getObservationsByHikeId } from '../db/observationRepository';
import { useAuth } from '../util/AuthContext';
import {
  EM_DASH,
  formatDuration,
  formatHikeDate,
  formatLength,
  formatParking,
  orDash,
} from '../util/format';
import { showToast } from '../util/toast';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * Feature (b)/(f): the full detail of one hike, plus its observations (feature c).
 *
 * Opened with only the hike's id. The row is re-read from the database on every focus,
 * so the screen shows what is actually stored rather than a snapshot passed in from the
 * list. If the row has gone, the screen closes itself instead of displaying data that
 * no longer exists.
 *
 * Laid out in three tiers rather than as ten label/value pairs in a column, which reads
 * as a database dump: a hero card answering "which hike is this", a grid of the four
 * numbers a hiker checks before setting off, and the remaining detail in a grouped
 * card. Observations follow at the bottom as their own section.
 */
export default function HikeDetailScreen({ navigation, route }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { user } = useAuth();
  const { hikeId } = route.params;

  const [hike, setHike] = useState(null);
  const [observations, setObservations] = useState([]);

  const load = useCallback(() => {
    const found = getHikeById(hikeId, user.id);

    if (!found) {
      // Deleted while this screen was in the back stack, or belonging to another
      // account -- back out rather than render a screen full of blanks.
      navigation.goBack();
      return;
    }

    setHike(found);
    // The observation query re-checks the parent hike's owner for itself rather than
    // relying on the check above having happened -- ownership is enforced in the
    // repository, not by the order of calls in a screen.
    setObservations(getObservationsByHikeId(hikeId, user.id));
  }, [hikeId, navigation, user.id]);

  useFocusEffect(load);

  const handleDelete = useCallback(() => {
    if (!hike) return;

    // Every delete is confirmed first, and the message names the hike and warns about
    // the observations that will go with it, so the user knows the full consequence.
    Alert.alert(
      'Delete this hike?',
      `"${hike.name}" and any of its observations will be permanently deleted. `
        + 'This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteHike(hike.id, user.id);
            showToast('Hike deleted');
            navigation.goBack();
          },
        },
      ],
    );
  }, [hike, navigation, user.id]);

  const handleDeleteObservation = useCallback(
    (observation) => {
      Alert.alert(
        'Delete this observation?',
        'This cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => {
              const removed = deleteObservation(observation.id, user.id);
              setObservations(getObservationsByHikeId(hikeId, user.id));
              // 0 means the repository refused: the observation, or its hike, is gone or
              // was never this user's. Say so rather than claiming a delete that did not
              // happen.
              showToast(removed > 0 ? 'Observation deleted' : 'That observation is no longer available');
            },
          },
        ],
      );
    },
    [hikeId, user.id],
  );

  // Icon buttons rather than text, matching the Android toolbar's action items, so the
  // header stays readable however long the hike's title is.
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerActions}>
          <Pressable
            style={styles.headerButton}
            onPress={() => hike && navigation.navigate('AddHike', { hike })}
            accessibilityRole="button"
            accessibilityLabel="Edit this hike"
          >
            <MaterialIcons name="edit" size={sizes.iconLg} color={colors.onSurface} />
          </Pressable>
          <Pressable
            style={styles.headerButton}
            onPress={handleDelete}
            accessibilityRole="button"
            accessibilityLabel="Delete this hike"
          >
            <MaterialIcons name="delete-outline" size={sizes.iconLg} color={colors.error} />
          </Pressable>
        </View>
      ),
    });
  }, [navigation, hike, handleDelete, colors]);

  // First render happens before the focus effect has loaded the row.
  if (!hike) {
    return <View style={styles.screen} />;
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <HikeHero name={hike.name} location={hike.location} difficulty={hike.difficulty} />

      {/* ===== The four numbers, as a 2x2 grid of tiles ===== */}
      <SectionHeader style={styles.section}>At a glance</SectionHeader>

      <View style={styles.tileRow}>
        <StatTile icon="event" label="Date" value={formatHikeDate(hike.date)} />
        <StatTile icon="straighten" label="Length" value={formatLength(hike.length)} />
      </View>

      <View style={[styles.tileRow, styles.tileRowSecond]}>
        <StatTile
          icon="schedule"
          label="Duration"
          value={
            hike.estimatedDurationMins > 0 ? formatDuration(hike.estimatedDurationMins) : EM_DASH
          }
        />
        <StatTile icon="group" label="Group size" value={String(hike.groupSize)} />
      </View>

      {/* ===== Everything else, grouped in one card ===== */}
      <SectionHeader style={styles.section}>Details</SectionHeader>

      <Card style={styles.detailsCard}>
        <DetailRow
          icon="local-parking"
          label="Parking available"
          value={formatParking(hike.parkingAvailable)}
        />
        <Divider />
        <DetailRow icon="terrain" label="Terrain" value={orDash(hike.terrainType)} />
        <Divider />
        <DetailRow icon="notes" label="Description" value={orDash(hike.description)} />
      </Card>

      {/* ===== Observations =====
          The heading and its action share a row, so adding an observation is offered
          exactly where the observations are, not at the bottom of the screen. */}
      <View style={styles.observationsHeader}>
        <Text style={styles.observationsTitle}>Observations</Text>
        <AppButton
          label="Add"
          variant="tonal"
          icon="add"
          onPress={() => navigation.navigate('AddObservation', { hikeId: hike.id })}
        />
      </View>

      {/* Rendered with map inside the ScrollView rather than a FlatList. A hike has a
          handful of observations at most, so virtualisation buys nothing, and nesting a
          FlatList inside a ScrollView breaks scrolling and logs a warning. */}
      {observations.length === 0 ? (
        <View style={styles.observationsEmpty}>
          <MaterialIcons
            name="visibility"
            size={sizes.iconLg}
            color={colors.onSurfaceVariant}
          />
          <Text style={styles.observationsEmptyText}>
            No observations yet. Tap Add to record one.
          </Text>
        </View>
      ) : (
        observations.map((observation) => (
          <ObservationRow
            key={observation.id}
            observation={observation}
            onPress={() =>
              navigation.navigate('AddObservation', { hikeId: hike.id, observation })
            }
            onDelete={() => handleDeleteObservation(observation)}
          />
        ))
      )}
    </ScrollView>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: screenGutter,
    paddingBottom: spacing.xl,
  },
  section: {
    marginTop: spacing.lg,
  },
  tileRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  tileRowSecond: {
    marginTop: spacing.sm,
  },
  detailsCard: {
    padding: spacing.md,
  },
  observationsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
  },
  observationsTitle: {
    ...typeStyle.title,
    flex: 1,
    color: colors.onSurface,
    marginRight: spacing.sm,
  },
  observationsEmpty: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  observationsEmptyText: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
```

### `screens/HikeListScreen.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useLayoutEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import EmptyState from '../components/EmptyState';
import HikeRow from '../components/HikeRow';
import OverflowMenu from '../components/OverflowMenu';
import { deleteAllHikes, getAllHikes } from '../db/hikeRepository';
import { useAuth } from '../util/AuthContext';
import { showToast } from '../util/toast';
import { useTheme } from '../util/ThemeContext';
import {
  elevation,
  listBottomInset,
  radius,
  screenGutter,
  sizes,
  spacing,
  typeStyle,
} from '../util/theme';

/**
 * Feature (b)/(f): the hike list. This is the app's home screen.
 *
 * Shows every saved hike newest first, with a live count under the title so the screen
 * says how much is in it before you scroll, an empty state when there are none, an
 * extended floating action button to add one, and a toolbar overflow menu holding
 * "Delete all hikes".
 */
export default function HikeListScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { user } = useAuth();
  const [hikes, setHikes] = useState([]);

  /**
   * Reload from the database every time this screen comes back into focus.
   *
   * This is the React Navigation equivalent of Android's onResume. Reading fresh on
   * focus rather than caching means the list is automatically correct after a hike is
   * added, edited or deleted on another screen -- no manual "tell the list to refresh"
   * plumbing between screens, and no chance of showing a hike that no longer exists.
   */
  useFocusEffect(
    useCallback(() => {
      setHikes(getAllHikes(user.id));
    }, [user.id]),
  );

  const handleDeleteAll = useCallback(() => {
    // Nothing to delete: say so and stop, rather than opening a confirmation dialog
    // for an action that would do nothing.
    if (hikes.length === 0) {
      showToast('There are no hikes to delete');
      return;
    }

    // "of your hikes", not "all hikes": the delete is scoped to the signed-in account,
    // and the wording has to say so or a user on a shared phone would reasonably think
    // they were about to wipe everybody's data.
    Alert.alert(
      'Delete all of your hikes?',
      'This permanently deletes every hike on your account and all their observations. '
        + 'Other accounts on this device are not affected. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteAllHikes(user.id);
            setHikes(getAllHikes(user.id));
            showToast('All hikes deleted');
          },
        },
      ],
    );
  }, [hikes.length, user.id]);

  // The menu is rebuilt whenever the hike count changes, so its handler always sees the
  // current list rather than a stale closure from the first render.
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerActions}>
          <Pressable
            style={styles.headerButton}
            onPress={() => navigation.navigate('Settings')}
            accessibilityRole="button"
            accessibilityLabel="Settings"
          >
            <MaterialIcons name="settings" size={sizes.iconLg} color={colors.onSurface} />
          </Pressable>
          <OverflowMenu
            items={[
              { label: 'Delete all my hikes', onPress: handleDeleteAll, destructive: true },
            ]}
          />
        </View>
      ),
    });
  }, [navigation, handleDeleteAll, colors]);

  const openAddHike = useCallback(() => navigation.navigate('AddHike'), [navigation]);

  return (
    <View style={styles.screen}>
      <Text style={styles.count}>
        {hikes.length === 1 ? '1 saved' : `${hikes.length} saved`}
      </Text>

      {/* The empty state replaces the list entirely rather than sitting inside an empty
          scroll area, so the user never sees a blank screen and is told what to do. */}
      {hikes.length === 0 ? (
        <EmptyState
          icon="terrain"
          title="No hikes yet"
          message="Record where you are going, how far it is and how hard it will be."
          actionLabel="Add your first hike"
          onAction={openAddHike}
        />
      ) : (
        <FlatList
          data={hikes}
          keyExtractor={(hike) => String(hike.id)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <HikeRow
              hike={item}
              // The detail screen is opened with the id only, never the whole object,
              // so it always re-reads the current row instead of trusting a copy that
              // may already be out of date.
              onPress={() => navigation.navigate('HikeDetail', { hikeId: item.id })}
            />
          )}
        />
      )}

      {/*
        An extended FAB rather than a bare "+": on the app's home screen the primary
        action is worth spelling out, and it doubles as the label a screenshot needs.
      */}
      <Pressable
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        onPress={openAddHike}
        accessibilityRole="button"
        accessibilityLabel="Add a hike"
      >
        <MaterialIcons name="add" size={sizes.iconLg} color={colors.onPrimary} />
        <Text style={styles.fabLabel}>New hike</Text>
      </Pressable>
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  count: {
    ...typeStyle.overline,
    color: colors.onSurfaceVariant,
    marginHorizontal: screenGutter,
    marginBottom: spacing.sm,
  },
  listContent: {
    // Bottom padding, not a margin, so the last card can be scrolled out from behind
    // the floating button instead of being permanently half-hidden by it.
    paddingBottom: listBottomInset,
  },
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    height: sizes.buttonHeight,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    // The one place a shadow is still used: the FAB floats over the list, so it needs
    // to lift off the page in a way a tone change alone cannot express.
    elevation: elevation.fab,
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  fabPressed: {
    opacity: 0.85,
  },
  fabLabel: {
    ...typeStyle.body,
    fontWeight: '700',
    color: colors.onPrimary,
    marginLeft: spacing.sm,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
```

### `screens/LoginScreen.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import Checkbox from '../components/Checkbox';
import FormField from '../components/FormField';
import { isValid, validateLogin } from '../model/validation';
import { useAuth } from '../util/AuthContext';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * The sign-in screen, and the first thing an unauthenticated user sees.
 *
 * It accepts either a username or an email, so nobody has to remember which one they
 * signed up with.
 *
 * SECURITY DECISIONS ON THIS SCREEN
 * ---------------------------------
 *  1. A failed login shows ONE generic message -- "Invalid username or password" -- and
 *     never says which half was wrong. Saying "no such user" would let someone try a
 *     list of names and learn which accounts exist, which is the first step of a
 *     targeted attack. The empty-field errors below are different: those are about what
 *     the user forgot to type, and reveal nothing about the database.
 *  2. The button is disabled and a spinner shows while the check runs. The lookup itself
 *     is now fast, but the guard stays: it also covers the session write that follows,
 *     and it is what stops a double tap firing two logins.
 */
export default function LoginScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { login } = useAuth();

  const [form, setForm] = useState({ identifier: '', password: '' });
  const [errors, setErrors] = useState({});
  const [remember, setRemember] = useState(true);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  /**
   * Updates a field, clearing its error and any previous failure banner.
   *
   * Clearing `failed` on the first keystroke matters: leaving "invalid credentials"
   * on screen while the user is fixing it makes the app look like it is still rejecting
   * what they are currently typing.
   */
  function updateField(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setFailed(false);

    if (errors[field]) {
      setErrors((previous) => {
        const next = { ...previous };
        delete next[field];
        return next;
      });
    }
  }

  async function handleLogin() {
    if (busy) return;

    const foundErrors = validateLogin(form);
    setErrors(foundErrors);
    if (!isValid(foundErrors)) {
      return;
    }

    setBusy(true);
    setFailed(false);
    try {
      const ok = await login(form.identifier, form.password, remember);
      // On success nothing else happens here on purpose: AuthProvider sets the user,
      // App.js swaps the whole navigator, and this screen unmounts. There is no
      // navigate() call to get wrong, and no way back into a form already submitted.
      if (!ok) {
        setFailed(true);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      // iOS overlays the keyboard, Android resizes the window itself (see
      // softwareKeyboardLayoutMode in app.json), so only iOS needs the padding.
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Identity block, so the login screen still looks like M-Hike rather than a
            bare form on a blank page. */}
        <View style={styles.brand}>
          <View style={styles.logo}>
            <MaterialIcons
              name="terrain"
              size={sizes.emptyArt - spacing.lg * 2}
              color={colors.onPrimaryContainer}
            />
          </View>
          <Text style={styles.appName}>M-Hike</Text>
          <Text style={styles.tagline}>Sign in to your hikes</Text>
        </View>

        <Card style={styles.card}>
          <FormField
            label="Username or email"
            required
            startIcon="person"
            value={form.identifier}
            onChangeText={(text) => updateField('identifier', text)}
            error={errors.identifier}
            placeholder="e.g. alex or alex@example.com"
            autoCapitalize="none"
          />

          <FormField
            label="Password"
            required
            secure
            textContentType="password"
            value={form.password}
            onChangeText={(text) => updateField('password', text)}
            error={errors.password}
            placeholder="Your password"
          />

          <Checkbox
            label="Remember me on this device"
            checked={remember}
            onChange={setRemember}
            style={styles.remember}
          />

          {/* The generic failure message. It sits above the button rather than on either
              field, because it deliberately does not belong to one of them. */}
          {failed ? (
            <View style={styles.failureBanner}>
              <MaterialIcons name="error-outline" size={sizes.iconMd} color={colors.error} />
              <Text style={styles.failureText}>Invalid username or password</Text>
            </View>
          ) : null}

          {busy ? (
            <View style={styles.busy}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.busyText}>Checking...</Text>
            </View>
          ) : (
            <AppButton
              label="Log in"
              icon="login"
              onPress={handleLogin}
              style={styles.submit}
            />
          )}
        </Card>

        <Pressable
          style={styles.switchLink}
          onPress={() => navigation.navigate('Register')}
          accessibilityRole="button"
        >
          <Text style={styles.switchText}>
            Don&apos;t have an account?
            <Text style={styles.switchAction}> Register</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: screenGutter,
    paddingVertical: spacing.xl,
  },
  brand: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logo: {
    width: sizes.emptyArt,
    height: sizes.emptyArt,
    borderRadius: sizes.emptyArt / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryContainer,
  },
  appName: {
    ...typeStyle.display,
    color: colors.onSurface,
    marginTop: spacing.md,
  },
  tagline: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    marginTop: spacing.xs,
  },
  // Each field carries its own bottom margin, so the card drops its bottom padding.
  card: {
    padding: spacing.md,
    paddingBottom: spacing.md,
  },
  remember: {
    marginBottom: spacing.sm,
  },
  failureBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    marginBottom: spacing.sm,
    borderRadius: spacing.sm,
    backgroundColor: colors.errorContainer,
  },
  failureText: {
    ...typeStyle.caption,
    flex: 1,
    color: colors.onErrorContainer,
    marginLeft: spacing.sm,
  },
  submit: {
    marginTop: spacing.xs,
  },
  busy: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizes.buttonHeight,
    marginTop: spacing.xs,
  },
  busyText: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    marginLeft: spacing.sm,
  },
  switchLink: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizes.touchTarget,
    marginTop: spacing.md,
  },
  switchText: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
  },
  switchAction: {
    color: colors.primary,
    fontWeight: '700',
  },
});
```

### `screens/ProfileScreen.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useLayoutEffect } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import DetailRow from '../components/DetailRow';
import Divider from '../components/Divider';
import SectionHeader from '../components/SectionHeader';
import { formatHikeDate } from '../util/format';
import { useAuth } from '../util/AuthContext';
import { useTheme } from '../util/ThemeContext';
import { fontSize, screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * The Profile tab in view mode: the signed-in user's account, read-only.
 *
 * Every value comes from the `users` row for the logged-in id -- nothing here is
 * hard-coded, and nothing is read from the old AsyncStorage profile any more.
 *
 * Same split as the hikes side of the app -- a read-only screen that displays saved
 * data, with editing on a separate form reached by a button -- and the same visual
 * grammar: a hero block identifying the subject, then a grouped card of labelled fields.
 *
 * The actions are ordered by how often they are used and how far they go: edit, then the
 * security action, then the one that ends the session.
 */
export default function ProfileScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { user, logout, refreshUser } = useAuth();

  // Re-read on focus so returning from Edit Profile shows the saved values rather than
  // the copy this screen was rendered with.
  useFocusEffect(
    useCallback(() => {
      refreshUser();
    }, [refreshUser]),
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          style={styles.headerButton}
          onPress={() => navigation.navigate('Settings')}
          accessibilityRole="button"
          accessibilityLabel="Settings"
        >
          <MaterialIcons name="settings" size={sizes.iconLg} color={colors.onSurface} />
        </Pressable>
      ),
    });
  }, [navigation, colors]);

  /** Logging out is confirmed first, like every other action that discards state. */
  const handleLogout = useCallback(() => {
    Alert.alert(
      'Log out?',
      'You will need your password to sign back in. Your hikes stay on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log out',
          style: 'destructive',
          // No navigation call: clearing the user unmounts the whole tab navigator and
          // App.js swaps in the login stack, so there is no history to go back into.
          onPress: () => logout(),
        },
      ],
    );
  }, [logout]);

  // The provider clears `user` a frame before this screen unmounts, so this guards that
  // single render rather than being a real state of the screen.
  if (!user) {
    return <View style={styles.screen} />;
  }

  /** The first two letters of the name, used when there is no avatar image. */
  const initials = (user.fullName || user.username || '?').substring(0, 2).toUpperCase();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* ===== Identity ===== */}
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>

      <Text style={styles.name}>{user.fullName || user.username}</Text>
      {/* The username is the account's real identifier, so it is shown under the name
          rather than buried in the details card. */}
      <Text style={styles.username}>{`@${user.username}`}</Text>
      <Text style={styles.memberSince}>
        {`Member since ${formatHikeDate((user.createdAt ?? '').slice(0, 10))}`}
      </Text>

      {/* ===== Saved details ===== */}
      <SectionHeader style={styles.section}>Your details</SectionHeader>

      <Card style={styles.card}>
        <DetailRow
          icon="star"
          label="Experience level"
          value={user.experienceLevel || 'Beginner'}
        />
        <Divider />
        <DetailRow icon="mail-outline" label="Email" value={user.email} />
        <Divider />
        <DetailRow
          icon="place"
          label="Home location"
          value={user.homeLocation || 'Not provided'}
        />
        {/* Bio last: it is the longest value, so it does not push the short, scannable
            rows down the card. Hidden entirely when unset, and its divider goes with it
            rather than leaving a rule floating in the card. */}
        {user.bio ? (
          <>
            <Divider />
            <DetailRow icon="notes" label="About you" value={user.bio} />
          </>
        ) : null}
      </Card>

      {/* Where the data actually lives -- worth stating on the screen that holds it. */}
      <View style={styles.privacyNote}>
        <MaterialIcons name="shield" size={sizes.iconMd} color={colors.onSurfaceVariant} />
        <Text style={styles.privacyText}>
          Your account is stored in this app&apos;s local database on this device only.
          Nothing is ever sent anywhere.
        </Text>
      </View>

      {/* ===== Actions ===== */}
      <AppButton
        label="Edit profile"
        icon="edit"
        onPress={() => navigation.navigate('EditProfile')}
        style={styles.action}
      />
      <AppButton
        label="Change password"
        variant="outlined"
        icon="lock"
        onPress={() => navigation.navigate('ChangePassword')}
        style={styles.actionLater}
      />
      <AppButton
        label="Log out"
        variant="outlined"
        icon="logout"
        onPress={handleLogout}
        style={styles.actionLater}
      />
    </ScrollView>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: screenGutter,
    paddingBottom: spacing.lg,
  },
  avatar: {
    width: sizes.avatar,
    height: sizes.avatar,
    borderRadius: sizes.avatar / 2,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    backgroundColor: colors.primaryContainer,
  },
  avatarText: {
    fontSize: sizes.avatarText,
    fontWeight: '700',
    color: colors.onPrimaryContainer,
  },
  name: {
    ...typeStyle.headline,
    color: colors.onSurface,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  username: {
    ...typeStyle.caption,
    color: colors.primary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  memberSince: {
    ...typeStyle.caption,
    fontSize: fontSize.label,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  section: {
    marginTop: spacing.xl,
  },
  card: {
    padding: spacing.md,
  },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  privacyText: {
    ...typeStyle.caption,
    flex: 1,
    fontSize: fontSize.label,
    color: colors.onSurfaceVariant,
    marginLeft: spacing.sm,
  },
  action: {
    marginTop: spacing.lg,
  },
  actionLater: {
    marginTop: spacing.sm,
  },
  headerButton: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
```

### `screens/RegisterScreen.js` (javascript)

```javascript
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import FormField from '../components/FormField';
import SectionHeader from '../components/SectionHeader';
import { emailExists, usernameExists } from '../db/userRepository';
import { isValid, validateRegistration } from '../model/validation';
import { useAuth } from '../util/AuthContext';
import { showToast } from '../util/toast';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * Create an account.
 *
 * Grouped into labelled cards like every other form in the app, and validated with the
 * shared rules in model/validation.js -- the same functions Edit Profile and Change
 * Password use, so the three screens cannot drift into accepting different passwords.
 *
 * Every failure is reported inline on its own field, never in a popup (CLAUDE.md §3).
 * Uniqueness is checked against the database as part of that same pass, so "username
 * already taken" appears under the username box alongside any other problems rather
 * than arriving separately after the others are fixed.
 *
 * Experience level is deliberately NOT asked for here. Sign-up should collect only what
 * an account cannot exist without; it is an optional profile detail, so it defaults to
 * "Beginner" in userRepository and is set later on Edit Profile whenever the user cares
 * to. Every field removed from this form is one less reason to abandon it.
 */
export default function RegisterScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { register } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  /**
   * Updates a field and re-validates it, but only if it was already showing an error.
   *
   * A field the user has not reached yet is never marked red before they press Register
   * -- errors appear on demand and clear themselves as soon as they are fixed.
   */
  function updateField(field, value) {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);

    if (errors[field]) {
      const fresh = validateRegistration(nextForm, currentClashes(nextForm));
      setErrors((previous) => {
        const next = { ...previous };
        if (fresh[field]) {
          next[field] = fresh[field];
        } else {
          delete next[field];
        }
        return next;
      });
    }
  }

  /** Asks the database which of the two unique fields are already in use. */
  function currentClashes(candidate) {
    return {
      username: usernameExists(candidate.username),
      email: emailExists(candidate.email),
    };
  }

  async function handleRegister() {
    if (busy) return;

    const foundErrors = validateRegistration(form, currentClashes(form));
    setErrors(foundErrors);
    if (!isValid(foundErrors)) {
      return;
    }

    setBusy(true);
    try {
      const result = await register(form);

      if (!result.ok) {
        // The UNIQUE constraint rejected the insert even though the check above passed.
        // Re-running the check turns that into an inline error on whichever field
        // actually clashed, instead of a dead end.
        setErrors(validateRegistration(form, currentClashes(form)));
        return;
      }

      showToast('Account created. Welcome to M-Hike!');
      // No navigation call: AuthProvider now holds a user, so App.js swaps the auth
      // stack for the main tabs and this screen unmounts.
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.intro}>
          Your account lives on this device only. Nothing is uploaded anywhere.
        </Text>

        {/* ==================== Who you are ==================== */}
        <SectionHeader>Who you are</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Full name"
            required
            value={form.fullName}
            onChangeText={(text) => updateField('fullName', text)}
            error={errors.fullName}
            placeholder="e.g. Alex Morgan"
            autoCapitalize="words"
          />

          <FormField
            label="Username"
            required
            startIcon="person"
            value={form.username}
            onChangeText={(text) => updateField('username', text)}
            error={errors.username}
            placeholder="3-20 letters, numbers or _"
            autoCapitalize="none"
          />

          <FormField
            label="Email"
            required
            startIcon="mail-outline"
            value={form.email}
            onChangeText={(text) => updateField('email', text)}
            error={errors.email}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </Card>

        {/* ==================== Your password ==================== */}
        <SectionHeader style={styles.laterSection}>Your password</SectionHeader>

        <Card style={styles.group}>
          <FormField
            label="Password"
            required
            secure
            textContentType="newPassword"
            value={form.password}
            onChangeText={(text) => updateField('password', text)}
            error={errors.password}
            placeholder="At least 8 characters"
          />

          <FormField
            label="Confirm password"
            required
            secure
            textContentType="newPassword"
            value={form.confirmPassword}
            onChangeText={(text) => updateField('confirmPassword', text)}
            error={errors.confirmPassword}
            placeholder="Type it again"
          />

          <Text style={styles.hint}>
            At least 8 characters, with at least one letter and one digit.
          </Text>
        </Card>

        {busy ? (
          <View style={styles.busy}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.busyText}>Creating your account...</Text>
          </View>
        ) : (
          <AppButton
            label="Create account"
            icon="person-add"
            onPress={handleRegister}
            style={styles.submit}
          />
        )}

        <Pressable
          style={styles.switchLink}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
        >
          <Text style={styles.switchText}>
            Already have an account?
            <Text style={styles.switchAction}> Log in</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: screenGutter,
    paddingBottom: spacing.xl,
  },
  intro: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    marginBottom: spacing.md,
  },
  // Each field carries its own bottom margin, so the card drops its bottom padding.
  group: {
    padding: spacing.md,
    paddingBottom: 0,
  },
  laterSection: {
    marginTop: spacing.lg,
  },
  hint: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    marginBottom: spacing.md,
  },
  submit: {
    marginTop: spacing.lg,
  },
  busy: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizes.buttonHeight,
    marginTop: spacing.lg,
  },
  busyText: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
    marginLeft: spacing.sm,
  },
  switchLink: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizes.touchTarget,
    marginTop: spacing.md,
  },
  switchText: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
  },
  switchAction: {
    color: colors.primary,
    fontWeight: '700',
  },
});
```

### `screens/SearchScreen.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import Chip from '../components/Chip';
import DatePickerModal from '../components/DatePickerModal';
import EmptyState from '../components/EmptyState';
import FieldLabel from '../components/FieldLabel';
import FormField from '../components/FormField';
import HikeRow from '../components/HikeRow';
import ReadOnlyField from '../components/ReadOnlyField';
import { searchHikes } from '../db/hikeRepository';
import { useAuth } from '../util/AuthContext';
import { formatSearchDate, parseIsoDate, toIsoDate } from '../util/format';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * Feature (d): basic and advanced search on one screen.
 *
 * The name field is always visible; the other five criteria live in a panel that can be
 * collapsed. Both feed the same query function, so there is one code path to explain
 * and one place where the SQL is built, and the user never navigates away to refine a
 * search.
 *
 * The criteria sit in a single card so it is obvious where the inputs end and the
 * results begin.
 */

const BLANK_CRITERIA = {
  name: '',
  location: '',
  minLengthText: '',
  maxLengthText: '',
  dateFrom: null,
  dateTo: null,
};

/**
 * Turns a typed length into a numeric bound, or null for "no bound".
 *
 * Anything that is not yet a complete number -- an empty box, a lone "." part-way
 * through typing "0.5" -- becomes null rather than an error, so the screen does not
 * flash error messages at the user while they are still typing.
 */
function parseBound(text) {
  const value = Number.parseFloat(text);
  return Number.isFinite(value) ? value : null;
}

export default function SearchScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { user } = useAuth();
  const [criteria, setCriteria] = useState(BLANK_CRITERIA);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [results, setResults] = useState([]);
  const [datePickerField, setDatePickerField] = useState(null);

  const { height } = useWindowDimensions();

  /**
   * Caps the criteria area at 55% of the screen and lets it scroll inside that cap.
   *
   * Without this, opening the advanced panel on a short screen would push the results
   * completely out of view, and the user would be filtering a list they cannot see.
   * It is the same 55% guideline the Android layout constrains its header against.
   *
   * The value depends on the screen height so it cannot be a static stylesheet entry,
   * but it still goes through StyleSheet.create rather than being written inline in the
   * JSX, and it is memoised so a new stylesheet is not built on every render.
   */
  const dynamicStyles = useMemo(
    () => StyleSheet.create({ header: { maxHeight: Math.round(height * 0.55) } }),
    [height],
  );

  /** The criteria in the shape searchHikes expects. */
  const query = useMemo(
    () => ({
      name: criteria.name,
      location: criteria.location,
      minLength: parseBound(criteria.minLengthText),
      maxLength: parseBound(criteria.maxLengthText),
      dateFrom: criteria.dateFrom,
      dateTo: criteria.dateTo,
    }),
    [criteria],
  );

  /**
   * Range sanity checks, shown inline on the first field of the pair.
   *
   * These do NOT stop the search running. A reversed range legitimately matches
   * nothing, so the query still executes and returns zero rows, and the message sits
   * above the empty list explaining why it is empty. Blocking the search instead would
   * leave the user staring at stale results from their previous keystroke.
   */
  const errors = useMemo(() => {
    const found = {};

    if (query.minLength !== null && query.maxLength !== null && query.minLength > query.maxLength) {
      found.minLength = 'Min cannot be greater than max';
    }

    // A plain string comparison is correct here only because both values are ISO
    // yyyy-MM-dd, the same property the SQL date range relies on.
    if (query.dateFrom && query.dateTo && query.dateFrom > query.dateTo) {
      found.dateFrom = '"From" must be on or before "To"';
    }

    return found;
  }, [query]);

  /**
   * Runs on every criteria change AND every time the screen regains focus.
   *
   * The focus part matters: a hike may have been edited or deleted from the detail
   * screen, and the results list must not still be showing it. Re-querying on every
   * keystroke is cheap against a local SQLite table and removes the need for a Search
   * button -- partial matches appear as the user types, so typing "ben" surfaces
   * "Ben Nevis" immediately.
   */
  useFocusEffect(
    useCallback(() => {
      setResults(searchHikes(query, user.id));
    }, [query, user.id]),
  );

  const advancedActiveCount = useMemo(() => {
    let count = 0;
    if (criteria.location.trim()) count += 1;
    if (query.minLength !== null) count += 1;
    if (query.maxLength !== null) count += 1;
    if (criteria.dateFrom) count += 1;
    if (criteria.dateTo) count += 1;
    return count;
  }, [criteria, query]);

  const hasAnyCriteria = Boolean(criteria.name.trim()) || advancedActiveCount > 0;

  function updateCriteria(field, value) {
    setCriteria((previous) => ({ ...previous, [field]: value }));
  }

  /** Clears the advanced panel only; the name field is the basic search and stays. */
  function clearAdvancedFilters() {
    setCriteria((previous) => ({
      ...BLANK_CRITERIA,
      name: previous.name,
    }));
  }

  function handleDateConfirm(selectedDate) {
    // Captured before the state is cleared, because the same dialog serves both bounds
    // and only `datePickerField` says which one is being edited.
    const field = datePickerField;
    setDatePickerField(null);

    if (!field) {
      return;
    }
    updateCriteria(field, toIsoDate(selectedDate));
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.header, dynamicStyles.header]}>
        <ScrollView keyboardShouldPersistTaps="handled">
          <Card variant="container" style={styles.criteriaCard}>
            {/* Basic search: filters as the user types, no button to press. */}
            <FormField
              label="Hike name"
              startIcon="search"
              value={criteria.name}
              onChangeText={(text) => updateCriteria('name', text)}
              onClear={() => updateCriteria('name', '')}
              placeholder="Search by name"
              autoCapitalize="words"
            />

            {/* Collapsed by default so the basic search is the whole screen until the
                user asks for more. The chip tells them filters are still applied even
                when the panel is shut, which stops "why am I seeing no results?". */}
            <Pressable
              style={styles.advancedToggle}
              onPress={() => setAdvancedOpen((open) => !open)}
              accessibilityRole="button"
              accessibilityState={{ expanded: advancedOpen }}
            >
              <MaterialIcons name="tune" size={sizes.iconMd} color={colors.primary} />
              <Text style={styles.advancedLabel}>Advanced filters</Text>

              {!advancedOpen && advancedActiveCount > 0 ? (
                <Chip
                  label={`${advancedActiveCount} active`}
                  container={colors.tertiaryContainer}
                  onContainer={colors.onTertiaryContainer}
                />
              ) : null}

              <View style={styles.spacer} />

              <MaterialIcons
                name={advancedOpen ? 'expand-less' : 'expand-more'}
                size={sizes.iconLg}
                color={colors.primary}
              />
            </Pressable>

            {advancedOpen ? (
              <View style={styles.advancedPanel}>
                <FormField
                  label="Location"
                  startIcon="place"
                  value={criteria.location}
                  onChangeText={(text) => updateCriteria('location', text)}
                  onClear={() => updateCriteria('location', '')}
                  placeholder="Search by location"
                  autoCapitalize="words"
                />

                {/* Length range: two bounds side by side, either one optional. */}
                <FieldLabel>Length (km)</FieldLabel>
                <View style={styles.pairRow}>
                  <FormField
                    label="Min"
                    compact
                    value={criteria.minLengthText}
                    onChangeText={(text) => updateCriteria('minLengthText', text)}
                    error={errors.minLength}
                    placeholder="0"
                    keyboardType="decimal-pad"
                  />
                  <FormField
                    label="Max"
                    compact
                    value={criteria.maxLengthText}
                    onChangeText={(text) => updateCriteria('maxLengthText', text)}
                    placeholder="Any"
                    keyboardType="decimal-pad"
                  />
                </View>

                {/* Date range: both read-only, opened with a date picker. */}
                <FieldLabel>Date</FieldLabel>
                <View style={styles.pairRow}>
                  <ReadOnlyField
                    label="From"
                    compact
                    value={criteria.dateFrom ? formatSearchDate(criteria.dateFrom) : null}
                    placeholder="Any"
                    onPress={() => setDatePickerField('dateFrom')}
                    error={errors.dateFrom}
                  />
                  <ReadOnlyField
                    label="To"
                    compact
                    value={criteria.dateTo ? formatSearchDate(criteria.dateTo) : null}
                    placeholder="Any"
                    onPress={() => setDatePickerField('dateTo')}
                  />
                </View>

                <AppButton
                  label="Clear filters"
                  variant="text"
                  onPress={clearAdvancedFilters}
                  style={styles.clearFilters}
                />
              </View>
            ) : null}
          </Card>
        </ScrollView>
      </View>

      {/* Live count, so the effect of each keystroke is visible even when results
          scroll off the bottom of the screen. */}
      <Text style={styles.resultCount}>
        {hasAnyCriteria
          ? `${results.length} hike(s) found`
          : `Showing all ${results.length} hike(s)`}
      </Text>

      {/* Two different empty states. If the user has not searched for anything and
          still sees nothing, the database itself is empty and telling them to "remove a
          filter" would be nonsense -- so each case gets the message that actually
          helps, and its own artwork. */}
      {results.length === 0 ? (
        <EmptyState
          icon={hasAnyCriteria ? 'search-off' : 'terrain'}
          title={hasAnyCriteria ? 'No matches' : 'No hikes yet'}
          message={
            hasAnyCriteria
              ? 'Nothing matched your search. Try removing a filter.'
              : 'Add a hike from the Hikes tab and it will show up here.'
          }
        />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(hike) => String(hike.id)}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            // The same row component as the hike list, so results look identical to the
            // list they came from.
            <HikeRow
              hike={item}
              onPress={() => navigation.navigate('Hikes', {
                screen: 'HikeDetail',
                params: { hikeId: item.id },
              })}
            />
          )}
        />
      )}

      <DatePickerModal
        visible={datePickerField !== null}
        title={datePickerField === 'dateTo' ? 'Date to' : 'Date from'}
        value={
          (datePickerField
            && criteria[datePickerField]
            && parseIsoDate(criteria[datePickerField]))
          || new Date()
        }
        onCancel={() => setDatePickerField(null)}
        onConfirm={handleDateConfirm}
      />
    </View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    paddingHorizontal: screenGutter,
  },
  criteriaCard: {
    padding: spacing.md,
    paddingBottom: 0,
  },
  advancedToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizes.touchTarget,
    gap: spacing.sm,
  },
  advancedLabel: {
    ...typeStyle.caption,
    fontWeight: '700',
    color: colors.primary,
  },
  // Pushes the chevron to the far end while leaving the chip beside the label.
  spacer: {
    flex: 1,
  },
  advancedPanel: {
    paddingTop: spacing.sm,
  },
  pairRow: {
    flexDirection: 'row',
    marginTop: spacing.xs,
    gap: spacing.sm,
  },
  clearFilters: {
    alignSelf: 'flex-end',
  },
  resultCount: {
    ...typeStyle.overline,
    color: colors.onSurfaceVariant,
    paddingHorizontal: screenGutter,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  listContent: {
    paddingBottom: spacing.md,
  },
});
```

### `screens/SettingsScreen.js` (javascript)

```javascript
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Card from '../components/Card';
import PickerField from '../components/PickerField';
import SectionHeader from '../components/SectionHeader';
import { useTheme } from '../util/ThemeContext';
import { screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * App settings. Currently one choice: which colour scheme to use.
 *
 * "System Default" is offered first and is the default, because following the device is
 * what a user expects; the explicit Light and Dark options exist so the app can be
 * demonstrated in either mode without changing the phone's settings.
 */

const THEME_OPTIONS = [
  { label: 'System Default', value: 'System Default' },
  { label: 'Light', value: 'Light' },
  { label: 'Dark', value: 'Dark' },
];

export default function SettingsScreen() {
  const { colors, themePreference, setThemePreference } = useTheme();
  const styles = getStyles(colors);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SectionHeader>Appearance</SectionHeader>

      <Card style={styles.group}>
        <PickerField
          label="App theme"
          selectedValue={themePreference}
          onValueChange={setThemePreference}
          options={THEME_OPTIONS}
        />
      </Card>

      <View style={styles.note}>
        <MaterialIcons name="palette" size={sizes.iconMd} color={colors.onSurfaceVariant} />
        <Text style={styles.noteText}>
          The whole app re-tints immediately. Every colour comes from one palette, so no
          screen has to be told about the change.
        </Text>
      </View>
    </ScrollView>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: screenGutter,
    paddingBottom: spacing.lg,
  },
  // The picker carries its own bottom margin, so the card drops its bottom padding.
  group: {
    padding: spacing.md,
    paddingBottom: 0,
  },
  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  noteText: {
    ...typeStyle.caption,
    flex: 1,
    color: colors.onSurfaceVariant,
    marginLeft: spacing.sm,
  },
});
```

### `db/database.js` (javascript)

```javascript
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
 * owner, v4 replaced the two password columns with one. Same numbering as the Android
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
```

### `db/debugDump.js` (javascript)

```javascript
import { getDatabase, DATABASE_NAME, SCHEMA_VERSION } from './database';

/**
 * DEVELOPMENT ONLY -- a window into the database from inside the running app.
 *
 * There is no way to open mhike.db directly while the app is running on a phone or an
 * emulator, so this reads the tables through the connection the app already has and
 * prints them to the Metro terminal. It is deliberately not imported by any screen:
 * nothing calls it unless you add the call yourself, so it cannot run in the build that
 * gets marked. Delete this file before submitting if it is not part of the demo.
 *
 * NOTE: this prints the `password` column as stored, in plaintext. That is the point --
 * it is how you verify the storage change -- but do not leave the call in place, and do
 * not screenshot it with a password you use anywhere real.
 */

/**
 * Flushes pending writes from the write-ahead log into mhike.db itself.
 *
 * expo-sqlite runs in WAL mode: a committed write goes to a side file, mhike.db-wal, and
 * is only folded into the main file at a "checkpoint". That is good for the app -- readers
 * never block writers -- but it means a copy of mhike.db pulled off the device can be
 * missing rows that the app is quite happily reading. Call this before pulling the file
 * for inspection, or pull the -wal alongside it.
 *
 * TRUNCATE rather than PASSIVE: PASSIVE gives up if anything else is mid-read, which
 * would silently leave the very rows being looked for behind. TRUNCATE also empties the
 * -wal afterwards, so a stale one cannot confuse the next pull.
 */
export function checkpointDatabase() {
  getDatabase().execSync('PRAGMA wal_checkpoint(TRUNCATE);');
}

/** Prints every table, plus the schema version, to the console. */
export function dumpDatabase() {
  const db = getDatabase();
  // So the console output and a file pulled straight afterwards agree with each other.
  checkpointDatabase();

  const version = db.getFirstSync('PRAGMA user_version;');
  console.log(
    `\n===== ${DATABASE_NAME} ===== user_version=${version ? version.user_version : 0} `
    + `(code expects ${SCHEMA_VERSION})`,
  );

  dumpTable('users');
  dumpTable('hikes');
  dumpTable('observations');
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
    console.log(`\n--- ${tableName} (${rows.length} row${rows.length === 1 ? '' : 's'}) ---`);

    if (rows.length === 0) {
      console.log('(empty)');
      return;
    }

    // console.table renders an actual grid in the Metro terminal; the JSON fallback is
    // for the browser console, where nested output is easier to read expanded.
    if (typeof console.table === 'function') {
      console.table(rows);
    } else {
      console.log(JSON.stringify(rows, null, 2));
    }
  } catch (error) {
    // A missing table is information, not a crash: it usually means the migration has
    // not run yet on this install.
    console.log(`\n--- ${tableName} --- could not be read: ${error.message ?? error}`);
  }
}
```

### `db/hikeRepository.js` (javascript)

```javascript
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
```

### `db/observationRepository.js` (javascript)

```javascript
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
```

### `db/userRepository.js` (javascript)

```javascript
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
```

### `model/hike.js` (javascript)

```javascript
import { toIsoDate } from '../util/format';

/**
 * The hike shape, its option lists and its defaults.
 *
 * The option lists are the React Native copy of the string-arrays in the Android app's
 * res/values/strings.xml. Keeping them in one module means the form, the confirmation
 * screen and the search screen all offer exactly the same choices.
 */

export const DIFFICULTY_LEVELS = ['Easy', 'Moderate', 'Hard', 'Severe'];

export const TERRAIN_TYPES = ['Trail', 'Road', 'Mountain', 'Coastal', 'Mixed'];

/**
 * Sensible defaults, as graded in section 4 of the spec.
 *
 * Difficulty defaults to Moderate and group size to 1 because those are the common
 * cases. Parking is deliberately NOT defaulted: "Yes" and "No" are equally likely, so
 * a preselected radio would just get submitted blind without the user reading it.
 */
export const DEFAULT_DIFFICULTY = 'Moderate';
export const DEFAULT_TERRAIN_TYPE = 'Trail';
export const DEFAULT_GROUP_SIZE = 1;

export const MIN_GROUP_SIZE = 1;
export const MAX_GROUP_SIZE = 50;

export const MAX_DURATION_HOURS = 23;
export const MAX_DURATION_MINUTES = 59;

/** 1..50, the same range as the Android NumberPicker, rendered as picker options. */
export const GROUP_SIZE_OPTIONS = Array.from(
  { length: MAX_GROUP_SIZE - MIN_GROUP_SIZE + 1 },
  (unused, index) => MIN_GROUP_SIZE + index,
);

export const HOUR_OPTIONS = Array.from({ length: MAX_DURATION_HOURS + 1 }, (u, i) => i);
export const MINUTE_OPTIONS = Array.from({ length: MAX_DURATION_MINUTES + 1 }, (u, i) => i);

/**
 * A blank form.
 *
 * `length` is held as text, not a number, so validation can tell "left empty" apart
 * from "typed something that is not a number" and show the right message for each.
 * `date` and `parkingAvailable` start null, meaning "not chosen yet".
 */
export function emptyHikeForm() {
  return {
    id: null,
    name: '',
    location: '',
    date: null,
    parkingAvailable: null,
    lengthText: '',
    difficulty: DEFAULT_DIFFICULTY,
    terrainType: DEFAULT_TERRAIN_TYPE,
    estimatedDurationMins: 0,
    groupSize: DEFAULT_GROUP_SIZE,
    description: '',
  };
}

/**
 * Fills the form from a saved hike, for edit mode.
 *
 * Picker values are matched by their string value rather than by index, so reordering
 * an option list can never silently change a saved hike's difficulty or terrain.
 */
export function hikeToForm(hike) {
  return {
    id: hike.id,
    name: hike.name ?? '',
    location: hike.location ?? '',
    date: hike.date ?? null,
    parkingAvailable: hike.parkingAvailable,
    lengthText: hike.length !== null && hike.length !== undefined ? String(hike.length) : '',
    difficulty: DIFFICULTY_LEVELS.includes(hike.difficulty)
      ? hike.difficulty
      : DEFAULT_DIFFICULTY,
    terrainType: TERRAIN_TYPES.includes(hike.terrainType)
      ? hike.terrainType
      : DEFAULT_TERRAIN_TYPE,
    estimatedDurationMins: hike.estimatedDurationMins ?? 0,
    groupSize: hike.groupSize ?? DEFAULT_GROUP_SIZE,
    description: hike.description ?? '',
  };
}

/**
 * Converts the validated form into the object the repository stores.
 * Only called after validateHike has returned no errors, so the length parse is safe.
 */
export function formToHike(form) {
  return {
    id: form.id,
    name: form.name.trim(),
    location: form.location.trim(),
    date: form.date,
    parkingAvailable: form.parkingAvailable,
    length: Number.parseFloat(form.lengthText),
    difficulty: form.difficulty,
    description: form.description.trim(),
    terrainType: form.terrainType,
    estimatedDurationMins: form.estimatedDurationMins,
    groupSize: form.groupSize,
  };
}

/** Today as "yyyy-MM-dd", used to seed the date picker when no date has been chosen. */
export function todayIso() {
  return toIsoDate(new Date());
}
```

### `model/observation.js` (javascript)

```javascript
import { toIsoDateTime } from '../util/format';

/**
 * The observation shape, its category list and its defaults.
 * Categories mirror the observation_categories string-array on Android.
 */

export const OBSERVATION_CATEGORIES = [
  'Wildlife',
  'Vegetation',
  'Weather',
  'Trail condition',
  'Other',
];

/**
 * Category is an optional column, so the picker needs a way to express "none chosen".
 * A picker always holds a selection, so the only way to reach the NULL the schema
 * allows is an explicit empty first option -- which is also what lets a row's meta
 * line omit the category entirely.
 */
export const NO_CATEGORY = '';
export const NO_CATEGORY_LABEL = 'No category';

/**
 * A blank observation form for a given hike.
 *
 * The time defaults to now. The coursework remarks require this explicitly: the user
 * is recording something they are looking at right now, so they must be able to save
 * without touching the time field at all.
 */
export function emptyObservationForm(hikeId) {
  return {
    id: null,
    hikeId,
    observation: '',
    observedAt: toIsoDateTime(new Date()),
    category: NO_CATEGORY,
    comments: '',
  };
}

/** Fills the form from a saved observation, for edit mode. */
export function observationToForm(observation) {
  return {
    id: observation.id,
    hikeId: observation.hikeId,
    observation: observation.observation ?? '',
    observedAt: observation.observedAt,
    category: OBSERVATION_CATEGORIES.includes(observation.category)
      ? observation.category
      : NO_CATEGORY,
    comments: observation.comments ?? '',
  };
}

/** Converts the validated form into the object the repository stores. */
export function formToObservation(form) {
  return {
    id: form.id,
    hikeId: form.hikeId,
    observation: form.observation.trim(),
    observedAt: form.observedAt,
    category: form.category === NO_CATEGORY ? null : form.category,
    comments: form.comments.trim(),
  };
}
```

### `model/validation.js` (javascript)

```javascript
/**
 * Form validation, ported from AddHikeActivity.validateForm() on Android.
 *
 * Each function returns a plain { fieldName: message } map. An empty map means the
 * form is valid. Returning a map rather than a boolean is what lets the screen flag
 * EVERY failing field at once instead of stopping at the first one -- the user sees
 * the full list of problems in a single pass.
 *
 * These messages are shown inline underneath the field they belong to. They are never
 * shown in a toast or an alert (CLAUDE.md section 3).
 */

export const REQUIRED_MESSAGE = 'This field is required';
export const PARKING_MESSAGE = 'Please choose Yes or No';
export const LENGTH_MESSAGE = 'Enter a length greater than 0';

function isBlank(value) {
  return typeof value !== 'string' || value.trim().length === 0;
}

/**
 * Validates the hike form.
 *
 * Difficulty, terrain, duration, group size and description are deliberately absent:
 * a picker always holds a selection so it cannot be empty, and the description is
 * optional. Adding checks for them would only produce errors the user cannot trigger.
 */
export function validateHike(form) {
  const errors = {};

  if (isBlank(form.name)) {
    errors.name = REQUIRED_MESSAGE;
  }

  if (isBlank(form.location)) {
    errors.location = REQUIRED_MESSAGE;
  }

  // The date field cannot be typed into, so the only failure is "never opened the picker".
  if (!form.date) {
    errors.date = REQUIRED_MESSAGE;
  }

  // Strict null check: false is a valid answer here, only null means "not answered".
  if (form.parkingAvailable === null || form.parkingAvailable === undefined) {
    errors.parkingAvailable = PARKING_MESSAGE;
  }

  if (isBlank(form.lengthText)) {
    errors.lengthText = REQUIRED_MESSAGE;
  } else {
    const length = Number.parseFloat(form.lengthText);
    // Number.isFinite rejects NaN and Infinity, so "abc" and a lone "." both fail here
    // rather than reaching the database as a broken REAL value.
    if (!Number.isFinite(length) || length <= 0) {
      errors.lengthText = LENGTH_MESSAGE;
    }
  }

  return errors;
}

/**
 * Validates the observation form.
 *
 * Only the observation text can fail. The time always holds a value because it is
 * seeded with "now" and can only be changed through a picker, and category and
 * comments are optional.
 */
export function validateObservation(form) {
  const errors = {};

  if (isBlank(form.observation)) {
    errors.observation = REQUIRED_MESSAGE;
  }

  return errors;
}

/** True when a validation result contains no errors. */
export function isValid(errors) {
  return Object.keys(errors).length === 0;
}

/* ==========================================================================
   Account validation
   ==========================================================================
   Register, Edit Profile and Change Password all enforce the same rules. They live
   here as single-field functions so the three screens can share them instead of each
   carrying its own copy -- duplicated rules drift, and one screen ends up accepting a
   password another would reject. This is the shared ValidationUtils that TASKS.md asks
   for.
   ========================================================================== */

/** 3-20 characters, letters, digits and underscore only. Anchored so it must match whole. */
const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;

/**
 * A deliberately simple email shape: something, an @, something, a dot, something.
 *
 * It is not trying to be RFC 5322 -- a fully correct email regex is famously enormous
 * and still cannot tell you whether an address exists. Catching obvious typos is all a
 * form can usefully do, and the address is never sent anywhere in this app anyway.
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MIN_PASSWORD_LENGTH = 8;

/** Returns an error message, or null when the value is acceptable. */
export function checkUsername(username) {
  if (isBlank(username)) {
    return REQUIRED_MESSAGE;
  }
  if (!USERNAME_PATTERN.test(username.trim())) {
    return 'Use 3-20 letters, numbers or underscores';
  }
  return null;
}

export function checkEmail(email) {
  if (isBlank(email)) {
    return REQUIRED_MESSAGE;
  }
  if (!EMAIL_PATTERN.test(email.trim())) {
    return 'Enter a valid email address';
  }
  return null;
}

/**
 * At least 8 characters with a letter and a digit.
 *
 * The password is NOT trimmed the way other fields are: a leading or trailing space is
 * a legitimate part of a password, and silently stripping it would mean the password
 * that was registered is not the one the user typed.
 */
export function checkPassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    return REQUIRED_MESSAGE;
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `At least ${MIN_PASSWORD_LENGTH} characters`;
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Include at least one letter and one number';
  }
  return null;
}

export function checkConfirmPassword(password, confirmPassword) {
  if (typeof confirmPassword !== 'string' || confirmPassword.length === 0) {
    return REQUIRED_MESSAGE;
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match';
  }
  return null;
}

/**
 * Validates the register form.
 *
 * `taken` carries the results of the database uniqueness checks, which the screen runs
 * and passes in. Keeping the query out of this module leaves validation as pure
 * functions of their input -- easy to reason about, and testable without a database.
 */
export function validateRegistration(form, taken = {}) {
  const errors = {};

  if (isBlank(form.fullName)) {
    errors.fullName = REQUIRED_MESSAGE;
  }

  errors.username = checkUsername(form.username) ?? (taken.username ? 'Username already taken' : null);
  errors.email = checkEmail(form.email) ?? (taken.email ? 'Email already registered' : null);
  errors.password = checkPassword(form.password);
  errors.confirmPassword = checkConfirmPassword(form.password, form.confirmPassword);

  return dropEmpty(errors);
}

/**
 * Validates the login form.
 *
 * Presence only. Whether the account exists, and whether the password is right, is the
 * database's answer -- and it comes back as one generic message so the form never
 * reveals which of the two was wrong.
 */
export function validateLogin(form) {
  const errors = {};

  if (isBlank(form.identifier)) {
    errors.identifier = REQUIRED_MESSAGE;
  }
  if (typeof form.password !== 'string' || form.password.length === 0) {
    errors.password = REQUIRED_MESSAGE;
  }

  return errors;
}

/** Validates the edit-profile form, reusing the register rules for the shared fields. */
export function validateProfile(form, taken = {}) {
  const errors = {};

  if (isBlank(form.fullName)) {
    errors.fullName = REQUIRED_MESSAGE;
  }

  errors.username = checkUsername(form.username) ?? (taken.username ? 'Username already taken' : null);
  errors.email = checkEmail(form.email) ?? (taken.email ? 'Email already registered' : null);

  return dropEmpty(errors);
}

/** Validates the change-password form. The old password is checked by the database. */
export function validatePasswordChange(form) {
  const errors = {};

  if (typeof form.oldPassword !== 'string' || form.oldPassword.length === 0) {
    errors.oldPassword = REQUIRED_MESSAGE;
  }

  errors.newPassword = checkPassword(form.newPassword);
  errors.confirmPassword = checkConfirmPassword(form.newPassword, form.confirmPassword);

  return dropEmpty(errors);
}

/**
 * Strips the null entries the check* functions return for a valid field.
 *
 * Without this, `errors.username = null` would still be a key, and isValid counts keys
 * -- so a perfectly good form would never be submittable.
 */
function dropEmpty(errors) {
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => Boolean(message)));
}
```

### `util/AuthContext.js` (javascript)

```javascript
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authenticate, getUserById, insertUser } from '../db/userRepository';
import { claimLegacyHikesOnce } from './LegacyHikes';
import * as Session from './SessionManager';

/**
 * Who is signed in, for the whole app.
 *
 * ROUTE GUARDING
 * --------------
 * Android guards each entry-point activity by checking the session in onCreate() and
 * redirecting to LoginActivity. React Navigation has a better answer: the logged-out and
 * logged-in screens live in two different navigators, and App.js renders whichever one
 * matches `user`. The protected screens are therefore never mounted while signed out --
 * there is no route to guard, because the route does not exist. That also solves the
 * back-button problem the Android version has to handle explicitly: logging out unmounts
 * the whole tab navigator, so there is no history left to go back into.
 *
 * `loading` covers the moment before the stored session has been read. Rendering the
 * login screen during it would flash a login form at a user who is already signed in,
 * which is exactly what the Android version avoids by checking the session before
 * calling setContentView.
 */

const AuthContext = createContext({
  user: null,
  loading: true,
  login: async () => false,
  register: async () => ({ ok: false }),
  logout: async () => {},
  refreshUser: () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /**
   * Restore a remembered session on cold start.
   *
   * The stored id is re-read from the database rather than trusted as-is, so the app
   * always shows the current row. It also handles the account having been deleted since
   * the session was written: no row means the session is stale and gets cleared.
   */
  useEffect(() => {
    let cancelled = false;

    async function restore() {
      try {
        const session = await Session.restoreSession();
        if (session) {
          const found = getUserById(session.userId);
          if (found) {
            if (!cancelled) setUser(found);
          } else {
            await Session.logout();
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    restore();
    // Guards against the effect finishing after the provider has unmounted, which would
    // set state on a dead component.
    return () => {
      cancelled = true;
    };
  }, []);

  /**
   * Signs in. Returns true on success, false on any failure.
   *
   * A single boolean is all the caller gets, on purpose: the login screen must show one
   * generic message rather than revealing whether it was the username or the password
   * that was wrong.
   */
  const login = useCallback(async (identifier, password, remember) => {
    const found = authenticate(identifier, password);
    if (!found) {
      return false;
    }

    await Session.createSession(found.id, found.username, remember);
    setUser(found);
    return true;
  }, []);

  /**
   * Creates an account and signs straight into it.
   *
   * Auto-login is deliberate: the user has just proved they know the password by
   * choosing it, so making them type it again immediately is friction for nothing.
   *
   * The result names WHICH field clashed so the register screen can put the error on
   * that field rather than in a popup.
   */
  const register = useCallback(async (form) => {
    // Only the three fields sign-up actually collects. Experience level, home location
    // and bio are left to userRepository's defaults and filled in later on Edit Profile.
    const newId = insertUser(
      {
        username: form.username,
        email: form.email,
        fullName: form.fullName,
      },
      form.password,
    );

    if (newId === -1) {
      return { ok: false, reason: 'taken' };
    }

    const created = getUserById(newId);
    await Session.createSession(created.id, created.username, true);

    // Hikes saved before accounts existed have no owner and would otherwise be invisible
    // to everyone now that queries are scoped. The very first account created after the
    // upgrade adopts them; the helper's one-shot flag makes sure a second registration
    // cannot repeat it. Only reached once insertUser has actually succeeded, so a
    // rejected sign-up never claims anything.
    await claimLegacyHikesOnce(created.id);

    setUser(created);
    return { ok: true, user: created };
  }, []);

  const logout = useCallback(async () => {
    await Session.logout();
    setUser(null);
  }, []);

  /**
   * Re-reads the signed-in user from the database.
   *
   * Called after the profile is edited or the password changed, so every screen reading
   * `user` shows the saved values rather than a stale copy from login time.
   */
  const refreshUser = useCallback(() => {
    setUser((current) => (current ? getUserById(current.id) : null));
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}
```

### `util/difficultyStyle.js` (javascript)

```javascript
/**
 * Maps a hike's difficulty onto the colours that represent it.
 * Ported from the Android app's util/DifficultyStyle.java.
 *
 * Difficulty is shown in three places -- the list row's chip, the same row's leading
 * strip, and the hero chip on the detail and confirmation screens -- so the mapping
 * lives here rather than being repeated (and drifting) in each of them.
 *
 * Every level returns a *pair* of colours: a container to fill with, and the colour to
 * draw content on top of it. Picking them in pairs is what guarantees the text stays
 * readable in both light and dark mode, since each name resolves to a different value
 * in `darkColors`.
 *
 * Colour is never the only signal: the chip always carries the word "Easy", "Hard" and
 * so on, so a user who cannot separate the hues loses nothing.
 */

/**
 * The keys are the literal values written into the hikes table (see DIFFICULTY_LEVELS
 * in model/hike.js), lower-cased so a stored value's casing cannot miss the lookup.
 */
const DIFFICULTY_ROLES = {
  easy: ['difficultyEasyContainer', 'difficultyEasyOnContainer'],
  moderate: ['difficultyModerateContainer', 'difficultyModerateOnContainer'],
  hard: ['difficultyHardContainer', 'difficultyHardOnContainer'],
  severe: ['difficultySevereContainer', 'difficultySevereOnContainer'],
};

/**
 * The container / on-container pair for a difficulty.
 *
 * Anything unrecognised -- a null from a malformed row, or a value from a future
 * release -- falls back to the neutral secondary container rather than throwing, so
 * the list still renders.
 *
 * @param colors     the active scheme from ThemeContext
 * @param difficulty the stored difficulty value, possibly null
 * @returns {{ container: string, onContainer: string }}
 */
export function difficultyColors(colors, difficulty) {
  const key = typeof difficulty === 'string' ? difficulty.trim().toLowerCase() : '';
  const roles = DIFFICULTY_ROLES[key];

  if (!roles) {
    return { container: colors.secondaryContainer, onContainer: colors.onSecondaryContainer };
  }
  return { container: colors[roles[0]], onContainer: colors[roles[1]] };
}
```

### `util/format.js` (javascript)

```javascript
/**
 * Display formatting, ported from Android's util/HikeFormatter.java.
 *
 * ANDROID_APP_SPEC.md section 9 requires one shared formatting module so the form,
 * confirmation, list and detail screens format identically. Every formatter here
 * falls back to the raw value if parsing fails, so bad data is displayed rather
 * than crashing the screen.
 */

// Fixed English names rather than toLocaleDateString(). The spec pins the output to
// "Sat, 12 Jul 2025"; toLocaleDateString would follow the device locale and produce a
// different string on a non-English emulator, breaking parity with the Android app.
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/** Shown wherever an optional value was left blank. */
export const EM_DASH = '—';

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/;

function pad2(value) {
  return value < 10 ? `0${value}` : String(value);
}

/**
 * Parse "yyyy-MM-dd" into a Date in LOCAL time.
 *
 * Deliberately not `new Date(iso)`: the JavaScript engine treats a bare date-only
 * string as UTC midnight, so in any timezone behind UTC the resulting Date falls on
 * the previous day and the list would show the wrong date. Splitting the parts by
 * hand and using the Date(y, m, d) constructor keeps it local.
 */
export function parseIsoDate(iso) {
  if (typeof iso !== 'string') return null;
  const parts = ISO_DATE.exec(iso.trim());
  if (!parts) return null;
  const date = new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Parse "yyyy-MM-dd HH:mm" into a Date in local time. Same reasoning as above. */
export function parseIsoDateTime(iso) {
  if (typeof iso !== 'string') return null;
  const parts = ISO_DATE_TIME.exec(iso.trim());
  if (!parts) return null;
  const date = new Date(
    Number(parts[1]),
    Number(parts[2]) - 1,
    Number(parts[3]),
    Number(parts[4]),
    Number(parts[5]),
  );
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Date -> "yyyy-MM-dd". This is the storage format for hikes.date. */
export function toIsoDate(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** Date -> "yyyy-MM-dd HH:mm". This is the storage format for observations.observed_at. */
export function toIsoDateTime(date) {
  return `${toIsoDate(date)} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/** "2025-07-12" -> "Sat, 12 Jul 2025". Used by the list, detail and confirm screens. */
export function formatHikeDate(iso) {
  const date = parseIsoDate(iso);
  if (!date) return iso || EM_DASH;
  return `${DAY_NAMES[date.getDay()]}, ${pad2(date.getDate())} `
    + `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * "2025-07-12" -> "12 Jul 2025".
 * The compact form, because the search screen puts two date fields side by side.
 */
export function formatSearchDate(iso) {
  const date = parseIsoDate(iso);
  if (!date) return iso || '';
  return `${pad2(date.getDate())} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

/** "2025-07-12 14:30" -> "Sat, 12 Jul 2025 14:30". */
export function formatObservationDateTime(iso) {
  const date = parseIsoDateTime(iso);
  if (!date) return iso || EM_DASH;
  return `${DAY_NAMES[date.getDay()]}, ${pad2(date.getDate())} `
    + `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()} `
    + `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/**
 * Total minutes -> "2h 05m".
 * Duration is stored as one integer of total minutes (not hours + minutes), so the
 * split back out happens only at display time.
 */
export function formatDuration(totalMinutes) {
  const total = Number(totalMinutes);
  if (!Number.isFinite(total) || total < 0) return EM_DASH;
  return `${Math.floor(total / 60)}h ${pad2(total % 60)}m`;
}

/** 12.5 -> "12.5 km". */
export function formatLength(km) {
  const value = Number(km);
  if (!Number.isFinite(value)) return EM_DASH;
  return `${value} km`;
}

/** 1 / 0 / true / false -> "Yes" / "No". */
export function formatParking(parkingAvailable) {
  return parkingAvailable ? 'Yes' : 'No';
}

/** Any blank optional value renders as an em dash rather than an empty gap. */
export function orDash(value) {
  if (value === null || value === undefined) return EM_DASH;
  const text = String(value).trim();
  return text.length > 0 ? text : EM_DASH;
}
```

### `util/LegacyHikes.js` (javascript)

```javascript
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
```

### `util/ProfileStore.js` (javascript)

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Small key/value settings, stored with AsyncStorage -- the React Native equivalent of
 * Android's SharedPreferences.
 *
 * This module used to hold the profile as well. It no longer does: since schema v3 the
 * profile is a row in the `users` table owned by the logged-in account, read and written
 * through db/userRepository. What is left here is genuinely device-level rather than
 * account-level -- the theme is a property of this phone, not of whoever is signed in,
 * so it deliberately survives logging out and is shared by every account.
 *
 * Session keys live in SessionManager rather than here, so there is one obvious place to
 * look for anything security related.
 */

const SETTINGS_KEY = '@settings_data';

const DEFAULT_SETTINGS = { theme: 'System Default' };

export const getSettings = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(SETTINGS_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : { ...DEFAULT_SETTINGS };
  } catch (e) {
    // A corrupted or unreadable value falls back to the defaults rather than throwing:
    // the app must still start even if this store is unusable.
    console.error('Error reading settings', e);
    return { ...DEFAULT_SETTINGS };
  }
};

export const saveSettings = async (settings) => {
  try {
    const jsonValue = JSON.stringify(settings);
    await AsyncStorage.setItem(SETTINGS_KEY, jsonValue);
  } catch (e) {
    console.error('Error saving settings', e);
  }
};
```

### `util/SessionManager.js` (javascript)

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Who is logged in, remembered across app launches.
 * The React Native counterpart of Android's util/SessionManager.java, which wraps
 * SharedPreferences -- AsyncStorage is the same idea: a small key/value store on disk.
 *
 * WHAT IS DELIBERATELY NOT STORED
 * -------------------------------
 * The password. AsyncStorage is not encrypted, so anything written here is readable by
 * anyone with access to the app's data directory. The session holds the user id, which
 * is useless on its own: it identifies a row, it does not prove anyone knows the
 * password. This stays true now that the users table stores passwords in plaintext --
 * the password lives in exactly one place, and this is not it.
 *
 * The username is stored alongside it purely so a returning user can be greeted without
 * a database read before the first screen paints.
 */

const USER_ID_KEY = '@session_user_id';
const USERNAME_KEY = '@session_username';
const REMEMBER_KEY = '@session_remember';

/** Returned by getLoggedInUserId when nobody is logged in, matching the Android API. */
export const NO_USER = -1;

/**
 * Starts a session.
 *
 * `remember` is the "Remember me" tick box on the login screen. When it is false the
 * session is still written -- the app has to know who is logged in while it is running
 * -- but it is flagged as session-only, and restoreSession clears it on the next cold
 * start. That is the behaviour a user expects on a shared or borrowed phone.
 */
export async function createSession(userId, username, remember = true) {
  await AsyncStorage.multiSet([
    [USER_ID_KEY, String(userId)],
    [USERNAME_KEY, username ?? ''],
    [REMEMBER_KEY, remember ? 'true' : 'false'],
  ]);
}

/**
 * The session to resume on a cold start, or null if there is none.
 *
 * This is where a not-remembered session is discarded. Android does it by clearing the
 * key in the last activity's onDestroy(); a React Native app cannot rely on being told
 * it is closing, so the check is made on the way back in instead -- which is more
 * reliable, because it also covers the app being killed by the OS rather than closed.
 */
export async function restoreSession() {
  const entries = await AsyncStorage.multiGet([USER_ID_KEY, USERNAME_KEY, REMEMBER_KEY]);
  const values = Object.fromEntries(entries);

  const storedId = values[USER_ID_KEY];
  if (!storedId) {
    return null;
  }

  if (values[REMEMBER_KEY] !== 'true') {
    await logout();
    return null;
  }

  const userId = Number.parseInt(storedId, 10);
  if (!Number.isFinite(userId) || userId < 0) {
    // A corrupted value is treated as no session rather than being trusted.
    await logout();
    return null;
  }

  return { userId, username: values[USERNAME_KEY] ?? '' };
}

/** The logged-in user's id, or NO_USER. */
export async function getLoggedInUserId() {
  const stored = await AsyncStorage.getItem(USER_ID_KEY);
  if (!stored) {
    return NO_USER;
  }
  const userId = Number.parseInt(stored, 10);
  return Number.isFinite(userId) ? userId : NO_USER;
}

export async function isLoggedIn() {
  return (await getLoggedInUserId()) !== NO_USER;
}

/** Ends the session by removing every key, so nothing is left half-cleared. */
export async function logout() {
  await AsyncStorage.multiRemove([USER_ID_KEY, USERNAME_KEY, REMEMBER_KEY]);
}
```

### `util/theme.js` (javascript)

```javascript
/**
 * Design tokens shared by every screen.
 *
 * These are the Android app's res/values resources transcribed one for one:
 * colors.xml / values-night/colors.xml become `lightColors` / `darkColors`, dimens.xml
 * becomes `spacing`, `fontSize`, `radius` and `sizes`, and styles.xml's type scale
 * becomes `typeStyle`. Keeping them in one module is the React Native equivalent of
 * Android's resource files: no screen hardcodes a colour or a spacing value, so the two
 * apps can be put side by side in the report and match.
 *
 * The palette is the same "forest trail" Material 3 scheme. Every role comes as a pair
 * (a fill, and the colour of the content drawn on it) so contrast is guaranteed by
 * construction rather than by eye, and the *same names* carry different values in dark
 * mode -- which is why no component ever needs a "if dark then..." branch.
 */

export const lightColors = {
  // ===== Primary: deep pine green. Brand actions, FAB, selected states. =====
  primary: '#1F6B45',
  onPrimary: '#FFFFFF',
  primaryContainer: '#A7F2C5',
  onPrimaryContainer: '#00210F',

  // ===== Secondary: muted sage. Supporting chips and quieter surfaces. =====
  secondary: '#4E6355',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#D1E8D6',
  onSecondaryContainer: '#0B1F14',

  // ===== Tertiary: trail-marker amber. Accents that must not read as "primary". =====
  tertiary: '#8A5A00',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#FFDDAE',
  onTertiaryContainer: '#2B1700',

  // ===== Error =====
  error: '#BA1A1A',
  onError: '#FFFFFF',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#410002',

  // ===== Neutrals =====
  // The surface *container* roles are the M3 replacement for "elevate a card with a
  // shadow": a card is separated from the page by a slightly different tone, which
  // still reads in dark mode where a shadow is invisible.
  background: '#F6FBF5',
  onBackground: '#171D19',
  surface: '#F6FBF5',
  onSurface: '#171D19',
  surfaceVariant: '#DCE5DC',
  onSurfaceVariant: '#414942',
  surfaceContainerLow: '#F0F6EF',
  surfaceContainer: '#EAF1E9',
  surfaceContainerHigh: '#E5EBE3',
  surfaceContainerHighest: '#DFE5DD',
  outline: '#717972',
  outlineVariant: '#C1C9C0',
  inverseSurface: '#2C322D',
  inverseOnSurface: '#EDF2EA',
  scrim: 'rgba(0, 0, 0, 0.6)',

  // ===== Difficulty scale =====
  // Difficulty is the one value in the app that carries a warning, so it is colour
  // coded on a green -> amber -> orange -> red ramp. Each level is a container /
  // on-container pair used as a chip background and its text, which keeps the contrast
  // ratio fixed regardless of level. Colour is never the only cue -- the chip always
  // carries the word as well, so the meaning survives for a colour-blind user.
  difficultyEasyContainer: '#C6EBCF',
  difficultyEasyOnContainer: '#0B4A21',
  difficultyModerateContainer: '#FFEBBF',
  difficultyModerateOnContainer: '#5C4200',
  difficultyHardContainer: '#FFDFC8',
  difficultyHardOnContainer: '#7A3600',
  difficultySevereContainer: '#FFDAD6',
  difficultySevereOnContainer: '#8C1D18',
};

export const darkColors = {
  // Dark mode is not "the light palette inverted". Saturated fills that look right on
  // white glare on black, so the primary/secondary/tertiary roles swap with their
  // containers: the light scheme's dark container becomes the fill and its pale tone
  // becomes the content colour.
  primary: '#8BD5A8',
  onPrimary: '#00391F',
  primaryContainer: '#00522F',
  onPrimaryContainer: '#A7F2C5',

  secondary: '#B5CCBB',
  onSecondary: '#21372A',
  secondaryContainer: '#374B3E',
  onSecondaryContainer: '#D1E8D6',

  tertiary: '#F0BE6E',
  onTertiary: '#472A00',
  tertiaryContainer: '#683E00',
  onTertiaryContainer: '#FFDDAE',

  error: '#FFB4AB',
  onError: '#690005',
  errorContainer: '#93000A',
  onErrorContainer: '#FFDAD6',

  // The container tones step *up* from the background as elevation increases, because
  // a drop shadow is effectively invisible against a dark surface.
  background: '#0F150F',
  onBackground: '#DFE4DC',
  surface: '#0F150F',
  onSurface: '#DFE4DC',
  surfaceVariant: '#414942',
  onSurfaceVariant: '#C1C9C0',
  surfaceContainerLow: '#171D17',
  surfaceContainer: '#1B211B',
  surfaceContainerHigh: '#262C25',
  surfaceContainerHighest: '#313630',
  outline: '#8B938B',
  outlineVariant: '#414942',
  inverseSurface: '#DFE4DC',
  inverseOnSurface: '#2C322D',
  scrim: 'rgba(0, 0, 0, 0.6)',

  // Difficulty scale: dim the fills, lift the text.
  difficultyEasyContainer: '#1E4230',
  difficultyEasyOnContainer: '#A7F2C5',
  difficultyModerateContainer: '#4A3708',
  difficultyModerateOnContainer: '#FFD98A',
  difficultyHardContainer: '#4E2A12',
  difficultyHardOnContainer: '#FFB784',
  difficultySevereContainer: '#5C1614',
  difficultySevereOnContainer: '#FFB4AB',
};

/**
 * Legacy role aliases.
 *
 * The screens were originally written against a smaller palette. Rather than leave two
 * overlapping sets of colour names in the app, the old names are kept as pointers at
 * the M3 role that replaced each of them, exactly as `on_surface_muted` and `error_red`
 * survive as aliases at the bottom of the Android colors.xml.
 */
function withAliases(scheme) {
  return {
    ...scheme,
    onSurfaceMuted: scheme.onSurfaceVariant,
    white: scheme.surfaceContainerLow,
    border: scheme.outline,
    divider: scheme.outlineVariant,
  };
}

Object.assign(lightColors, withAliases(lightColors));
Object.assign(darkColors, withAliases(darkColors));

/** Spacing: a 4dp grid. Every margin and padding in the app is one of these. */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

/** The horizontal breathing room every screen's content sits inside. */
export const screenGutter = 20;

/**
 * Bottom padding for scrolling content on screens with a floating action button, so
 * the last row can be scrolled clear of the FAB instead of hiding underneath it.
 */
export const listBottomInset = 96;

/** Type scale, in sp. */
export const fontSize = {
  display: 32,
  headline: 24,
  title: 20,
  titleSmall: 17,
  body: 16,
  caption: 14,
  label: 12,
};

/**
 * The type scale as ready-made style objects, the equivalent of the
 * TextAppearance.MHike.* styles. Screens choose a *role* (display / headline / title /
 * body / label) rather than a size, which is what keeps hierarchy consistent between
 * screens.
 *
 * Colour is deliberately not included: the same role is drawn on a page in one colour
 * and inside an accent card in another, so each caller supplies it. Android's
 * letterSpacing is in em, so the values below are the em figure multiplied by the size
 * (React Native's letterSpacing is in points).
 */
export const typeStyle = {
  display: { fontSize: fontSize.display, fontWeight: '700', letterSpacing: -0.64 },
  headline: { fontSize: fontSize.headline, fontWeight: '700', letterSpacing: -0.36 },
  title: { fontSize: fontSize.title, fontWeight: '700' },
  titleSmall: { fontSize: fontSize.titleSmall, fontWeight: '700' },
  body: { fontSize: fontSize.body, lineHeight: 20 },
  caption: { fontSize: fontSize.caption, lineHeight: 17 },
  // Small, wide-tracked, upper-case text for field labels and section headers. The
  // letter spacing is what stops a 12sp all-caps label from looking cramped.
  overline: {
    fontSize: fontSize.label,
    fontWeight: '700',
    letterSpacing: 1.08,
    textTransform: 'uppercase',
  },
};

/** Shape: one radius scale, matching the theme's shape appearances. */
export const radius = {
  sm: 10,
  md: 18,
  lg: 26,
  pill: 999,

  // Legacy names, pointed at the scale above.
  field: 10,
  hikeCard: 18,
  observationCard: 18,
};

/**
 * Component dimensions.
 *
 * `touchTarget` is the Android accessibility floor: nothing tappable is ever smaller.
 */
export const sizes = {
  iconSm: 16,
  iconMd: 20,
  iconLg: 24,
  touchTarget: 48,
  buttonHeight: 56,
  avatar: 96,
  avatarText: 36,
  badge: 40,
  emptyArt: 88,
  accentStrip: 5,
};

/**
 * Elevation.
 *
 * Zero on purpose. Cards are separated from the page by a tone and a hairline outline
 * rather than a shadow, because a shadow is invisible in dark mode -- the same decision
 * as `elevation_card = 0dp` in the Android dimens.xml. Only the FAB, which floats over
 * content in both modes, keeps a real shadow.
 */
export const elevation = {
  card: 0,
  hikeCard: 0,
  observationCard: 0,
  fab: 6,
};
```

### `util/ThemeContext.js` (javascript)

```javascript
import React, { createContext, useState, useEffect, useContext } from 'react';
import { Appearance } from 'react-native';
import { getSettings, saveSettings } from './ProfileStore';
import { lightColors, darkColors } from './theme';

export const ThemeContext = createContext({
  themePreference: 'System Default',
  isDark: false,
  colors: lightColors,
  setThemePreference: async () => {},
});

export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }) {
  const [themePreference, setThemePreference] = useState('System Default');
  const [systemScheme, setSystemScheme] = useState(Appearance.getColorScheme());

  useEffect(() => {
    getSettings().then((settings) => {
      setThemePreference(settings.theme || 'System Default');
    });

    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemScheme(colorScheme);
    });
    return () => subscription.remove();
  }, []);

  const changeTheme = async (newTheme) => {
    setThemePreference(newTheme);
    await saveSettings({ theme: newTheme });
  };

  const isDark =
    themePreference === 'Dark' ||
    (themePreference === 'System Default' && systemScheme === 'dark');

  const colors = isDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ themePreference, isDark, colors, setThemePreference: changeTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
```

### `util/toast.js` (javascript)

```javascript
import { Alert, Platform, ToastAndroid } from 'react-native';

/**
 * Brief confirmation message after a save or delete.
 *
 * The Android app uses Toast for "Hike saved" / "Hike deleted" / "All hikes deleted".
 * React Native exposes ToastAndroid only on Android, so on iOS this degrades to a
 * one-button alert. These are success confirmations, never validation errors --
 * validation is always shown inline on the field (CLAUDE.md section 3).
 */
export function showToast(message) {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert(message);
  }
}
```

---

## 5. Feature mapping

CLAUDE.md section 7 assigns letters a-g to the required features; this app (the
React Native prototype) is scoped to repeat only a and b, with c and d ported as extra
work, and further extras added under g. Feature h below is an extra not named in
CLAUDE.md's table but present in the shipped code (offline accounts + per-account
ownership), tracked as an additional g-style extra in `TASKS.md`.

| Feature | Requirement (CLAUDE.md §7) | Where it lives in this app | Status |
| --- | --- | --- | --- |
| a | Hike form with all fields, validation, confirmation screen the user can go back and edit | `screens/AddHikeScreen.js` (form + validation via `model/validation.js#validateHike`) → `screens/ConfirmHikeScreen.js` (read-only review; "Edit" navigates back to the form with state preserved) | Done (as feature e, see below) |
| b | Save to SQLite; list all hikes, open one, edit it, delete one, delete all | `db/hikeRepository.js` (`insertHike`/`updateHike`/`getAllHikes`/`getHikeById`/`deleteHike`/`deleteAllHikes`); `screens/HikeListScreen.js` (list + delete-all via `components/OverflowMenu.js`); `screens/HikeDetailScreen.js` (open/delete one) | Done (as feature f, see below) |
| c | Add multiple observations to a hike; view, edit, delete each one | `db/observationRepository.js`; `screens/AddObservationScreen.js` (add/edit); `screens/HikeDetailScreen.js` (list + delete, via `components/ObservationRow.js`) | Done — ported as an extra; c is an Android-column requirement but the RN app implements it too |
| d | Search by partial name; advanced search on name, location, length and date together | `db/hikeRepository.js#searchHikes` (LIKE on name/location, range on length, range on date, all combinable); `screens/SearchScreen.js` (basic name box + collapsible advanced panel) | Done — ported as an extra, same caveat as c |
| e | Same hike form as feature a, including validation and confirmation screen (React Native) | Same files as row "a" above — `screens/AddHikeScreen.js` + `screens/ConfirmHikeScreen.js` | Done |
| f | Same storage as feature b, using expo-sqlite (React Native) | Same files as row "b" above — `db/hikeRepository.js` on `expo-sqlite` (`db/database.js`) | Done |
| g | Extra features chosen by the student, added on top of a-f | GPS autofill of the Location field (`screens/AddHikeScreen.js`, `expo-location`); full Material-3-style theming incl. light/dark mode (`util/theme.js`, `util/ThemeContext.js`, `screens/SettingsScreen.js`); observations (feature c, listed separately above); search (feature d, listed separately above) | Done |
| h (unlettered in CLAUDE.md) | Offline user accounts and per-account hike ownership — a student-chosen extra beyond the CLAUDE.md table, tracked in `TASKS.md` under "(g)" bullets | `db/userRepository.js`, `util/AuthContext.js`, `util/SessionManager.js`, `util/LegacyHikes.js`, `screens/LoginScreen.js`, `screens/RegisterScreen.js`, `screens/ProfileScreen.js`, `screens/EditProfileScreen.js`, `screens/ChangePasswordScreen.js`; ownership enforced by `OWNED_BY_USER` in `db/hikeRepository.js` and the `ownsHike` check in `db/observationRepository.js` | Done |

---

## 6. Known gaps and honest status notes

These are the discrepancies, trade-offs and loose ends found while assembling this
export. None of them are hidden inside the source dump above — each is called out again
here so the report and the demo do not have to be the moment they are first admitted.

1. **Passwords are stored in plaintext, not hashed.** `db/database.js`'s `users` table
   has a single `password TEXT NOT NULL` column holding exactly what the user typed
   (see the long comment at the top of `db/userRepository.js`). An earlier build salted
   and hashed with `expo-crypto`; that was deliberately removed for this coursework
   build so the stored value can be read straight out of the table during a demo. The
   cost is real and stated plainly in-code: anyone who can pull `mhike.db` off the
   device can read every account's password. Acceptable only because this is a local,
   single-device build with no real accounts — say so unprompted in the demo rather than
   waiting to be asked.

2. **`expo-crypto` is an unused dependency.** It remains in `package.json`
   (`~15.0.9`) from the earlier hashing implementation, but no file under `db/`,
   `util/`, `screens/`, or `components/` imports it any more. `TASKS.md`'s "Still to
   verify on a device" section already flags this — left installed rather than removed
   unasked, per CLAUDE.md's "never add/remove a library without asking" spirit applied
   defensively to removal too.

3. **The v4 schema migration is destructive.** `db/database.js#migrate` drops and
   recreates `observations`, `hikes` and `users` for any database below schema version
   4, because a password hash cannot be reversed into the plaintext value the new
   column needs. Every account and hike created under a pre-v4 build is lost on first
   launch after upgrading. This is documented in the function's own comment and in
   `TASKS.md`, and it is the one place in the schema history that is not purely
   additive.

4. **No explicit `expo-location` permission block in `app.json`.** `screens/AddHikeScreen.js`
   calls `Location.requestForegroundPermissionsAsync()` for GPS autofill of the Location
   field, and `expo-location` is a listed dependency, but `app.json`'s `plugins` array
   only lists `expo-sqlite`, `@react-native-community/datetimepicker` and `expo-font` —
   there is no `expo-location` plugin entry and no explicit `android.permissions` array.
   The permission prompt therefore relies entirely on Expo's default managed-workflow
   plugin behaviour rather than an explicit declaration. Flagged in section 1 of this
   export as well.

5. **`refactor_theme.js` is a one-off migration script, not part of the running app.**
   It mechanically rewrote screens/components to import colours from `ThemeContext`
   instead of a static import, via regex text replacement over the source tree. It is
   dumped verbatim in section 4 for completeness (it is a hand-written file that shipped
   in the repo) but `App.js` never imports or runs it, and it has no role in the app a
   marker would open on a device.

6. **`db/debugDump.js` is dev-only and deliberately unreferenced.** Nothing in
   `screens/`, `components/`, or `App.js` imports `dumpDatabase`/`checkpointDatabase`, so
   it cannot execute in the build that gets marked. It also prints the plaintext
   `password` column to the console when it IS invoked by hand — the file's own header
   comment warns not to leave that call in place or screenshot it with a real password.

7. **No automated tests exist anywhere in this project.** `package.json` declares no
   test runner and no `test` script. All correctness claims in this export (e.g. that
   `validateHike` rejects a non-numeric length, or that `searchHikes` combines its six
   optional criteria correctly) are based on reading the source, not on a passing test
   suite — there isn't one to run.

8. **Two apps, two schemas maintained by hand, no shared source of truth in code.**
   CLAUDE.md section 5 requires this app's SQLite schema to match the Android app's
   "exactly — same table names, same column names, same date formats," and the header
   fact table in section 1 confirms the `CREATE TABLE` statements in `db/database.js`
   are transcribed from the Android DDL. But the two schemas live in two separate files
   in two separate codebases with no shared definition or generated check between them
   — parity is asserted in comments, not enforced by tooling. A future edit to one
   schema with no matching edit to the other would not be caught automatically.

9. **The `docs/ANDROID_APP_SPEC.md` cross-references in the source comments
   (`db/database.js`, `screens/AboutScreen.js`, etc.) point at a file outside this
   project's own `db/`/`model`/`util`/`screens`/`components` tree.** Per CLAUDE.md
   section 2, `docs/spec-parity.md`, if it exists, is the authority over the Android
   schema and CLAUDE.md itself where they disagree — this export does not attempt to
   adjudicate that; it only records that the RN code's comments assume that document's
   contents and this export does not reproduce it (see section 3b, excluded as
   documentation rather than RN app source).

10. **`assets/*.png` are excluded from the verbatim dump as binary files** (icon,
    splash icon, favicon, and three Android adaptive-icon layers) — listed by path and
    reason in section 3b, but their pixel content is not, and cannot be, reproduced as
    text in this export.
