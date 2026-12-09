export interface FornecedorItem {
  id: number;
  empresaId?: number;
  tipoPessoa: 'PF' | 'PJ';
  documento: string;
  nomeRazaoSocial: string;
  nomeFantasia?: string | null;
  email?: string | null;
  telefone?: string | null;
  observacoes?: string | null;
  situacao: string;
  versao?: number;
}

export interface FornecedorDadosIniciais {
  tiposPessoa: { id?: number; codigo: string; valor: string; descricao: string }[];
  situacoes: { id?: number; codigo: string; valor: string; descricao: string }[];
}

export interface FornecedorForm {
  tipoPessoa: 'PF' | 'PJ';
  documento: string;
  nomeRazaoSocial: string;
  nomeFantasia: string;
  email: string;
  telefone: string;
  observacoes: string;
  versao?: number;
}
