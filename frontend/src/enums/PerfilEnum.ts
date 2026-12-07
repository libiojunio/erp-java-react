import { EnumDefinicao } from './index';

export enum PerfilEnum {
  ADMIN = 'ROLE_ADMIN',
  OPERADOR = 'ROLE_OPERADOR',
}

export const PERFIL_ENUM_DADOS: Record<PerfilEnum, EnumDefinicao<PerfilEnum>> = {
  [PerfilEnum.ADMIN]: { id: 1, codigo: PerfilEnum.ADMIN, descricao: 'Administrador do Sistema' },
  [PerfilEnum.OPERADOR]: { id: 2, codigo: PerfilEnum.OPERADOR, descricao: 'Operador do Sistema' },
};
