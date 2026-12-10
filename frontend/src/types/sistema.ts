import { Empresa } from './auth';

export interface PerfilItem {
  id: number;
  nome: string;
  descricao: string;
  situacao: string;
}

export interface PerfilDetalhes extends PerfilItem {
  versao?: number;
  criadoEm?: string;
  criadoPor?: string;
  alteradoEm?: string;
  alteradoPor?: string;
}

export interface PerfilResumo {
  id: number;
  nome: string;
  descricao?: string;
}

export interface UsuarioItem {
  id: number;
  nome: string;
  email: string;
  perfis: string;
  emailConfirmado: boolean;
  situacao: string;
}

export interface UsuarioDetalhes {
  id: number;
  nome: string;
  email: string;
  situacao: string;
  emailConfirmado: boolean;
  confirmadoEm?: string;
  alteracaoSenhaPendente?: boolean;
  emailPendente?: string | null;
  alteracaoEmailPendente?: boolean;
  tentativasLoginFalhas?: number;
  bloqueadoEm?: string | null;
  perfisIds: number[];
  perfis: PerfilResumo[];
  empresasIds: number[];
  empresaPadraoId?: number | null;
  empresas: Empresa[];
  versao?: number;
  criadoEm?: string;
  criadoPor?: string;
  alteradoEm?: string;
  alteradoPor?: string;
}

export interface ConfirmacaoCadastroResultado {
  nome: string;
  email: string;
  confirmadoEm: string;
}

export interface UsuarioFormState {
  nome: string;
  email: string;
  senha: string;
  confirmarSenha: string;
  perfisIds: string[];
  empresasIds: string[];
  empresaPadraoId: string;
  enviarEmailConfirmacao: boolean;
  versao?: number;
}
