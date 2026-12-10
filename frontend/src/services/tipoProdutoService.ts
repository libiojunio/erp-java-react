import { api } from './api';
import { OpcaoCampoSelect } from '../components/form/CampoSelect';
import { ApiResponse } from '../types/comum';

export async function listarTiposProdutoOpcoes(): Promise<OpcaoCampoSelect[]> {
  const response = await api.get<ApiResponse<OpcaoCampoSelect[]>>('/tipos-produto/opcoes');
  if (Array.isArray(response.data?.dados)) {
    return response.data.dados;
  }
  return [];
}
