import { api } from './api';
import { ApiResponse } from '../types/comum';
import { ProdutoItem, TipoProdutoItem } from '../types/produto';

export async function buscarProdutosPorTermo(
  termo: string,
  limite: number = 50,
): Promise<ProdutoItem[]> {
  const termoLimpo = (termo || '').trim();
  if (termoLimpo.length < 2) {
    return [];
  }

  const limiteEfetivo = Math.min(Math.max(limite, 1), 50);
  const response = await api.get<ApiResponse<ProdutoItem[]>>('/produtos/buscar', {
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
): Promise<TipoProdutoItem[]> {
  const termoLimpo = (termo || '').trim();
  const limiteEfetivo = Math.min(Math.max(limite, 1), 50);
  const response = await api.get<ApiResponse<TipoProdutoItem[]>>('/motivos-baixa-estoque/buscar', {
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
