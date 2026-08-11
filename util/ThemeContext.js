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
