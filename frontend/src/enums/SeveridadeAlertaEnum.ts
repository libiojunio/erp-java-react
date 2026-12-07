import { EnumDefinicao } from './index';

export enum SeveridadeAlertaEnum {
  SUCCESS = 'success',
  ERROR = 'error',
  WARNING = 'warning',
  INFO = 'info',
}

export const SEVERIDADE_ALERTA_ENUM_DADOS: Record<
  SeveridadeAlertaEnum,
  EnumDefinicao<SeveridadeAlertaEnum>
> = {
  [SeveridadeAlertaEnum.SUCCESS]: { id: 1, codigo: SeveridadeAlertaEnum.SUCCESS, descricao: 'Sucesso' },
  [SeveridadeAlertaEnum.ERROR]: { id: 2, codigo: SeveridadeAlertaEnum.ERROR, descricao: 'Erro' },
  [SeveridadeAlertaEnum.WARNING]: { id: 3, codigo: SeveridadeAlertaEnum.WARNING, descricao: 'Aviso' },
  [SeveridadeAlertaEnum.INFO]: { id: 4, codigo: SeveridadeAlertaEnum.INFO, descricao: 'Informação' },
};
