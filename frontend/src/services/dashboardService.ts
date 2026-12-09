import { api } from './api';
import { ApiResponse } from '../types/comum';
import { DashboardResumo } from '../types/dashboard';

export async function buscarResumoDashboard(): Promise<DashboardResumo> {
  const response = await api.get<ApiResponse<DashboardResumo>>('/dashboard/resumo');
  return response.data.dados;
}
