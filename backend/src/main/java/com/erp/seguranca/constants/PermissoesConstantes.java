package com.erp.seguranca.constants;

/**
 * Constantes de papéis, códigos de permissão por tela e expressões de autorização (@PreAuthorize).
 */
public final class PermissoesConstantes {

  private PermissoesConstantes() {
  }

  public static final String ROLE_ADMIN = "ROLE_ADMIN";
  public static final String ROLE_CO = "ROLE_CO";

  // Códigos de permissão por tela
  public static final String INICIO_LEITURA = "INICIO_LEITURA";

  public static final String ATENDIMENTO_RAPIDO_LEITURA = "ATENDIMENTO_RAPIDO_LEITURA";
  public static final String ATENDIMENTO_RAPIDO_ESCRITA = "ATENDIMENTO_RAPIDO_ESCRITA";

  public static final String EMPRESAS_LEITURA = "EMPRESAS_LEITURA";
  public static final String EMPRESAS_ESCRITA = "EMPRESAS_ESCRITA";

  public static final String PERFIS_LEITURA = "PERFIS_LEITURA";
  public static final String PERFIS_ESCRITA = "PERFIS_ESCRITA";

  public static final String USUARIOS_LEITURA = "USUARIOS_LEITURA";
  public static final String USUARIOS_ESCRITA = "USUARIOS_ESCRITA";

  public static final String CLIENTES_LEITURA = "CLIENTES_LEITURA";
  public static final String CLIENTES_ESCRITA = "CLIENTES_ESCRITA";

  public static final String MARCAS_LEITURA = "MARCAS_LEITURA";
  public static final String MARCAS_ESCRITA = "MARCAS_ESCRITA";

  public static final String MODELOS_LEITURA = "MODELOS_LEITURA";
  public static final String MODELOS_ESCRITA = "MODELOS_ESCRITA";

  public static final String CORES_LEITURA = "CORES_LEITURA";
  public static final String CORES_ESCRITA = "CORES_ESCRITA";

  public static final String VEICULOS_LEITURA = "VEICULOS_LEITURA";
  public static final String VEICULOS_ESCRITA = "VEICULOS_ESCRITA";

  public static final String FORNECEDORES_LEITURA = "FORNECEDORES_LEITURA";
  public static final String FORNECEDORES_ESCRITA = "FORNECEDORES_ESCRITA";

  public static final String TIPOS_PRODUTO_LEITURA = "TIPOS_PRODUTO_LEITURA";
  public static final String TIPOS_PRODUTO_ESCRITA = "TIPOS_PRODUTO_ESCRITA";

  public static final String MARCAS_PRODUTO_LEITURA = "MARCAS_PRODUTO_LEITURA";
  public static final String MARCAS_PRODUTO_ESCRITA = "MARCAS_PRODUTO_ESCRITA";

  public static final String UNIDADES_MEDIDA_LEITURA = "UNIDADES_MEDIDA_LEITURA";
  public static final String UNIDADES_MEDIDA_ESCRITA = "UNIDADES_MEDIDA_ESCRITA";

  public static final String MOTIVOS_BAIXA_ESTOQUE_LEITURA = "MOTIVOS_BAIXA_ESTOQUE_LEITURA";
  public static final String MOTIVOS_BAIXA_ESTOQUE_ESCRITA = "MOTIVOS_BAIXA_ESTOQUE_ESCRITA";

  public static final String PRODUTOS_LEITURA = "PRODUTOS_LEITURA";
  public static final String PRODUTOS_ESCRITA = "PRODUTOS_ESCRITA";

  public static final String FORMAS_PAGAMENTO_LEITURA = "FORMAS_PAGAMENTO_LEITURA";
  public static final String FORMAS_PAGAMENTO_ESCRITA = "FORMAS_PAGAMENTO_ESCRITA";

  public static final String VENDAS_LEITURA = "VENDAS_LEITURA";
  public static final String VENDAS_ESCRITA = "VENDAS_ESCRITA";

  // Expressões SpEL para @PreAuthorize
  public static final String AUTH_INICIO_LEITURA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + INICIO_LEITURA + "')";

  public static final String AUTH_ARQUIVOS_ESCRITA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + EMPRESAS_ESCRITA + "', '" + CLIENTES_ESCRITA + "', '" + ATENDIMENTO_RAPIDO_ESCRITA + "')";

  public static final String AUTH_EMPRESAS_LEITURA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + EMPRESAS_LEITURA + "')";
  public static final String AUTH_EMPRESAS_ESCRITA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + EMPRESAS_ESCRITA + "')";

  public static final String AUTH_PERFIS_LEITURA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + PERFIS_LEITURA + "')";
  public static final String AUTH_PERFIS_OPCOES =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + PERFIS_LEITURA + "', '" + USUARIOS_LEITURA + "', '" + USUARIOS_ESCRITA + "')";
  public static final String AUTH_PERFIS_ESCRITA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + PERFIS_ESCRITA + "')";

  public static final String AUTH_USUARIOS_LEITURA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + USUARIOS_LEITURA + "')";
  public static final String AUTH_USUARIOS_ESCRITA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + USUARIOS_ESCRITA + "')";

  public static final String AUTH_CLIENTES_LEITURA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + CLIENTES_LEITURA + "', '" + ATENDIMENTO_RAPIDO_LEITURA + "')";
  public static final String AUTH_CLIENTES_CONSULTA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + CLIENTES_LEITURA + "', '" + VEICULOS_LEITURA + "', '" + VENDAS_LEITURA + "', '" + ATENDIMENTO_RAPIDO_LEITURA + "')";
  public static final String AUTH_CLIENTES_EDICAO =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + CLIENTES_ESCRITA + "', '" + ATENDIMENTO_RAPIDO_ESCRITA + "')";
  public static final String AUTH_CLIENTES_ESCRITA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + CLIENTES_ESCRITA + "')";

  public static final String AUTH_MARCAS_LEITURA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + MARCAS_LEITURA + "')";
  public static final String AUTH_MARCAS_OPCOES =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + MARCAS_LEITURA + "', '" + MODELOS_LEITURA + "', '" + VEICULOS_LEITURA + "', '" + ATENDIMENTO_RAPIDO_LEITURA + "')";
  public static final String AUTH_MARCAS_ESCRITA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + MARCAS_ESCRITA + "')";

  public static final String AUTH_MODELOS_LEITURA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + MODELOS_LEITURA + "')";
  public static final String AUTH_MODELOS_OPCOES =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + MODELOS_LEITURA + "', '" + VEICULOS_LEITURA + "', '" + ATENDIMENTO_RAPIDO_LEITURA + "')";
  public static final String AUTH_MODELOS_ESCRITA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + MODELOS_ESCRITA + "')";

  public static final String AUTH_CORES_LEITURA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + CORES_LEITURA + "')";
  public static final String AUTH_CORES_OPCOES =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + CORES_LEITURA + "', '" + VEICULOS_LEITURA + "', '" + ATENDIMENTO_RAPIDO_LEITURA + "')";
  public static final String AUTH_CORES_ESCRITA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + CORES_ESCRITA + "')";

  public static final String AUTH_VEICULOS_LEITURA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + VEICULOS_LEITURA + "', '" + ATENDIMENTO_RAPIDO_LEITURA + "')";
  public static final String AUTH_VEICULOS_CONSULTA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + VEICULOS_LEITURA + "', '" + VENDAS_LEITURA + "', '" + ATENDIMENTO_RAPIDO_LEITURA + "')";
  public static final String AUTH_VEICULOS_EDICAO =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + VEICULOS_ESCRITA + "', '" + ATENDIMENTO_RAPIDO_ESCRITA + "')";
  public static final String AUTH_VEICULOS_ESCRITA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + VEICULOS_ESCRITA + "')";

  public static final String AUTH_FORNECEDORES_LEITURA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + FORNECEDORES_LEITURA + "')";
  public static final String AUTH_FORNECEDORES_CONSULTA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + FORNECEDORES_LEITURA + "', '" + PRODUTOS_LEITURA + "', '" + PRODUTOS_ESCRITA + "')";
  public static final String AUTH_FORNECEDORES_ESCRITA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + FORNECEDORES_ESCRITA + "')";

  public static final String AUTH_TIPOS_PRODUTO_LEITURA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + TIPOS_PRODUTO_LEITURA + "')";
  public static final String AUTH_TIPOS_PRODUTO_OPCOES =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + TIPOS_PRODUTO_LEITURA + "', '" + PRODUTOS_LEITURA + "', '" + PRODUTOS_ESCRITA + "')";
  public static final String AUTH_TIPOS_PRODUTO_ESCRITA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + TIPOS_PRODUTO_ESCRITA + "')";

  public static final String AUTH_MARCAS_PRODUTO_LEITURA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + MARCAS_PRODUTO_LEITURA + "')";
  public static final String AUTH_MARCAS_PRODUTO_OPCOES =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + MARCAS_PRODUTO_LEITURA + "', '" + PRODUTOS_LEITURA + "', '" + PRODUTOS_ESCRITA + "')";
  public static final String AUTH_MARCAS_PRODUTO_ESCRITA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + MARCAS_PRODUTO_ESCRITA + "')";

  public static final String AUTH_UNIDADES_MEDIDA_LEITURA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + UNIDADES_MEDIDA_LEITURA + "')";
  public static final String AUTH_UNIDADES_MEDIDA_OPCOES =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + UNIDADES_MEDIDA_LEITURA + "', '" + PRODUTOS_LEITURA + "', '" + PRODUTOS_ESCRITA + "')";
  public static final String AUTH_UNIDADES_MEDIDA_ESCRITA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + UNIDADES_MEDIDA_ESCRITA + "')";

  public static final String AUTH_MOTIVOS_BAIXA_ESTOQUE_LEITURA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + MOTIVOS_BAIXA_ESTOQUE_LEITURA + "')";
  public static final String AUTH_MOTIVOS_BAIXA_ESTOQUE_OPCOES =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + MOTIVOS_BAIXA_ESTOQUE_LEITURA + "', '" + PRODUTOS_LEITURA + "', '" + PRODUTOS_ESCRITA + "')";
  public static final String AUTH_MOTIVOS_BAIXA_ESTOQUE_ESCRITA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + MOTIVOS_BAIXA_ESTOQUE_ESCRITA + "')";

  public static final String AUTH_PRODUTOS_LEITURA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + PRODUTOS_LEITURA + "')";
  public static final String AUTH_PRODUTOS_CONSULTA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + PRODUTOS_LEITURA + "', '" + VENDAS_LEITURA + "', '" + ATENDIMENTO_RAPIDO_LEITURA + "')";
  public static final String AUTH_PRODUTOS_ESCRITA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + PRODUTOS_ESCRITA + "')";

  public static final String AUTH_FORMAS_PAGAMENTO_LEITURA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + FORMAS_PAGAMENTO_LEITURA + "')";
  public static final String AUTH_FORMAS_PAGAMENTO_OPCOES =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + FORMAS_PAGAMENTO_LEITURA + "', '" + VENDAS_LEITURA + "', '" + ATENDIMENTO_RAPIDO_LEITURA + "')";
  public static final String AUTH_FORMAS_PAGAMENTO_ESCRITA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + FORMAS_PAGAMENTO_ESCRITA + "')";

  public static final String AUTH_VENDAS_LEITURA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + VENDAS_LEITURA + "', '" + VEICULOS_LEITURA + "', '" + ATENDIMENTO_RAPIDO_LEITURA + "')";
  public static final String AUTH_VENDAS_DADOS_INICIAIS =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + VENDAS_LEITURA + "', '" + ATENDIMENTO_RAPIDO_LEITURA + "')";
  public static final String AUTH_VENDAS_ESCRITA =
      "hasAnyAuthority('" + ROLE_ADMIN + "', '" + VENDAS_ESCRITA + "', '" + ATENDIMENTO_RAPIDO_ESCRITA + "')";
}
