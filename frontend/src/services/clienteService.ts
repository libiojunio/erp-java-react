import { api } from './api';
import { ApiResponse } from '../types/comum';
import { ClienteItem } from '../types/cliente';

/**
 * Busca clientes ativos por nome diretamente no backend (sem cache local).
 * Exige pelo menos 3 caracteres e limita o retorno a no máximo 50 registros.
 */
export async function buscarClientesPorNome(
  termo: string,
  limite: number = 50,
): Promise<ClienteItem[]> {
  const termoLimpo = (termo || '').trim();
  if (termoLimpo.length < 3) {
    return [];
  }

  const limiteEfetivo = Math.min(Math.max(limite, 1), 50);
  const response = await api.get<ApiResponse<ClienteItem[]>>('/clientes/buscar', {
    params: {
      termo: termoLimpo,
      limite: limiteEfetivo,
    },
  });

  if (Array.isArray(response.data?.dados)) {
    return response.data.dados;
  }
  return [];
}
