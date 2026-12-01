import React, { createContext, useContext, useMemo, useState } from 'react';
import { ColorPalette, darkColors, lightColors } from '../theme';

export type Shortcut = {
  id: string;
  label: string;
  description?: string;
  icon: string;
  route: string;
};

export type ThemeMode = 'light' | 'dark';

type AppContextValue = {
  userName: string;
  setUserName: (name: string) => void;
  shortcuts: Shortcut[];
  themeMode: ThemeMode;
  toggleTheme: () => void;
  colors: ColorPalette;
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [userName, setUserName] = useState('Ramesh');
  const [themeMode, setThemeMode] = useState<ThemeMode>('light');

  const shortcuts = useMemo<Shortcut[]>(
    () => [
      {
        id: 'material-required',
        label: 'Material Required',
        description: 'Request and track required materials',
        icon: 'cube-outline',
        route: '/material-required',
      },
    ],
    [],
  );

  const colors = themeMode === 'dark' ? darkColors : lightColors;

  const toggleTheme = () =>
    setThemeMode((prev) => (prev === 'light' ? 'dark' : 'light'));

  const value = useMemo<AppContextValue>(
    () => ({ userName, setUserName, shortcuts, themeMode, toggleTheme, colors }),
    [userName, shortcuts, themeMode, colors],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}