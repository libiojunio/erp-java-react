package com.erp.seguranca.domain.enums;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

import java.util.*;

@Getter
@RequiredArgsConstructor
public enum PermissaoSistemaEnum {

  INICIO_LEITURA("Geral", "Início", TipoPermissao.LEITURA, "Visualizar indicadores e resumo operacional na tela inicial", null),

  ATENDIMENTO_RAPIDO_LEITURA("Geral", "Atendimento Rápido", TipoPermissao.LEITURA, "Consultar placa, cliente, veículo e venda no atendimento rápido", null),
  ATENDIMENTO_RAPIDO_ESCRITA("Geral", "Atendimento Rápido", TipoPermissao.ESCRITA, "Cadastrar/alterar cliente e veículo e registrar/finalizar vendas no atendimento rápido", ATENDIMENTO_RAPIDO_LEITURA),

  EMPRESAS_LEITURA("Sistema", "Empresas", TipoPermissao.LEITURA, "Pesquisar e visualizar empresas", null),
  EMPRESAS_ESCRITA("Sistema", "Empresas", TipoPermissao.ESCRITA, "Cadastrar, alterar, inativar e excluir empresas", EMPRESAS_LEITURA),

  PERFIS_LEITURA("Sistema", "Perfis", TipoPermissao.LEITURA, "Pesquisar e visualizar perfis e suas permissões", null),
  PERFIS_ESCRITA("Sistema", "Perfis", TipoPermissao.ESCRITA, "Cadastrar, alterar, inativar, excluir perfis e gerenciar permissões/usuários", PERFIS_LEITURA),

  USUARIOS_LEITURA("Sistema", "Usuários", TipoPermissao.LEITURA, "Pesquisar e visualizar usuários", null),
  USUARIOS_ESCRITA("Sistema", "Usuários", TipoPermissao.ESCRITA, "Cadastrar, alterar, inativar, desbloquear e excluir usuários", USUARIOS_LEITURA),

  CLIENTES_LEITURA("Clientes", "Clientes", TipoPermissao.LEITURA, "Pesquisar e visualizar clientes, contatos e endereços", null),
  CLIENTES_ESCRITA("Clientes", "Clientes", TipoPermissao.ESCRITA, "Cadastrar, alterar, inativar e excluir clientes, contatos e endereços", CLIENTES_LEITURA),

  MARCAS_LEITURA("Veículos", "Marcas de Veículos", TipoPermissao.LEITURA, "Pesquisar e visualizar marcas de veículos", null),
  MARCAS_ESCRITA("Veículos", "Marcas de Veículos", TipoPermissao.ESCRITA, "Cadastrar, alterar, inativar e excluir marcas de veículos", MARCAS_LEITURA),

  MODELOS_LEITURA("Veículos", "Modelos de Veículos", TipoPermissao.LEITURA, "Pesquisar e visualizar modelos de veículos", null),
  MODELOS_ESCRITA("Veículos", "Modelos de Veículos", TipoPermissao.ESCRITA, "Cadastrar, alterar, inativar e excluir modelos de veículos", MODELOS_LEITURA),

  CORES_LEITURA("Veículos", "Cores", TipoPermissao.LEITURA, "Pesquisar e visualizar cores de veículos", null),
  CORES_ESCRITA("Veículos", "Cores", TipoPermissao.ESCRITA, "Cadastrar, alterar, inativar e excluir cores de veículos", CORES_LEITURA),

  VEICULOS_LEITURA("Veículos", "Veículos", TipoPermissao.LEITURA, "Pesquisar e visualizar veículos e vendas vinculadas", null),
  VEICULOS_ESCRITA("Veículos", "Veículos", TipoPermissao.ESCRITA, "Cadastrar, alterar, inativar e excluir veículos", VEICULOS_LEITURA),

  FORNECEDORES_LEITURA("Fornecedores", "Fornecedores", TipoPermissao.LEITURA, "Pesquisar e visualizar fornecedores", null),
  FORNECEDORES_ESCRITA("Fornecedores", "Fornecedores", TipoPermissao.ESCRITA, "Cadastrar, alterar, inativar e excluir fornecedores", FORNECEDORES_LEITURA),

  TIPOS_PRODUTO_LEITURA("Produtos", "Tipos de Produtos", TipoPermissao.LEITURA, "Pesquisar e visualizar tipos de produtos", null),
  TIPOS_PRODUTO_ESCRITA("Produtos", "Tipos de Produtos", TipoPermissao.ESCRITA, "Cadastrar, alterar, inativar e excluir tipos de produtos", TIPOS_PRODUTO_LEITURA),

  MARCAS_PRODUTO_LEITURA("Produtos", "Marcas de Produtos", TipoPermissao.LEITURA, "Pesquisar e visualizar marcas de produtos", null),
  MARCAS_PRODUTO_ESCRITA("Produtos", "Marcas de Produtos", TipoPermissao.ESCRITA, "Cadastrar, alterar, inativar e excluir marcas de produtos", MARCAS_PRODUTO_LEITURA),

  UNIDADES_MEDIDA_LEITURA("Produtos", "Unidades de Medida", TipoPermissao.LEITURA, "Pesquisar e visualizar unidades de medida", null),
  UNIDADES_MEDIDA_ESCRITA("Produtos", "Unidades de Medida", TipoPermissao.ESCRITA, "Cadastrar, alterar, inativar e excluir unidades de medida", UNIDADES_MEDIDA_LEITURA),

  MOTIVOS_BAIXA_ESTOQUE_LEITURA("Produtos", "Motivos de Baixa de Estoque", TipoPermissao.LEITURA, "Pesquisar e visualizar motivos de baixa de estoque", null),
  MOTIVOS_BAIXA_ESTOQUE_ESCRITA("Produtos", "Motivos de Baixa de Estoque", TipoPermissao.ESCRITA, "Cadastrar, alterar, inativar e excluir motivos de baixa de estoque", MOTIVOS_BAIXA_ESTOQUE_LEITURA),

  PRODUTOS_LEITURA("Produtos", "Produtos", TipoPermissao.LEITURA, "Pesquisar e visualizar produtos e histórico de movimentações", null),
  PRODUTOS_ESCRITA("Produtos", "Produtos", TipoPermissao.ESCRITA, "Cadastrar, alterar, movimentar estoque, inativar e excluir produtos", PRODUTOS_LEITURA),

  FORMAS_PAGAMENTO_LEITURA("Vendas", "Formas de Pagamento", TipoPermissao.LEITURA, "Pesquisar e visualizar formas de pagamento", null),
  FORMAS_PAGAMENTO_ESCRITA("Vendas", "Formas de Pagamento", TipoPermissao.ESCRITA, "Cadastrar, alterar, inativar e excluir formas de pagamento", FORMAS_PAGAMENTO_LEITURA),

  VENDAS_LEITURA("Vendas", "Vendas", TipoPermissao.LEITURA, "Pesquisar e visualizar orçamentos e vendas", null),
  VENDAS_ESCRITA("Vendas", "Vendas", TipoPermissao.ESCRITA, "Criar, alterar, finalizar, cancelar e excluir vendas", VENDAS_LEITURA);

  public enum TipoPermissao {
    LEITURA,
    ESCRITA
  }

  private final String modulo;
  private final String tela;
  private final TipoPermissao tipo;
  private final String descricao;
  private final PermissaoSistemaEnum permissaoLeituraImplicita;

  public static Optional<PermissaoSistemaEnum> fromCodigo(String codigo) {
    if (codigo == null || codigo.isBlank()) {
      return Optional.empty();
    }
    String normalizado = codigo.trim().toUpperCase(Locale.ROOT);
    for (PermissaoSistemaEnum item : values()) {
      if (item.name().equals(normalizado)) {
        return Optional.of(item);
      }
    }
    return Optional.empty();
  }

  public static Set<String> todosCodigos() {
    Set<String> codigos = new LinkedHashSet<>();
    for (PermissaoSistemaEnum item : values()) {
      codigos.add(item.name());
    }
    return codigos;
  }

  public static Set<String> expandirComLeiturasImplicitas(Collection<String> permissoes) {
    Set<String> resultado = new LinkedHashSet<>();
    if (permissoes == null) {
      return resultado;
    }
    for (String codigo : permissoes) {
      fromCodigo(codigo).ifPresent(item -> {
        resultado.add(item.name());
        if (item.getPermissaoLeituraImplicita() != null) {
          resultado.add(item.getPermissaoLeituraImplicita().name());
        }
      });
    }
    return resultado;
  }
}
