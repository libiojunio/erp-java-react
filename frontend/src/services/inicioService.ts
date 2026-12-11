import { api } from './api';
import { ApiResponse } from '../types/comum';
import { InicioResumo } from '../types/inicio';

export async function buscarResumoInicio(): Promise<InicioResumo> {
  const response = await api.get<ApiResponse<InicioResumo>>('/inicio/resumo');
  return response.data.dados;
}
