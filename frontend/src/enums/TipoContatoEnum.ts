import { EnumDefinicao } from './index';

export enum TipoContatoEnum {
  COMERCIAL = 'COMERCIAL',
  FINANCEIRO = 'FINANCEIRO',
  SUPORTE = 'SUPORTE',
  OUTRO = 'OUTRO',
}

export const TIPO_CONTATO_ENUM_DADOS: Record<TipoContatoEnum, EnumDefinicao<TipoContatoEnum>> = {
  [TipoContatoEnum.COMERCIAL]: { id: 1, codigo: TipoContatoEnum.COMERCIAL, descricao: 'Comercial' },
  [TipoContatoEnum.FINANCEIRO]: { id: 2, codigo: TipoContatoEnum.FINANCEIRO, descricao: 'Financeiro' },
  [TipoContatoEnum.SUPORTE]: { id: 3, codigo: TipoContatoEnum.SUPORTE, descricao: 'Suporte' },
  [TipoContatoEnum.OUTRO]: { id: 4, codigo: TipoContatoEnum.OUTRO, descricao: 'Outro' },
};
