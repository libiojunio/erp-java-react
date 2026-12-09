import { api } from './api';
import { OpcaoCampoSelect } from '../components/form/CampoSelect';
import { ApiResponse } from '../types/comum';
import { STORAGE_KEYS } from '../constants/textos';
import { lerOpcoesLocalStorage, salvarOpcoesLocalStorage } from './ufService';

const cachePorUf = new Map<string, OpcaoCampoSelect[]>();
const requisicoesEmAndamento = new Map<string, Promise<OpcaoCampoSelect[]>>();

let todasCidadesCache: OpcaoCampoSelect[] | null = null;
let requisicaoTodasEmAndamento: Promise<OpcaoCampoSelect[]> | null = null;

function chaveStorageUf(uf: string): string {
  return `${STORAGE_KEYS.CACHE_CIDADES_PREFIXO}${uf}`;
}

export function normalizarUfsLista(uf?: string | string[] | null): string[] {
  if (!uf) {
    return [];
  }

  let listaBruta: string[] = [];
  if (Array.isArray(uf)) {
    listaBruta = uf;
  } else {
    listaBruta = [uf];
  }

  const unicas = new Set<string>();
  listaBruta.forEach((item) => {
    const limpa = String(item || '').trim().toUpperCase();
    if (limpa) {
      unicas.add(limpa);
    }
  });
  return Array.from(unicas);
}

function obterTodasCidadesEmCache(): OpcaoCampoSelect[] | null {
  if (todasCidadesCache !== null) {
    return todasCidadesCache;
  }

  const doStorage = lerOpcoesLocalStorage(STORAGE_KEYS.CACHE_TODAS_CIDADES);
  if (doStorage) {
    todasCidadesCache = doStorage;
    return doStorage;
  }

  return null;
}

function obterCidadesUfUnicaEmCache(uf: string): OpcaoCampoSelect[] | null {
  const emMemoria = cachePorUf.get(uf);
  if (emMemoria) {
    return emMemoria;
  }

  const doStorage = lerOpcoesLocalStorage(chaveStorageUf(uf));
  if (doStorage) {
    cachePorUf.set(uf, doStorage);
    return doStorage;
  }

  return null;
}

function combinarCidadesDeUfs(ufs: string[]): OpcaoCampoSelect[] {
  if (ufs.length === 0) {
    return obterTodasCidadesEmCache() || [];
  }
  if (ufs.length === 1) {
    return obterCidadesUfUnicaEmCache(ufs[0]) || [];
  }

  const nomesUnicos = new Set<string>();
  ufs.forEach((ufItem) => {
    const lista = obterCidadesUfUnicaEmCache(ufItem) || [];
    lista.forEach((opcao) => {
      nomesUnicos.add(String(opcao.valor));
    });
  });

  return Array.from(nomesUnicos)
    .sort((a, b) => a.localeCompare(b, 'pt-BR'))
    .map((nome) => ({ valor: nome, descricao: nome }));
}

/**
 * Retorna a lista de cidades já mantida em cache permanente (memória ou localStorage).
 * Quando nenhuma UF é informada, retorna o cache completo de todas as cidades.
 */
export function obterCidadesEmCache(uf?: string | string[] | null): OpcaoCampoSelect[] | null {
  const ufs = normalizarUfsLista(uf);
  if (ufs.length === 0) {
    return obterTodasCidadesEmCache();
  }

  const todasEmCache = ufs.every((ufItem) => obterCidadesUfUnicaEmCache(ufItem) !== null);
  if (!todasEmCache) {
    return null;
  }

  return combinarCidadesDeUfs(ufs);
}

async function buscarTodasCidades(): Promise<OpcaoCampoSelect[]> {
  const emCache = obterTodasCidadesEmCache();
  if (emCache) {
    return emCache;
  }

  if (requisicaoTodasEmAndamento) {
    return requisicaoTodasEmAndamento;
  }

  requisicaoTodasEmAndamento = api
    .get<ApiResponse<OpcaoCampoSelect[]>>('/cidades')
    .then((response) => {
      const dados = response.data?.dados;
      if (Array.isArray(dados) && dados.length > 0) {
        todasCidadesCache = dados;
        salvarOpcoesLocalStorage(STORAGE_KEYS.CACHE_TODAS_CIDADES, dados);
        return dados;
      }
      return [];
    })
    .finally(() => {
      requisicaoTodasEmAndamento = null;
    });

  return requisicaoTodasEmAndamento;
}

async function buscarCidadesUfUnica(uf: string): Promise<OpcaoCampoSelect[]> {
  const emCache = obterCidadesUfUnicaEmCache(uf);
  if (emCache) {
    return emCache;
  }

  const emAndamento = requisicoesEmAndamento.get(uf);
  if (emAndamento) {
    return emAndamento;
  }

  const promessa = api
    .get<ApiResponse<OpcaoCampoSelect[]>>('/cidades', { params: { uf } })
    .then((response) => {
      const dados = response.data?.dados;
      if (Array.isArray(dados) && dados.length > 0) {
        cachePorUf.set(uf, dados);
        salvarOpcoesLocalStorage(chaveStorageUf(uf), dados);
        return dados;
      }
      return [];
    })
    .finally(() => {
      requisicoesEmAndamento.delete(uf);
    });

  requisicoesEmAndamento.set(uf, promessa);
  return promessa;
}

/**
 * Busca as cidades pertencentes à(s) UF(s) informada(s) — ou todas quando nenhuma UF for informada —
 * apenas se ainda não existirem no cache permanente.
 */
export async function listarCidadesPorUf(uf?: string | string[] | null): Promise<OpcaoCampoSelect[]> {
  const ufs = normalizarUfsLista(uf);
  if (ufs.length === 0) {
    return buscarTodasCidades();
  }

  const emCache = obterCidadesEmCache(ufs);
  if (emCache !== null) {
    return emCache;
  }

  await Promise.all(ufs.map((ufItem) => buscarCidadesUfUnica(ufItem)));

  if (ufs.length === 1) {
    return obterCidadesUfUnicaEmCache(ufs[0]) || [];
  }

  return combinarCidadesDeUfs(ufs);
}

/**
 * Limpa todo o cache local e em memória de cidades.
 */
export function limparCacheCidades(): void {
  todasCidadesCache = null;
  cachePorUf.clear();
  try {
    localStorage.removeItem(STORAGE_KEYS.CACHE_TODAS_CIDADES);
    for (let i = localStorage.length - 1; i >= 0; i -= 1) {
      const chave = localStorage.key(i);
      if (chave && chave.startsWith(STORAGE_KEYS.CACHE_CIDADES_PREFIXO)) {
        localStorage.removeItem(chave);
      }
    }
  } catch {
    // Ignora erro de acesso ao localStorage
  }
}
