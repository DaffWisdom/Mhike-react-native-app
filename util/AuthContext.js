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
