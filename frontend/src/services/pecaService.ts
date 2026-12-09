import { api } from './api';
import { ApiResponse } from '../types/comum';
import { PecaItem, TipoPecaItem } from '../types/peca';

export async function buscarPecasPorTermo(
  termo: string,
  limite: number = 50,
): Promise<PecaItem[]> {
  const termoLimpo = (termo || '').trim();
  if (termoLimpo.length < 2) {
    return [];
  }

  const limiteEfetivo = Math.min(Math.max(limite, 1), 50);
  const response = await api.get<ApiResponse<PecaItem[]>>('/pecas/buscar', {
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

export async function buscarMotivosBaixaPorTermo(
  termo: string,
  limite: number = 50,
): Promise<TipoPecaItem[]> {
  const termoLimpo = (termo || '').trim();
  const limiteEfetivo = Math.min(Math.max(limite, 1), 50);
  const response = await api.get<ApiResponse<TipoPecaItem[]>>('/motivos-baixa-estoque/buscar', {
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
