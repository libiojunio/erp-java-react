import { EnumDefinicao } from './index';

export enum TipoPlacaEnum {
  ANTIGO = 'ANTIGO',
  MERCOSUL = 'MERCOSUL',
}

export const TIPO_PLACA_ENUM_DADOS: Record<TipoPlacaEnum, EnumDefinicao<TipoPlacaEnum>> = {
  [TipoPlacaEnum.ANTIGO]: { id: 1, codigo: TipoPlacaEnum.ANTIGO, descricao: 'Antigo (ABC1234)' },
  [TipoPlacaEnum.MERCOSUL]: { id: 2, codigo: TipoPlacaEnum.MERCOSUL, descricao: 'Mercosul (ABC1D23)' },
};
