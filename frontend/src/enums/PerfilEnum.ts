import { EnumDefinicao } from './index';

export enum PerfilEnum {
  ADMIN = 'ROLE_ADMIN',
  CO = 'ROLE_CO',
}

export const PERFIL_ENUM_DADOS: Record<PerfilEnum, EnumDefinicao<PerfilEnum>> = {
  [PerfilEnum.ADMIN]: { id: 1, codigo: PerfilEnum.ADMIN, descricao: 'Administrador do Sistema' },
  [PerfilEnum.CO]: { id: 2, codigo: PerfilEnum.CO, descricao: 'Dono da empresa' },
};
