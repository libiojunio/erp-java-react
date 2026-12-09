import { api } from './api';
import { ApiResponse } from '../types/comum';
import { VeiculoBuscaItem } from '../types/venda';

export async function buscarVeiculosPorPlaca(
  termo: string,
  limite: number = 50,
): Promise<VeiculoBuscaItem[]> {
  const termoLimpo = (termo || '').trim();
  if (termoLimpo.length < 2) {
    return [];
  }

  const limiteEfetivo = Math.min(Math.max(limite, 1), 50);
  const response = await api.get<ApiResponse<VeiculoBuscaItem[]>>('/veiculos/buscar', {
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
