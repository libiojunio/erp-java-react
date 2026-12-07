import { EnumDefinicao } from './index';

export enum TipoEnderecoEnum {
  PRINCIPAL = 'PRINCIPAL',
  ENTREGA = 'ENTREGA',
  COBRANCA = 'COBRANCA',
  OUTRO = 'OUTRO',
}

export const TIPO_ENDERECO_ENUM_DADOS: Record<TipoEnderecoEnum, EnumDefinicao<TipoEnderecoEnum>> = {
  [TipoEnderecoEnum.PRINCIPAL]: { id: 1, codigo: TipoEnderecoEnum.PRINCIPAL, descricao: 'Principal' },
  [TipoEnderecoEnum.ENTREGA]: { id: 2, codigo: TipoEnderecoEnum.ENTREGA, descricao: 'Entrega' },
  [TipoEnderecoEnum.COBRANCA]: { id: 3, codigo: TipoEnderecoEnum.COBRANCA, descricao: 'Cobrança' },
  [TipoEnderecoEnum.OUTRO]: { id: 4, codigo: TipoEnderecoEnum.OUTRO, descricao: 'Outro' },
};
