export interface TipoProdutoItem {
  id: number;
  nome: string;
  situacao: string;
  versao?: number;
}

export interface ProdutoItem {
  id: number;
  empresaId?: number;
  tipoProdutoId?: number;
  tipoProdutoNome?: string | null;
  marcaProdutoId?: number;
  marcaProdutoNome?: string | null;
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

export interface ProdutoDadosIniciais {
  situacoes: { id?: number; codigo: string; valor: string; descricao: string }[];
  unidades: { id?: number; codigo: string; valor: string; descricao: string }[];
  tiposProduto: { id?: number; codigo: string; valor: string; descricao: string }[];
  marcasProduto: { id?: number; codigo: string; valor: string; descricao: string }[];
  motivosBaixa: { id?: number; codigo: string; valor: string; descricao: string }[];
}

export interface ProdutoMovimentacaoItem {
  id: number;
  produtoId?: number;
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

export interface ProdutoForm {
  tipoProdutoId: string;
  marcaProdutoId: string;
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
