import { api } from './api';
import { OpcaoCampoSelect } from '../components/form/CampoSelect';
import { ApiResponse } from '../types/comum';
import { STORAGE_KEYS } from '../constants/textos';

let ufsCache: OpcaoCampoSelect[] | null = null;
let requisicaoEmAndamento: Promise<OpcaoCampoSelect[]> | null = null;

/**
 * Lê uma lista de opções do localStorage de forma segura.
 */
export function lerOpcoesLocalStorage(chave: string): OpcaoCampoSelect[] | null {
  try {
    const salvo = localStorage.getItem(chave);
    if (!salvo) {
      return null;
    }
    const parsed = JSON.parse(salvo);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Persiste permanentemente uma lista de opções no localStorage de forma segura.
 */
export function salvarOpcoesLocalStorage(chave: string, opcoes: OpcaoCampoSelect[]): void {
  try {
    localStorage.setItem(chave, JSON.stringify(opcoes));
  } catch (err) {
    console.warn('Não foi possível salvar opções no cache local:', err);
  }
}

/**
 * Retorna a lista de UFs já mantida em cache permanente (memória ou localStorage).
 */
export function obterUfsEmCache(): OpcaoCampoSelect[] | null {
  if (ufsCache !== null) {
    return ufsCache;
  }

  const doStorage = lerOpcoesLocalStorage(STORAGE_KEYS.CACHE_UFS);
  if (doStorage) {
    ufsCache = doStorage;
    return doStorage;
  }

  return null;
}

/**
 * Busca a lista de UFs no serviço /api/ufs apenas se ainda não existir no cache permanente.
 */
export async function listarUfs(): Promise<OpcaoCampoSelect[]> {
  const emCache = obterUfsEmCache();
  if (emCache !== null) {
    return emCache;
  }

  if (requisicaoEmAndamento !== null) {
    return requisicaoEmAndamento;
  }

  requisicaoEmAndamento = api
    .get<ApiResponse<OpcaoCampoSelect[]>>('/ufs')
    .then((response) => {
      const dados = response.data?.dados;
      if (Array.isArray(dados) && dados.length > 0) {
        ufsCache = dados;
        salvarOpcoesLocalStorage(STORAGE_KEYS.CACHE_UFS, dados);
        return dados;
      }
      return [];
    })
    .finally(() => {
      requisicaoEmAndamento = null;
    });

  return requisicaoEmAndamento;
}

/**
 * Limpa o cache local e em memória de UFs.
 */
export function limparCacheUfs(): void {
  ufsCache = null;
  try {
    localStorage.removeItem(STORAGE_KEYS.CACHE_UFS);
  } catch {
    // Ignora erro de acesso ao localStorage
  }
}

/**
 * Cria um gerenciador de cache permanente (memória + localStorage) para listas auxiliares estáticas.
 */
export function criarBuscadorListaCachePermanente(endpoint: string, chaveStorage: string) {
  let cacheMemoria: OpcaoCampoSelect[] | null = null;
  let promessaEmAndamento: Promise<OpcaoCampoSelect[]> | null = null;

  const obterEmCache = (): OpcaoCampoSelect[] | null => {
    if (cacheMemoria !== null) {
      return cacheMemoria;
    }
    const doStorage = lerOpcoesLocalStorage(chaveStorage);
    if (doStorage) {
      cacheMemoria = doStorage;
      return doStorage;
    }
    return null;
  };

  const listar = async (): Promise<OpcaoCampoSelect[]> => {
    const emCache = obterEmCache();
    if (emCache !== null) {
      return emCache;
    }
    if (promessaEmAndamento !== null) {
      return promessaEmAndamento;
    }

    promessaEmAndamento = api
      .get<ApiResponse<OpcaoCampoSelect[]>>(endpoint)
      .then((response) => {
        const dados = response.data?.dados;
        if (Array.isArray(dados) && dados.length > 0) {
          cacheMemoria = dados;
          salvarOpcoesLocalStorage(chaveStorage, dados);
          return dados;
        }
        return [];
      })
      .finally(() => {
        promessaEmAndamento = null;
      });

    return promessaEmAndamento;
  };

  const limparCache = (): void => {
    cacheMemoria = null;
    try {
      localStorage.removeItem(chaveStorage);
    } catch {
      // Ignora erro de acesso ao localStorage
    }
  };

  return { obterEmCache, listar, limparCache };
}
