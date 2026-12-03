import { api } from './api';
import { OpcaoCampoSelect } from '../components/form/CampoSelect';
import { ApiResponse } from '../types/comum';

const cachePorUf = new Map<string, OpcaoCampoSelect[]>();
const requisicoesEmAndamento = new Map<string, Promise<OpcaoCampoSelect[]>>();

export function normalizarUfsLista(uf?: string | string[] | null): string[] {
  if (!uf) {
    return [];
  }
  const listaBruta = Array.isArray(uf) ? uf : [uf];
  const unicas = new Set<string>();
  listaBruta.forEach((item) => {
    const limpa = String(item || '').trim().toUpperCase();
    if (limpa) {
      unicas.add(limpa);
    }
  });
  return Array.from(unicas);
}

function combinarCidadesDeUfs(ufs: string[]): OpcaoCampoSelect[] {
  if (ufs.length === 0) {
    return [];
  }
  if (ufs.length === 1) {
    return cachePorUf.get(ufs[0]) || [];
  }

  const nomesUnicos = new Set<string>();
  ufs.forEach((ufItem) => {
    const lista = cachePorUf.get(ufItem) || [];
    lista.forEach((opcao) => {
      nomesUnicos.add(String(opcao.valor));
    });
  });

  return Array.from(nomesUnicos)
    .sort((a, b) => a.localeCompare(b, 'pt-BR'))
    .map((nome) => ({ valor: nome, descricao: nome }));
}

/**
 * Retorna a lista de cidades já mantida em cache local se todas as UFs solicitadas
 * tiverem sido carregadas anteriormente.
 */
export function obterCidadesEmCache(uf?: string | string[] | null): OpcaoCampoSelect[] | null {
  const ufs = normalizarUfsLista(uf);
  if (ufs.length === 0) {
    return [];
  }

  const todasEmCache = ufs.every((ufItem) => cachePorUf.has(ufItem));
  if (!todasEmCache) {
    return null;
  }

  return combinarCidadesDeUfs(ufs);
}

async function buscarCidadesUfUnica(uf: string): Promise<OpcaoCampoSelect[]> {
  const emCache = cachePorUf.get(uf);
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
 * Busca as cidades pertencentes à(s) UF(s) informada(s) no serviço /api/cidades
 * na primeira chamada por UF e mantém os dados em cache local.
 */
export async function listarCidadesPorUf(uf?: string | string[] | null): Promise<OpcaoCampoSelect[]> {
  const ufs = normalizarUfsLista(uf);
  if (ufs.length === 0) {
    return [];
  }

  const emCache = obterCidadesEmCache(ufs);
  if (emCache !== null) {
    return emCache;
  }

  await Promise.all(ufs.map((ufItem) => buscarCidadesUfUnica(ufItem)));

  if (ufs.length === 1) {
    return cachePorUf.get(ufs[0]) || [];
  }

  return combinarCidadesDeUfs(ufs);
}
