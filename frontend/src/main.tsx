import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import { theme } from './theme/theme';
import { AuthProvider } from './context/AuthContext';
import { STORAGE_KEYS } from './constants/textos';

if (!window.name) {
  window.name = `erp_tab_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  sessionStorage.removeItem(STORAGE_KEYS.PAGINACAO_CLIENTES);
  sessionStorage.removeItem(STORAGE_KEYS.PAGINACAO_EMPRESAS);
  sessionStorage.removeItem(STORAGE_KEYS.FILTRO_TERMO_CLIENTES);
  sessionStorage.removeItem(STORAGE_KEYS.ESTADO_TELA_CLIENTES);
  sessionStorage.removeItem(STORAGE_KEYS.ESTADO_TELA_EMPRESAS);
  sessionStorage.removeItem(STORAGE_KEYS.PAGINACAO_VEICULOS);
  sessionStorage.removeItem(STORAGE_KEYS.ESTADO_TELA_VEICULOS);
  sessionStorage.removeItem(STORAGE_KEYS.PAGINACAO_MARCAS);
  sessionStorage.removeItem(STORAGE_KEYS.ESTADO_TELA_MARCAS);
  sessionStorage.removeItem(STORAGE_KEYS.PAGINACAO_MODELOS);
  sessionStorage.removeItem(STORAGE_KEYS.ESTADO_TELA_MODELOS);
  sessionStorage.removeItem(STORAGE_KEYS.PAGINACAO_CORES);
  sessionStorage.removeItem(STORAGE_KEYS.ESTADO_TELA_CORES);
  sessionStorage.removeItem(STORAGE_KEYS.PAGINACAO_USUARIOS);
  sessionStorage.removeItem(STORAGE_KEYS.ESTADO_TELA_USUARIOS);
  sessionStorage.removeItem(STORAGE_KEYS.PAGINACAO_PERFIS);
  sessionStorage.removeItem(STORAGE_KEYS.ESTADO_TELA_PERFIS);
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </React.StrictMode>,
);
