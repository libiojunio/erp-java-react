import { api } from './api';
import { OpcaoCampoSelect } from '../components/form/CampoSelect';
import { ApiResponse } from '../types/comum';

let ufsCache: OpcaoCampoSelect[] | null = null;
let requisicaoEmAndamento: Promise<OpcaoCampoSelect[]> | null = null;

/**
 * Retorna a lista de UFs já mantida em cache local, caso tenha sido carregada previamente.
 */
export function obterUfsEmCache(): OpcaoCampoSelect[] | null {
  return ufsCache;
}

/**
 * Busca a lista de UFs no serviço /api/ufs na primeira chamada e mantém os dados em cache local.
 */
export async function listarUfs(): Promise<OpcaoCampoSelect[]> {
  if (ufsCache !== null) {
    return ufsCache;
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
        return dados;
      }
      return [];
    })
    .finally(() => {
      requisicaoEmAndamento = null;
    });

  return requisicaoEmAndamento;
}
