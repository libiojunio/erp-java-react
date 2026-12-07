import { useState, useEffect, useRef } from 'react';
import { NavigationType, useLocation, useNavigationType } from 'react-router-dom';

let chaveRotaInicial: string | null = null;
let navegacaoInternaOcorreu = false;

/**
 * Registra a chave de rota atual da aplicação para diferenciar carregamento inicial/F5
 * de retornos reais via histórico interno (Voltar).
 */
export function registrarRotaAtual(locationKey: string): void {
  if (chaveRotaInicial === null) {
    chaveRotaInicial = locationKey;
    return;
  }
  if (locationKey !== chaveRotaInicial) {
    navegacaoInternaOcorreu = true;
  }
}

export function houveNavegacaoInterna(): boolean {
  return navegacaoInternaOcorreu;
}

export interface EstadoPesquisaTela<TFiltros> {
  filtrosForm: TFiltros;
  filtrosAplicados: Record<string, any>;
  filtroTermoLocal: string;
  filtrosAbertos: boolean;
  pesquisaAtiva: boolean;
}

function resetarPaginaPaginacao(paginationStorageKey: string): void {
  const salvo = sessionStorage.getItem(paginationStorageKey);
  if (!salvo) {
    return;
  }
  try {
    const parsed = JSON.parse(salvo);
    sessionStorage.setItem(
      paginationStorageKey,
      JSON.stringify({
        page: 0,
        pageSize: parsed.pageSize || 10,
      }),
    );
  } catch {
    sessionStorage.removeItem(paginationStorageKey);
  }
}

function lerEstadoSalvo<TFiltros>(
  storageKey: string,
  filtrosVazios: TFiltros,
): EstadoPesquisaTela<TFiltros> | null {
  const salvo = sessionStorage.getItem(storageKey);
  if (!salvo) {
    return null;
  }
  try {
    const parsed = JSON.parse(salvo);
    let termoLocal = '';
    if (typeof parsed.filtroTermoLocal === 'string') {
      termoLocal = parsed.filtroTermoLocal;
    }
    let filtrosAbertos = true;
    if (parsed.filtrosAbertos !== undefined) {
      filtrosAbertos = Boolean(parsed.filtrosAbertos);
    }

    let pesquisaAtiva = true;
    if (parsed.pesquisaAtiva !== undefined) {
      pesquisaAtiva = Boolean(parsed.pesquisaAtiva);
    }

    return {
      filtrosForm: { ...filtrosVazios, ...(parsed.filtrosForm || {}) },
      filtrosAplicados: parsed.filtrosAplicados || {},
      filtroTermoLocal: termoLocal,
      filtrosAbertos,
      pesquisaAtiva,
    };
  } catch {
    return null;
  }
}

function criarEstadoInicialVazio<TFiltros>(filtrosVazios: TFiltros): EstadoPesquisaTela<TFiltros> {
  return {
    filtrosForm: filtrosVazios,
    filtrosAplicados: {},
    filtroTermoLocal: '',
    filtrosAbertos: true,
    pesquisaAtiva: true,
  };
}

interface UseEstadoPesquisaTelaParams<TFiltros> {
  storageKey: string;
  paginationStorageKey: string;
  filtrosVazios: TFiltros;
}

/**
 * Gerencia o estado de filtros e exibição da tabela de forma isolada por aba:
 * - Ao abrir a tela normalmente (menu, nova aba ou F5), inicia limpa e com a tabela fechada.
 * - Ao retornar pelo botão Voltar (histórico POP interno), restaura exatamente filtros, busca e página anterior.
 */
export function useEstadoPesquisaTela<TFiltros>({
  storageKey,
  paginationStorageKey,
  filtrosVazios,
}: UseEstadoPesquisaTelaParams<TFiltros>) {
  const navigationType = useNavigationType();
  const location = useLocation();
  const chaveMontagemRef = useRef<string>(location.key);
  const [resetTabelaChave, setResetTabelaChave] = useState<number>(0);

  const [estado, setEstado] = useState<EstadoPesquisaTela<TFiltros>>(() => {
    const deveRestaurar =
      navigationType === NavigationType.Pop && houveNavegacaoInterna();

    if (deveRestaurar) {
      const recuperado = lerEstadoSalvo(storageKey, filtrosVazios);
      if (recuperado) {
        return recuperado;
      }
    }

    sessionStorage.removeItem(storageKey);
    resetarPaginaPaginacao(paginationStorageKey);
    return criarEstadoInicialVazio(filtrosVazios);
  });

  useEffect(() => {
    sessionStorage.setItem(storageKey, JSON.stringify(estado));
  }, [storageKey, estado]);

  useEffect(() => {
    if (location.key !== chaveMontagemRef.current && navigationType === NavigationType.Push) {
      chaveMontagemRef.current = location.key;
      sessionStorage.removeItem(storageKey);
      resetarPaginaPaginacao(paginationStorageKey);
      setEstado(criarEstadoInicialVazio(filtrosVazios));
      setResetTabelaChave((prev) => prev + 1);
    }
  }, [location.key, navigationType, storageKey, paginationStorageKey, filtrosVazios]);

  return {
    estado,
    setEstado,
    resetTabelaChave,
  };
}
