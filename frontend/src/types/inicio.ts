export interface InicioItemEstoque {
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

export interface InicioResumo {
  clientesCadastradosHoje: number;
  veiculosCadastradosHoje: number;
  vendasRealizadasHoje: number;
  itensEstoqueAlteradosHoje: InicioItemEstoque[];
}
