import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { createAppTheme } from '../theme/theme';
import { STORAGE_KEYS } from '../constants/textos';

interface ThemeModeContextType {
  modoEscuro: boolean;
  alternarModoEscuro: () => void;
  definirModoEscuro: (ativo: boolean) => void;
}

const ThemeModeContext = createContext<ThemeModeContextType | undefined>(undefined);

function lerModoEscuroSalvo(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.MODO_ESCURO) === 'true';
  } catch {
    return false;
  }
}

export const ThemeModeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [modoEscuro, setModoEscuro] = useState<boolean>(lerModoEscuroSalvo);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MODO_ESCURO, String(modoEscuro));
    } catch {
      // Ignora erro caso armazenamento local esteja indisponivel
    }
    if (modoEscuro) {
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.style.colorScheme = 'light';
    }
  }, [modoEscuro]);

  const alternarModoEscuro = () => {
    setModoEscuro((prev) => !prev);
  };

  const definirModoEscuro = (ativo: boolean) => {
    setModoEscuro(ativo);
  };

  const theme = useMemo(() => createAppTheme(modoEscuro ? 'dark' : 'light'), [modoEscuro]);

  return (
    <ThemeModeContext.Provider value={{ modoEscuro, alternarModoEscuro, definirModoEscuro }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
};

export const useThemeMode = (): ThemeModeContextType => {
  const context = useContext(ThemeModeContext);
  if (!context) {
    throw new Error('useThemeMode deve ser usado dentro de um ThemeModeProvider');
  }
  return context;
};
