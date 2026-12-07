export interface EnumDefinicao<T extends string = string> {
  id: number;
  codigo: T;
  descricao: string;
}

export * from './SituacaoEnum';
export * from './TipoPessoaEnum';
export * from './TipoEnderecoEnum';
export * from './TipoContatoEnum';
export * from './PerfilEnum';
export * from './SeveridadeAlertaEnum';
export * from './TipoPlacaEnum';
