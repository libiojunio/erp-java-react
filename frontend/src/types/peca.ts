export interface TipoPecaItem {
  id: number;
  nome: string;
  situacao: string;
  versao?: number;
}

export interface PecaItem {
  id: number;
  empresaId?: number;
  tipoPecaId?: number;
  tipoPecaNome?: string | null;
  marcaPecaId?: number;
  marcaPecaNome?: string | null;
  unidadeMedidaId?: number;
  unidadeMedidaNome?: string | null;
  codigo?: string | null;
  nome: string;
  descricao?: string | null;
  estoqueAtual: number;
  estoqueMinimo: number;
  estoqueBaixo?: boolean;
  ultimoCusto: number;
  precoVenda: number;
  situacao: string;
  versao?: number;
}

export interface PecaDadosIniciais {
  situacoes: { id?: number; codigo: string; valor: string; descricao: string }[];
  unidades: { id?: number; codigo: string; valor: string; descricao: string }[];
  tiposPeca: { id?: number; codigo: string; valor: string; descricao: string }[];
  marcasPeca: { id?: number; codigo: string; valor: string; descricao: string }[];
  motivosBaixa: { id?: number; codigo: string; valor: string; descricao: string }[];
}

export interface PecaMovimentacaoItem {
  id: number;
  pecaId?: number;
  tipo: string;
  tipoDescricao?: string;
  quantidade: number;
  saldoAnterior: number;
  saldoPosterior: number;
  precoCustoUnitario: number;
  valorTotal: number;
  vendaId?: number | null;
  fornecedorId?: number | null;
  fornecedorNome?: string | null;
  motivoBaixaId?: number | null;
  motivoBaixaNome?: string | null;
  observacao?: string | null;
  dataMovimentacao: string;
  criadoPor?: string;
}

export interface PecaForm {
  tipoPecaId: string;
  marcaPecaId: string;
  unidadeMedidaId: string;
  codigo: string;
  nome: string;
  descricao: string;
  estoqueMinimo: string;
  ultimoCusto: string;
  precoVenda: string;
  quantidadeInicial: string;
  precoCustoInicial: string;
  fornecedorId: string;
  observacaoInicial: string;
  versao?: number;
}
