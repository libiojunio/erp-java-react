import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { ThemeModeProvider } from './context/ThemeContext';
import { STORAGE_KEYS } from './constants/textos';
import { EVENTO_CACHES_LOCAIS_LIMPOS } from './services/cacheLocalService';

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
  sessionStorage.removeItem(STORAGE_KEYS.PAGINACAO_TIPOS_PRODUTO);
  sessionStorage.removeItem(STORAGE_KEYS.ESTADO_TELA_TIPOS_PRODUTO);
  sessionStorage.removeItem(STORAGE_KEYS.PAGINACAO_UNIDADES_MEDIDA);
  sessionStorage.removeItem(STORAGE_KEYS.ESTADO_TELA_UNIDADES_MEDIDA);
  sessionStorage.removeItem(STORAGE_KEYS.PAGINACAO_MOTIVOS_BAIXA_ESTOQUE);
  sessionStorage.removeItem(STORAGE_KEYS.ESTADO_TELA_MOTIVOS_BAIXA_ESTOQUE);
  sessionStorage.removeItem(STORAGE_KEYS.PAGINACAO_FORNECEDORES);
  sessionStorage.removeItem(STORAGE_KEYS.ESTADO_TELA_FORNECEDORES);
  sessionStorage.removeItem(STORAGE_KEYS.PAGINACAO_PRODUTOS);
  sessionStorage.removeItem(STORAGE_KEYS.ESTADO_TELA_PRODUTOS);
  sessionStorage.removeItem(STORAGE_KEYS.PAGINACAO_MOVIMENTACOES_PRODUTO);
  sessionStorage.removeItem(STORAGE_KEYS.PAGINACAO_FORMAS_PAGAMENTO);
  sessionStorage.removeItem(STORAGE_KEYS.ESTADO_TELA_FORMAS_PAGAMENTO);
  sessionStorage.removeItem(STORAGE_KEYS.PAGINACAO_VENDAS);
  sessionStorage.removeItem(STORAGE_KEYS.PAGINACAO_VENDAS_VEICULO);
  sessionStorage.removeItem(STORAGE_KEYS.ESTADO_TELA_VENDAS);
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      gcTime: 30 * 60 * 1000,
    },
  },
});

const CHAVES_METADATA_CACHE: readonly (readonly string[])[] = [
  ['clientes-dados-iniciais'],
  ['fornecedores-dados-iniciais'],
  ['produtos-dados-iniciais'],
  ['vendas-dados-iniciais'],
  ['usuarios', 'dadosIniciais'],
  ['perfis', 'opcoes'],
];

for (const chave of CHAVES_METADATA_CACHE) {
  queryClient.setQueryDefaults(chave, {
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
}

window.addEventListener(EVENTO_CACHES_LOCAIS_LIMPOS, () => {
  queryClient.clear();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.controller?.postMessage({ type: 'CLEAR_API_CACHE' });
  }
});

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Falha silenciosa caso o navegador restrinja Service Worker
    });
  });
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeModeProvider>
        <AuthProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </AuthProvider>
      </ThemeModeProvider>
    </QueryClientProvider>
  </React.StrictMode>,
);
