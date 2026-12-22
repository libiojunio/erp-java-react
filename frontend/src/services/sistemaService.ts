import { api } from './api';
import { ApiResponse } from '../types/comum';
import { ConfirmacaoCadastroResultado, PerfilDadosIniciais } from '../types/sistema';
import { OpcaoCampoSelect } from '../components/form/CampoSelect';

export interface UsuarioDadosIniciais {
  situacoes: OpcaoCampoSelect[];
  perfis: OpcaoCampoSelect[];
  empresas: OpcaoCampoSelect[];
}

export async function listarPerfisOpcoes(): Promise<OpcaoCampoSelect[]> {
  const response = await api.get<ApiResponse<OpcaoCampoSelect[]>>('/perfis/opcoes');
  return response.data?.dados || [];
}

export async function obterPerfilDadosIniciais(): Promise<PerfilDadosIniciais> {
  const response = await api.get<ApiResponse<PerfilDadosIniciais>>('/perfis/dadosIniciais');
  return (
    response.data?.dados || {
      situacoes: [],
      permissoesCatalogo: [],
      usuarios: [],
    }
  );
}

export async function obterUsuarioDadosIniciais(): Promise<UsuarioDadosIniciais> {
  const response = await api.get<ApiResponse<UsuarioDadosIniciais>>('/usuarios/dadosIniciais');
  return response.data?.dados || { situacoes: [], perfis: [], empresas: [] };
}

export async function alterarSenhaUsuario(
  id: number | string,
  novaSenha: string,
  confirmarNovaSenha: string,
): Promise<string> {
  const response = await api.patch<ApiResponse<any>>(`/usuarios/${id}/senha`, {
    novaSenha,
    confirmarNovaSenha,
  });
  return (
    response.data?.mensagem
    || 'E-mail de confirmação enviado para o e-mail cadastrado. Para que a senha seja de fato alterada, o e-mail deve ser confirmado.'
  );
}

export async function reenviarConfirmacaoAlteracaoSenhaUsuario(id: number | string): Promise<string> {
  const response = await api.post<ApiResponse<any>>(`/usuarios/${id}/reenviar-alteracao-senha`);
  return (
    response.data?.mensagem
    || 'E-mail de confirmação de alteração de senha reenviado com sucesso!'
  );
}

export async function cancelarAlteracaoSenhaUsuario(id: number | string): Promise<string> {
  const response = await api.post<ApiResponse<any>>(`/usuarios/${id}/cancelar-alteracao-senha`);
  return response.data?.mensagem || 'Solicitação de alteração de senha cancelada com sucesso.';
}

export async function alterarEmailUsuario(id: number | string, novoEmail: string): Promise<string> {
  const response = await api.patch<ApiResponse<any>>(`/usuarios/${id}/email`, { novoEmail });
  return (
    response.data?.mensagem
    || 'E-mail de confirmação enviado para o e-mail atual. Para que a troca seja efetivada, o e-mail deve ser confirmado.'
  );
}

export async function reenviarConfirmacaoAlteracaoEmailUsuario(id: number | string): Promise<string> {
  const response = await api.post<ApiResponse<any>>(`/usuarios/${id}/reenviar-alteracao-email`);
  return (
    response.data?.mensagem
    || 'E-mail de confirmação de troca de e-mail reenviado com sucesso!'
  );
}

export async function cancelarAlteracaoEmailUsuario(id: number | string): Promise<string> {
  const response = await api.post<ApiResponse<any>>(`/usuarios/${id}/cancelar-alteracao-email`);
  return response.data?.mensagem || 'Solicitação de alteração de e-mail cancelada com sucesso.';
}

export async function desbloquearAcessoUsuario(id: number | string): Promise<string> {
  const response = await api.post<ApiResponse<any>>(`/usuarios/${id}/desbloquear`);
  return response.data?.mensagem || 'Acesso do usuário desbloqueado com sucesso!';
}

export async function reenviarConfirmacaoUsuario(id: number | string): Promise<void> {
  await api.post(`/usuarios/${id}/reenviar-confirmacao`);
}

export async function excluirUsuario(id: number | string): Promise<void> {
  await api.delete(`/usuarios/${id}`);
}

export async function excluirPerfil(id: number | string): Promise<void> {
  await api.delete(`/perfis/${id}`);
}

export async function confirmarCadastroPorToken(token: string): Promise<ConfirmacaoCadastroResultado> {
  const response = await api.post<ApiResponse<ConfirmacaoCadastroResultado>>('/auth/confirmar-cadastro', { token });
  return response.data.dados;
}

export async function confirmarAlteracaoSenhaPorToken(token: string): Promise<ConfirmacaoCadastroResultado> {
  const response = await api.post<ApiResponse<ConfirmacaoCadastroResultado>>('/auth/confirmar-alteracao-senha', { token });
  return response.data.dados;
}

export async function confirmarAlteracaoEmailPorToken(token: string): Promise<ConfirmacaoCadastroResultado> {
  const response = await api.post<ApiResponse<ConfirmacaoCadastroResultado>>('/auth/confirmar-alteracao-email', { token });
  return response.data.dados;
}
