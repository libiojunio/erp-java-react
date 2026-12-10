package com.erp.produto.mapper;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.mapper.AbstractMapeador;
import com.erp.produto.domain.Produto;

import java.math.BigDecimal;
import java.util.Collection;

public class ProdutoMapeador extends AbstractMapeador<Produto> {

  public static final String ID = "id";
  public static final String EMPRESA_ID = "empresaId";
  public static final String TIPO_PRODUTO_ID = "tipoProdutoId";
  public static final String TIPO_PRODUTO_NOME = "tipoProdutoNome";
  public static final String MARCA_PRODUTO_ID = "marcaProdutoId";
  public static final String MARCA_PRODUTO_NOME = "marcaProdutoNome";
  public static final String UNIDADE_MEDIDA_ID = "unidadeMedidaId";
  public static final String UNIDADE_MEDIDA_NOME = "unidadeMedidaNome";
  public static final String CODIGO = "codigo";
  public static final String NOME = "nome";
  public static final String DESCRICAO = "descricao";
  public static final String ESTOQUE_ATUAL = "estoqueAtual";
  public static final String ESTOQUE_MINIMO = "estoqueMinimo";
  public static final String ESTOQUE_BAIXO = "estoqueBaixo";
  public static final String ULTIMO_CUSTO = "ultimoCusto";
  public static final String PRECO_VENDA = "precoVenda";
  public static final String SITUACAO = "situacao";
  public static final String VERSAO = "versao";

  public ProdutoMapeador(String... campos) {
    super(campos);
    registrarCampos();
  }

  public ProdutoMapeador(Collection<String> campos) {
    super(campos);
    registrarCampos();
  }

  private void registrarCampos() {
    add(ID, (contexto, produto) -> produto.getId());
    add(EMPRESA_ID, (contexto, produto) -> produto.getEmpresaId());
    add(TIPO_PRODUTO_ID, (contexto, produto) -> produto.getTipoProduto() != null ? produto.getTipoProduto().getId() : null);
    add(TIPO_PRODUTO_NOME, (contexto, produto) -> produto.getTipoProduto() != null ? produto.getTipoProduto().getNome() : null);
    add(MARCA_PRODUTO_ID, (contexto, produto) -> produto.getMarcaProduto() != null ? produto.getMarcaProduto().getId() : null);
    add(MARCA_PRODUTO_NOME, (contexto, produto) -> produto.getMarcaProduto() != null ? produto.getMarcaProduto().getNome() : null);
    add(UNIDADE_MEDIDA_ID, (contexto, produto) -> produto.getUnidadeMedida() != null ? produto.getUnidadeMedida().getId() : null);
    add(UNIDADE_MEDIDA_NOME, (contexto, produto) -> produto.getUnidadeMedida() != null ? produto.getUnidadeMedida().getNome() : null);
    add(CODIGO, (contexto, produto) -> produto.getCodigo());
    add(NOME, (contexto, produto) -> produto.getNome());
    add(DESCRICAO, (contexto, produto) -> produto.getDescricao());
    add(ESTOQUE_ATUAL, (contexto, produto) -> produto.getEstoqueAtual());
    add(ESTOQUE_MINIMO, (contexto, produto) -> produto.getEstoqueMinimo());
    add(ESTOQUE_BAIXO, (contexto, produto) -> {
      BigDecimal atual = produto.getEstoqueAtual() != null ? produto.getEstoqueAtual() : BigDecimal.ZERO;
      BigDecimal min = produto.getEstoqueMinimo() != null ? produto.getEstoqueMinimo() : BigDecimal.ZERO;
      return atual.compareTo(min) <= 0;
    });
    add(ULTIMO_CUSTO, (contexto, produto) -> produto.getUltimoCusto());
    add(PRECO_VENDA, (contexto, produto) -> produto.getPrecoVenda());
    add(SITUACAO, (contexto, produto) -> EnumPersistivelUtils.extrairCodigo(produto.getSituacao()));
    add(VERSAO, (contexto, produto) -> produto.getVersao());
  }
}
