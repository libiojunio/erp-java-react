import { api } from './api';
import { ApiResponse } from '../types/comum';
import { ClienteItem, ContatoForm, EnderecoForm } from '../types/cliente';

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

export async function listarEnderecosCliente(clienteId: number | string): Promise<EnderecoForm[]> {
  const response = await api.get<ApiResponse<EnderecoForm[]>>(`/clientes/${clienteId}/enderecos`);
  return Array.isArray(response.data?.dados) ? response.data.dados : [];
}

export async function salvarEnderecosCliente(
  clienteId: number | string,
  payload: EnderecoForm[],
): Promise<EnderecoForm[]> {
  const response = await api.put<ApiResponse<EnderecoForm[]>>(
    `/clientes/${clienteId}/enderecos`,
    payload,
  );
  return Array.isArray(response.data?.dados) ? response.data.dados : [];
}

export async function criarEnderecoCliente(
  clienteId: number | string,
  payload: EnderecoForm,
): Promise<EnderecoForm> {
  const response = await api.post<ApiResponse<EnderecoForm>>(`/clientes/${clienteId}/enderecos`, payload);
  return response.data.dados;
}

export async function atualizarEnderecoCliente(
  clienteId: number | string,
  enderecoId: number,
  payload: EnderecoForm,
): Promise<EnderecoForm> {
  const response = await api.put<ApiResponse<EnderecoForm>>(
    `/clientes/${clienteId}/enderecos/${enderecoId}`,
    payload,
  );
  return response.data.dados;
}

export async function deletarEnderecoCliente(
  clienteId: number | string,
  enderecoId: number,
): Promise<void> {
  await api.delete(`/clientes/${clienteId}/enderecos/${enderecoId}`);
}

export async function listarContatosCliente(clienteId: number | string): Promise<ContatoForm[]> {
  const response = await api.get<ApiResponse<ContatoForm[]>>(`/clientes/${clienteId}/contatos`);
  return Array.isArray(response.data?.dados) ? response.data.dados : [];
}

export async function salvarContatosCliente(
  clienteId: number | string,
  payload: ContatoForm[],
): Promise<ContatoForm[]> {
  const response = await api.put<ApiResponse<ContatoForm[]>>(
    `/clientes/${clienteId}/contatos`,
    payload,
  );
  return Array.isArray(response.data?.dados) ? response.data.dados : [];
}

export async function criarContatoCliente(
  clienteId: number | string,
  payload: ContatoForm,
): Promise<ContatoForm> {
  const response = await api.post<ApiResponse<ContatoForm>>(`/clientes/${clienteId}/contatos`, payload);
  return response.data.dados;
}

export async function atualizarContatoCliente(
  clienteId: number | string,
  contatoId: number,
  payload: ContatoForm,
): Promise<ContatoForm> {
  const response = await api.put<ApiResponse<ContatoForm>>(
    `/clientes/${clienteId}/contatos/${contatoId}`,
    payload,
  );
  return response.data.dados;
}

export async function deletarContatoCliente(
  clienteId: number | string,
  contatoId: number,
): Promise<void> {
  await api.delete(`/clientes/${clienteId}/contatos/${contatoId}`);
}
