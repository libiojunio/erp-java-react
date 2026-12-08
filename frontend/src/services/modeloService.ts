import { api } from './api';
import { OpcaoCampoSelect } from '../components/form/CampoSelect';
import { ApiResponse } from '../types/comum';
import { STORAGE_KEYS } from '../constants/textos';
import { lerOpcoesLocalStorage, salvarOpcoesLocalStorage } from './ufService';

const cachePorMarca = new Map<string, OpcaoCampoSelect[]>();
const requisicoesEmAndamento = new Map<string, Promise<OpcaoCampoSelect[]>>();

let todosModelosCache: OpcaoCampoSelect[] | null = null;
let requisicaoTodosEmAndamento: Promise<OpcaoCampoSelect[]> | null = null;

function chaveStorageMarca(marcaId: string): string {
  return `${STORAGE_KEYS.CACHE_MODELOS_PREFIXO}${marcaId}`;
}

export function normalizarMarcasLista(marca?: string | number | (string | number)[] | null): string[] {
  if (marca === null || marca === undefined || marca === '') {
    return [];
  }

  let listaBruta: (string | number)[] = [];
  if (Array.isArray(marca)) {
    listaBruta = marca;
  } else {
    listaBruta = [marca];
  }

  const unicas = new Set<string>();
  listaBruta.forEach((item) => {
    const limpa = String(item || '').trim();
    if (limpa) {
      unicas.add(limpa);
    }
  });
  return Array.from(unicas);
}

function obterTodosModelosEmCache(): OpcaoCampoSelect[] | null {
  if (todosModelosCache !== null) {
    return todosModelosCache;
  }

  const doStorage = lerOpcoesLocalStorage(STORAGE_KEYS.CACHE_TODOS_MODELOS);
  if (doStorage) {
    todosModelosCache = doStorage;
    return doStorage;
  }

  return null;
}

function obterModelosMarcaUnicaEmCache(marcaId: string): OpcaoCampoSelect[] | null {
  const emMemoria = cachePorMarca.get(marcaId);
  if (emMemoria) {
    return emMemoria;
  }

  const doStorage = lerOpcoesLocalStorage(chaveStorageMarca(marcaId));
  if (doStorage) {
    cachePorMarca.set(marcaId, doStorage);
    return doStorage;
  }

  return null;
}

function combinarModelosDeMarcas(marcaIds: string[]): OpcaoCampoSelect[] {
  if (marcaIds.length === 0) {
    return obterTodosModelosEmCache() || [];
  }
  if (marcaIds.length === 1) {
    return obterModelosMarcaUnicaEmCache(marcaIds[0]) || [];
  }

  const mapaUnico = new Map<string, OpcaoCampoSelect>();
  marcaIds.forEach((marcaItem) => {
    const lista = obterModelosMarcaUnicaEmCache(marcaItem) || [];
    lista.forEach((opcao) => {
      mapaUnico.set(String(opcao.valor), opcao);
    });
  });

  return Array.from(mapaUnico.values()).sort((a, b) =>
    a.descricao.localeCompare(b.descricao, 'pt-BR')
  );
}

export function obterModelosEmCache(
  marca?: string | number | (string | number)[] | null,
): OpcaoCampoSelect[] | null {
  const marcas = normalizarMarcasLista(marca);
  if (marcas.length === 0) {
    return obterTodosModelosEmCache();
  }

  const todasEmCache = marcas.every((m) => obterModelosMarcaUnicaEmCache(m) !== null);
  if (!todasEmCache) {
    return null;
  }

  return combinarModelosDeMarcas(marcas);
}

async function buscarTodosModelos(): Promise<OpcaoCampoSelect[]> {
  const emCache = obterTodosModelosEmCache();
  if (emCache) {
    return emCache;
  }

  if (requisicaoTodosEmAndamento) {
    return requisicaoTodosEmAndamento;
  }

  requisicaoTodosEmAndamento = api
    .get<ApiResponse<OpcaoCampoSelect[]>>('/modelos/opcoes')
    .then((response) => {
      const dados = response.data?.dados;
      if (Array.isArray(dados) && dados.length > 0) {
        todosModelosCache = dados;
        salvarOpcoesLocalStorage(STORAGE_KEYS.CACHE_TODOS_MODELOS, dados);
        return dados;
      }
      return [];
    })
    .finally(() => {
      requisicaoTodosEmAndamento = null;
    });

  return requisicaoTodosEmAndamento;
}

async function buscarModelosMarcaUnica(marcaId: string): Promise<OpcaoCampoSelect[]> {
  const emCache = obterModelosMarcaUnicaEmCache(marcaId);
  if (emCache) {
    return emCache;
  }

  const emAndamento = requisicoesEmAndamento.get(marcaId);
  if (emAndamento) {
    return emAndamento;
  }

  const promessa = api
    .get<ApiResponse<OpcaoCampoSelect[]>>('/modelos/opcoes', { params: { marcaId } })
    .then((response) => {
      const dados = response.data?.dados;
      if (Array.isArray(dados) && dados.length > 0) {
        cachePorMarca.set(marcaId, dados);
        salvarOpcoesLocalStorage(chaveStorageMarca(marcaId), dados);
        return dados;
      }
      return [];
    })
    .finally(() => {
      requisicoesEmAndamento.delete(marcaId);
    });

  requisicoesEmAndamento.set(marcaId, promessa);
  return promessa;
}

/**
 * Busca os modelos pertencentes à(s) marca(s) informada(s) — ou todos quando nenhuma marca for selecionada —
 * mantendo cache permanente no localStorage.
 */
export async function listarModelosPorMarca(
  marca?: string | number | (string | number)[] | null,
): Promise<OpcaoCampoSelect[]> {
  const marcas = normalizarMarcasLista(marca);
  if (marcas.length === 0) {
    return buscarTodosModelos();
  }

  const emCache = obterModelosEmCache(marcas);
  if (emCache !== null) {
    return emCache;
  }

  await Promise.all(marcas.map((marcaItem) => buscarModelosMarcaUnica(marcaItem)));

  if (marcas.length === 1) {
    return obterModelosMarcaUnicaEmCache(marcas[0]) || [];
  }

  return combinarModelosDeMarcas(marcas);
}

/**
 * Limpa todo o cache local e em memória de modelos (chamado após alterações no CRUD).
 */
export function limparCacheModelos(): void {
  todosModelosCache = null;
  cachePorMarca.clear();
  try {
    localStorage.removeItem(STORAGE_KEYS.CACHE_TODOS_MODELOS);
    for (let i = localStorage.length - 1; i >= 0; i -= 1) {
      const chave = localStorage.key(i);
      if (chave && chave.startsWith(STORAGE_KEYS.CACHE_MODELOS_PREFIXO)) {
        localStorage.removeItem(chave);
      }
    }
  } catch {
    // Ignora erro de acesso ao localStorage
  }
}
