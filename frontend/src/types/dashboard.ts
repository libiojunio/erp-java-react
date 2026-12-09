export interface DashboardItemEstoque {
  id: number;
  codigo?: string | null;
  nome: string;
  unidadeMedidaNome?: string | null;
  saldoInicialDia: number;
  estoqueAtual: number;
  variacaoHoje: number;
  quantidadeMovimentacoes: number;
  ultimaMovimentacaoTipo: string;
  ultimaMovimentacaoTipoDescricao: string;
  ultimaMovimentacaoEm: string;
}

export interface DashboardResumo {
  clientesCadastradosHoje: number;
  veiculosCadastradosHoje: number;
  vendasRealizadasHoje: number;
  itensEstoqueAlteradosHoje: DashboardItemEstoque[];
}
