import { createContext, use, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { darkColors, lightColors, type Colors } from './colors';

interface Theme {
  colors: Colors;
  dark: boolean;
  toggle: () => void;
}

const ThemeContext = createContext<Theme | null>(null);

/** Segue o tema do sistema até a pessoa escolher um manualmente. */
export function AppThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [override, setOverride] = useState<boolean | null>(null);
  const dark = override ?? system === 'dark';

  const value = useMemo(
    () => ({ colors: dark ? darkColors : lightColors, dark, toggle: () => setOverride(!dark) }),
    [dark],
  );
  return <ThemeContext value={value}>{children}</ThemeContext>;
}

export function useAppTheme() {
  const theme = use(ThemeContext);
  if (!theme) throw new Error('useAppTheme precisa estar dentro de <AppThemeProvider>');
  return theme;
}
