import { ClienteVinculadoVeiculo } from './veiculo';

export interface VeiculoBuscaItem {
  id: number;
  placa: string;
  tipo?: string;
  marcaNome?: string | null;
  modeloNome?: string | null;
  anoFabricacao?: number | null;
  corNome?: string | null;
  clientes: ClienteVinculadoVeiculo[];
}

export interface VendaItemDto {
  id?: number;
  pecaId: number;
  pecaCodigo?: string | null;
  pecaNome: string;
  tipoPecaNome?: string | null;
  unidadeMedidaNome?: string | null;
  estoqueAtual?: number;
  quantidade: number;
  valorUnitario: number;
  custoUnitario: number;
  valorSubtotal: number;
}

export interface VendaListagemItem {
  id: number;
  veiculoId?: number;
  veiculoPlaca: string;
  veiculoDescricao?: string | null;
  clienteId?: number;
  clienteNome: string;
  dataVenda: string;
  formaPagamentoId?: number;
  formaPagamentoNome?: string | null;
  status: string;
  statusDescricao?: string;
  quantidadeItens: number;
  valorSubtotal?: number;
  valorDesconto?: number;
  valorTotal: number;
}

export interface VendaDetalhe {
  id: number;
  empresaId: number;
  veiculoId: number;
  veiculoPlaca: string;
  veiculoDescricao?: string | null;
  clienteId: number;
  clienteNome: string;
  clienteTipoPessoa?: string | null;
  clienteDocumento?: string | null;
  dataVenda: string;
  formaPagamentoId: number;
  formaPagamentoNome?: string | null;
  status: string;
  statusDescricao?: string;
  valorSubtotal: number;
  valorDesconto: number;
  valorTotal: number;
  observacoes?: string | null;
  versao?: number;
  itens: VendaItemDto[];
}

export interface VendaDadosIniciais {
  statuses: { id?: number; codigo: string; valor: string; descricao: string }[];
  formasPagamento: { id?: number; codigo: string; valor: string; descricao: string }[];
}

export interface VendaForm {
  veiculoId: string;
  clienteId: string;
  dataVenda: string;
  formaPagamentoId: string;
  valorDesconto: string;
  observacoes: string;
  versao?: number;
  itens: VendaItemDto[];
}
