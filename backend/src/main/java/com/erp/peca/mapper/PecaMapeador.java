package com.erp.peca.mapper;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.mapper.AbstractMapeador;
import com.erp.peca.domain.Peca;

import java.math.BigDecimal;
import java.util.Collection;

public class PecaMapeador extends AbstractMapeador<Peca> {

  public static final String ID = "id";
  public static final String EMPRESA_ID = "empresaId";
  public static final String TIPO_PECA_ID = "tipoPecaId";
  public static final String TIPO_PECA_NOME = "tipoPecaNome";
  public static final String MARCA_PECA_ID = "marcaPecaId";
  public static final String MARCA_PECA_NOME = "marcaPecaNome";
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

  public PecaMapeador(String... campos) {
    super(campos);
    registrarCampos();
  }

  public PecaMapeador(Collection<String> campos) {
    super(campos);
    registrarCampos();
  }

  private void registrarCampos() {
    add(ID, (contexto, peca) -> peca.getId());
    add(EMPRESA_ID, (contexto, peca) -> peca.getEmpresaId());
    add(TIPO_PECA_ID, (contexto, peca) -> peca.getTipoPeca() != null ? peca.getTipoPeca().getId() : null);
    add(TIPO_PECA_NOME, (contexto, peca) -> peca.getTipoPeca() != null ? peca.getTipoPeca().getNome() : null);
    add(MARCA_PECA_ID, (contexto, peca) -> peca.getMarcaPeca() != null ? peca.getMarcaPeca().getId() : null);
    add(MARCA_PECA_NOME, (contexto, peca) -> peca.getMarcaPeca() != null ? peca.getMarcaPeca().getNome() : null);
    add(UNIDADE_MEDIDA_ID, (contexto, peca) -> peca.getUnidadeMedida() != null ? peca.getUnidadeMedida().getId() : null);
    add(UNIDADE_MEDIDA_NOME, (contexto, peca) -> peca.getUnidadeMedida() != null ? peca.getUnidadeMedida().getNome() : null);
    add(CODIGO, (contexto, peca) -> peca.getCodigo());
    add(NOME, (contexto, peca) -> peca.getNome());
    add(DESCRICAO, (contexto, peca) -> peca.getDescricao());
    add(ESTOQUE_ATUAL, (contexto, peca) -> peca.getEstoqueAtual());
    add(ESTOQUE_MINIMO, (contexto, peca) -> peca.getEstoqueMinimo());
    add(ESTOQUE_BAIXO, (contexto, peca) -> {
      BigDecimal atual = peca.getEstoqueAtual() != null ? peca.getEstoqueAtual() : BigDecimal.ZERO;
      BigDecimal min = peca.getEstoqueMinimo() != null ? peca.getEstoqueMinimo() : BigDecimal.ZERO;
      return atual.compareTo(min) <= 0;
    });
    add(ULTIMO_CUSTO, (contexto, peca) -> peca.getUltimoCusto());
    add(PRECO_VENDA, (contexto, peca) -> peca.getPrecoVenda());
    add(SITUACAO, (contexto, peca) -> EnumPersistivelUtils.extrairCodigo(peca.getSituacao()));
    add(VERSAO, (contexto, peca) -> peca.getVersao());
  }
}
