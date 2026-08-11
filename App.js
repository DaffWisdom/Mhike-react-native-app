// Imported from the specific icon module rather than the '@expo/vector-icons' barrel.
// The barrel re-exports all 19 icon families, which makes Metro bundle every one of
// their font files (~3.6 MB) even though only MaterialIcons is used.
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { getDatabase } from "./db/database";
import AboutScreen from "./screens/AboutScreen";
import AddHikeScreen from "./screens/AddHikeScreen";
import AddObservationScreen from "./screens/AddObservationScreen";
import ChangePasswordScreen from "./screens/ChangePasswordScreen";
import ConfirmHikeScreen from "./screens/ConfirmHikeScreen";
import EditProfileScreen from "./screens/EditProfileScreen";
import HikeDetailScreen from "./screens/HikeDetailScreen";
import HikeListScreen from "./screens/HikeListScreen";
import LoginScreen from "./screens/LoginScreen";
import ProfileScreen from "./screens/ProfileScreen";
import RegisterScreen from "./screens/RegisterScreen";
import SearchScreen from "./screens/SearchScreen";
import SettingsScreen from "./screens/SettingsScreen";
import { AuthProvider, useAuth } from "./util/AuthContext";
import { ThemeProvider, useTheme } from "./util/ThemeContext";
import { fontSize, spacing, typeStyle } from "./util/theme";
import { dumpDatabase } from "./db/debugDump";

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
        options={{ title: "Create account" }}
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
      <HikesStack.Screen
        name="HikeList"
        component={HikeListScreen}
        options={hikeListOptions}
      />
      <HikesStack.Screen name="AddHike" component={AddHikeScreen} />
      <HikesStack.Screen
        name="ConfirmHike"
        component={ConfirmHikeScreen}
        options={confirmOptions}
      />
      <HikesStack.Screen
        name="HikeDetail"
        component={HikeDetailScreen}
        options={detailOptions}
      />
      <HikesStack.Screen
        name="AddObservation"
        component={AddObservationScreen}
      />
      <HikesStack.Screen
        name="Settings"
        component={SettingsScreen}
        options={settingsOptions}
      />
    </HikesStack.Navigator>
  );
}

function ProfileStackNavigator() {
  const { colors } = useTheme();
  return (
    <ProfileStack.Navigator screenOptions={getStackScreenOptions(colors)}>
      <ProfileStack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: "Profile" }}
      />
      <ProfileStack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{ title: "Edit Profile" }}
      />
      <ProfileStack.Screen
        name="ChangePassword"
        component={ChangePasswordScreen}
        options={{ title: "Change Password" }}
      />
      <ProfileStack.Screen
        name="Settings"
        component={SettingsScreen}
        options={settingsOptions}
      />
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
      dumpDatabase();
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
      <StatusBar style={isDark ? "light" : "dark"} />
      <NavigationContainer>
        {user ? (
          <Tab.Navigator screenOptions={getTabScreenOptions(colors)}>
            <Tab.Screen
              name="Hikes"
              component={HikesStackNavigator}
              options={hikesTabOptions}
            />
            <Tab.Screen
              name="Search"
              component={SearchScreen}
              options={searchTabOptions}
            />
            <Tab.Screen
              name="ProfileTab"
              component={ProfileStackNavigator}
              options={profileTabOptions}
            />
            <Tab.Screen
              name="About"
              component={AboutScreen}
              options={aboutTabOptions}
            />
          </Tab.Navigator>
        ) : (
          <AuthNavigator />
        )}
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const getStyles = (colors) =>
  StyleSheet.create({
    centered: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: spacing.lg,
      backgroundColor: colors.surface,
    },
    errorTitle: {
      ...typeStyle.title,
      color: colors.error,
      marginBottom: spacing.sm,
      textAlign: "center",
    },
    errorBody: {
      ...typeStyle.body,
      color: colors.onSurface,
      textAlign: "center",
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
      fontWeight: "600",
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
    tabBarActiveBackgroundColor: "transparent",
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
  tabBarIcon: ({ color, size }) => (
    <MaterialIcons name="terrain" color={color} size={size} />
  ),
};

const searchTabOptions = {
  tabBarIcon: ({ color, size }) => (
    <MaterialIcons name="search" color={color} size={size} />
  ),
};

const aboutTabOptions = {
  tabBarIcon: ({ color, size }) => (
    <MaterialIcons name="info-outline" color={color} size={size} />
  ),
};

const profileTabOptions = {
  title: "Profile",
  headerShown: false,
  tabBarIcon: ({ color, size }) => (
    <MaterialIcons name="person" color={color} size={size} />
  ),
};

const hikeListOptions = { title: "Hikes" };
const confirmOptions = { title: "Review Hike" };
const detailOptions = { title: "Hike Details" };
const settingsOptions = { title: "Settings" };
