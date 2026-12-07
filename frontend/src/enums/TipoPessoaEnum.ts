import { EnumDefinicao } from './index';

export enum TipoPessoaEnum {
  PF = 'PF',
  PJ = 'PJ',
}

export const TIPO_PESSOA_ENUM_DADOS: Record<TipoPessoaEnum, EnumDefinicao<TipoPessoaEnum>> = {
  [TipoPessoaEnum.PF]: { id: 1, codigo: TipoPessoaEnum.PF, descricao: 'Pessoa Física' },
  [TipoPessoaEnum.PJ]: { id: 2, codigo: TipoPessoaEnum.PJ, descricao: 'Pessoa Jurídica' },
};
