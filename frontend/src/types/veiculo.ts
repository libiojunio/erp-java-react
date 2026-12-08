import { OpcaoSelect } from './cliente';

export interface ClienteVinculadoVeiculo {
  id: number;
  tipoPessoa: string;
  documento: string | null;
  nomeRazaoSocial: string;
  nomeFantasia?: string | null;
  situacao?: string;
}

export interface VeiculoItem {
  id: number;
  placa: string;
  placaAnterior?: string | null;
  tipo: string;
  marcaNome: string;
  modeloNome: string;
  anoFabricacao: number;
  corNome: string;
  quantidadeClientes: number;
  clientesResumo: string;
  clientes?: ClienteVinculadoVeiculo[];
  situacao: string;
}

export interface VeiculoDetalhes {
  id: number;
  empresaId: number;
  placa: string;
  placaAnterior?: string | null;
  tipo: string;
  marcaId: number;
  marcaNome: string;
  modeloId: number;
  modeloNome: string;
  anoFabricacao: number;
  corId: number;
  corNome: string;
  situacao: string;
  versao: number;
  clientes: ClienteVinculadoVeiculo[];
}

export interface VeiculoForm {
  placa: string;
  placaAnterior: string;
  tipo: string;
  marcaId: string;
  modeloId: string;
  anoFabricacao: string;
  corId: string;
  versao?: number;
  clientes: ClienteVinculadoVeiculo[];
}

export interface VeiculoDadosIniciais {
  situacoes: OpcaoSelect[];
  tiposPlaca: OpcaoSelect[];
}

export interface CadastroSimplesItem {
  id: number;
  nome: string;
  situacao: string;
}

export interface CadastroSimplesDetalhes {
  id: number;
  nome: string;
  situacao: string;
  versao: number;
}

export interface ModeloItem {
  id: number;
  marcaNome: string;
  nome: string;
  situacao: string;
}

export interface ModeloDetalhes {
  id: number;
  marcaId: number;
  marcaNome: string;
  nome: string;
  situacao: string;
  versao: number;
}
