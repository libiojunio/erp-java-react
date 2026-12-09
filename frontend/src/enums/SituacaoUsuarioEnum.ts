import { EnumDefinicao } from './index';

export enum SituacaoUsuarioEnum {
  ATIVO = 'ATIVO',
  INATIVO = 'INATIVO',
  BLOQUEADO = 'BLOQUEADO',
}

export const SITUACAO_USUARIO_ENUM_DADOS: Record<SituacaoUsuarioEnum, EnumDefinicao<SituacaoUsuarioEnum>> = {
  [SituacaoUsuarioEnum.ATIVO]: { id: 1, codigo: SituacaoUsuarioEnum.ATIVO, descricao: 'Ativo' },
  [SituacaoUsuarioEnum.INATIVO]: { id: 2, codigo: SituacaoUsuarioEnum.INATIVO, descricao: 'Inativo' },
  [SituacaoUsuarioEnum.BLOQUEADO]: { id: 3, codigo: SituacaoUsuarioEnum.BLOQUEADO, descricao: 'Bloqueado' },
};
