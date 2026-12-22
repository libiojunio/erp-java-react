import { Usuario } from '../types/auth';
import { PerfilEnum } from './PerfilEnum';

export enum PermissaoEnum {
  INICIO_LEITURA = 'INICIO_LEITURA',

  ATENDIMENTO_RAPIDO_LEITURA = 'ATENDIMENTO_RAPIDO_LEITURA',
  ATENDIMENTO_RAPIDO_ESCRITA = 'ATENDIMENTO_RAPIDO_ESCRITA',

  EMPRESAS_LEITURA = 'EMPRESAS_LEITURA',
  EMPRESAS_ESCRITA = 'EMPRESAS_ESCRITA',

  PERFIS_LEITURA = 'PERFIS_LEITURA',
  PERFIS_ESCRITA = 'PERFIS_ESCRITA',

  USUARIOS_LEITURA = 'USUARIOS_LEITURA',
  USUARIOS_ESCRITA = 'USUARIOS_ESCRITA',

  CLIENTES_LEITURA = 'CLIENTES_LEITURA',
  CLIENTES_ESCRITA = 'CLIENTES_ESCRITA',

  MARCAS_LEITURA = 'MARCAS_LEITURA',
  MARCAS_ESCRITA = 'MARCAS_ESCRITA',

  MODELOS_LEITURA = 'MODELOS_LEITURA',
  MODELOS_ESCRITA = 'MODELOS_ESCRITA',

  CORES_LEITURA = 'CORES_LEITURA',
  CORES_ESCRITA = 'CORES_ESCRITA',

  VEICULOS_LEITURA = 'VEICULOS_LEITURA',
  VEICULOS_ESCRITA = 'VEICULOS_ESCRITA',

  FORNECEDORES_LEITURA = 'FORNECEDORES_LEITURA',
  FORNECEDORES_ESCRITA = 'FORNECEDORES_ESCRITA',

  TIPOS_PRODUTO_LEITURA = 'TIPOS_PRODUTO_LEITURA',
  TIPOS_PRODUTO_ESCRITA = 'TIPOS_PRODUTO_ESCRITA',

  MARCAS_PRODUTO_LEITURA = 'MARCAS_PRODUTO_LEITURA',
  MARCAS_PRODUTO_ESCRITA = 'MARCAS_PRODUTO_ESCRITA',

  UNIDADES_MEDIDA_LEITURA = 'UNIDADES_MEDIDA_LEITURA',
  UNIDADES_MEDIDA_ESCRITA = 'UNIDADES_MEDIDA_ESCRITA',

  MOTIVOS_BAIXA_ESTOQUE_LEITURA = 'MOTIVOS_BAIXA_ESTOQUE_LEITURA',
  MOTIVOS_BAIXA_ESTOQUE_ESCRITA = 'MOTIVOS_BAIXA_ESTOQUE_ESCRITA',

  PRODUTOS_LEITURA = 'PRODUTOS_LEITURA',
  PRODUTOS_ESCRITA = 'PRODUTOS_ESCRITA',

  FORMAS_PAGAMENTO_LEITURA = 'FORMAS_PAGAMENTO_LEITURA',
  FORMAS_PAGAMENTO_ESCRITA = 'FORMAS_PAGAMENTO_ESCRITA',

  VENDAS_LEITURA = 'VENDAS_LEITURA',
  VENDAS_ESCRITA = 'VENDAS_ESCRITA',
}

const LEITURA_PARA_ESCRITA: Partial<Record<string, string>> = {
  [PermissaoEnum.ATENDIMENTO_RAPIDO_LEITURA]: PermissaoEnum.ATENDIMENTO_RAPIDO_ESCRITA,
  [PermissaoEnum.EMPRESAS_LEITURA]: PermissaoEnum.EMPRESAS_ESCRITA,
  [PermissaoEnum.PERFIS_LEITURA]: PermissaoEnum.PERFIS_ESCRITA,
  [PermissaoEnum.USUARIOS_LEITURA]: PermissaoEnum.USUARIOS_ESCRITA,
  [PermissaoEnum.CLIENTES_LEITURA]: PermissaoEnum.CLIENTES_ESCRITA,
  [PermissaoEnum.MARCAS_LEITURA]: PermissaoEnum.MARCAS_ESCRITA,
  [PermissaoEnum.MODELOS_LEITURA]: PermissaoEnum.MODELOS_ESCRITA,
  [PermissaoEnum.CORES_LEITURA]: PermissaoEnum.CORES_ESCRITA,
  [PermissaoEnum.VEICULOS_LEITURA]: PermissaoEnum.VEICULOS_ESCRITA,
  [PermissaoEnum.FORNECEDORES_LEITURA]: PermissaoEnum.FORNECEDORES_ESCRITA,
  [PermissaoEnum.TIPOS_PRODUTO_LEITURA]: PermissaoEnum.TIPOS_PRODUTO_ESCRITA,
  [PermissaoEnum.MARCAS_PRODUTO_LEITURA]: PermissaoEnum.MARCAS_PRODUTO_ESCRITA,
  [PermissaoEnum.UNIDADES_MEDIDA_LEITURA]: PermissaoEnum.UNIDADES_MEDIDA_ESCRITA,
  [PermissaoEnum.MOTIVOS_BAIXA_ESTOQUE_LEITURA]: PermissaoEnum.MOTIVOS_BAIXA_ESTOQUE_ESCRITA,
  [PermissaoEnum.PRODUTOS_LEITURA]: PermissaoEnum.PRODUTOS_ESCRITA,
  [PermissaoEnum.FORMAS_PAGAMENTO_LEITURA]: PermissaoEnum.FORMAS_PAGAMENTO_ESCRITA,
  [PermissaoEnum.VENDAS_LEITURA]: PermissaoEnum.VENDAS_ESCRITA,
};

export function usuarioEhAdmin(usuario?: Usuario | null): boolean {
  return Boolean(usuario?.perfis?.some((p) => p.toUpperCase() === PerfilEnum.ADMIN));
}

export function temPermissaoUsuario(usuario: Usuario | null | undefined, permissao?: string): boolean {
  if (!permissao) {
    return true;
  }
  if (!usuario) {
    return false;
  }
  if (usuarioEhAdmin(usuario)) {
    return true;
  }
  const lista = usuario.permissoes || [];
  if (lista.includes(permissao)) {
    return true;
  }
  const escritaCorrespondente = LEITURA_PARA_ESCRITA[permissao];
  return Boolean(escritaCorrespondente && lista.includes(escritaCorrespondente));
}

const ROTAS_INICIAIS_ORDENADAS: { path: string; permissao: PermissaoEnum }[] = [
  { path: '/inicio', permissao: PermissaoEnum.INICIO_LEITURA },
  { path: '/atendimento', permissao: PermissaoEnum.ATENDIMENTO_RAPIDO_LEITURA },
  { path: '/clientes', permissao: PermissaoEnum.CLIENTES_LEITURA },
  { path: '/veiculos', permissao: PermissaoEnum.VEICULOS_LEITURA },
  { path: '/produtos', permissao: PermissaoEnum.PRODUTOS_LEITURA },
  { path: '/vendas', permissao: PermissaoEnum.VENDAS_LEITURA },
  { path: '/fornecedores', permissao: PermissaoEnum.FORNECEDORES_LEITURA },
  { path: '/marcas', permissao: PermissaoEnum.MARCAS_LEITURA },
  { path: '/modelos', permissao: PermissaoEnum.MODELOS_LEITURA },
  { path: '/cores', permissao: PermissaoEnum.CORES_LEITURA },
  { path: '/tipos-produto', permissao: PermissaoEnum.TIPOS_PRODUTO_LEITURA },
  { path: '/marcas-produto', permissao: PermissaoEnum.MARCAS_PRODUTO_LEITURA },
  { path: '/unidades-medida', permissao: PermissaoEnum.UNIDADES_MEDIDA_LEITURA },
  { path: '/motivos-baixa-estoque', permissao: PermissaoEnum.MOTIVOS_BAIXA_ESTOQUE_LEITURA },
  { path: '/formas-pagamento', permissao: PermissaoEnum.FORMAS_PAGAMENTO_LEITURA },
  { path: '/empresas', permissao: PermissaoEnum.EMPRESAS_LEITURA },
  { path: '/sistema/perfis', permissao: PermissaoEnum.PERFIS_LEITURA },
  { path: '/sistema/usuarios', permissao: PermissaoEnum.USUARIOS_LEITURA },
];

export function obterPrimeiraRotaPermitida(usuario?: Usuario | null): string {
  for (const rota of ROTAS_INICIAIS_ORDENADAS) {
    if (temPermissaoUsuario(usuario, rota.permissao)) {
      return rota.path;
    }
  }
  return '/inicio';
}
