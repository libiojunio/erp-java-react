import { EnumDefinicao } from './index';

export enum SituacaoEnum {
  ATIVO = 'ATIVO',
  INATIVO = 'INATIVO',
}

export const SITUACAO_ENUM_DADOS: Record<SituacaoEnum, EnumDefinicao<SituacaoEnum>> = {
  [SituacaoEnum.ATIVO]: { id: 1, codigo: SituacaoEnum.ATIVO, descricao: 'Ativo' },
  [SituacaoEnum.INATIVO]: { id: 2, codigo: SituacaoEnum.INATIVO, descricao: 'Inativo' },
};
