import { api } from './api';
import { ApiResponse } from '../types/comum';
import { VendaDetalhe } from '../types/venda';

export async function finalizarVendaPorId(id: number | string): Promise<ApiResponse<VendaDetalhe>> {
  const response = await api.post<ApiResponse<VendaDetalhe>>(`/vendas/${id}/finalizar`);
  return response.data;
}

export async function cancelarVendaPorId(id: number | string): Promise<ApiResponse<VendaDetalhe>> {
  const response = await api.post<ApiResponse<VendaDetalhe>>(`/vendas/${id}/cancelar`);
  return response.data;
}
