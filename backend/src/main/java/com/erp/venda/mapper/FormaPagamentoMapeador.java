package com.erp.venda.mapper;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.mapper.AbstractMapeador;
import com.erp.venda.domain.FormaPagamento;

import java.util.Collection;

public class FormaPagamentoMapeador extends AbstractMapeador<FormaPagamento> {

  public static final String ID = "id";
  public static final String NOME = "nome";
  public static final String PERMITE_PARCELAMENTO = "permiteParcelamento";
  public static final String MAXIMO_PARCELAS = "maximoParcelas";
  public static final String PARCELAMENTO_RESUMO = "parcelamentoResumo";
  public static final String SITUACAO = "situacao";
  public static final String VERSAO = "versao";

  public FormaPagamentoMapeador(String... campos) {
    super(campos);
    registrarCampos();
  }

  public FormaPagamentoMapeador(Collection<String> campos) {
    super(campos);
    registrarCampos();
  }

  private void registrarCampos() {
    add(ID, (contexto, entidade) -> entidade.getId());
    add(NOME, (contexto, entidade) -> entidade.getNome());
    add(PERMITE_PARCELAMENTO, (contexto, entidade) -> Boolean.TRUE.equals(entidade.getPermiteParcelamento()));
    add(MAXIMO_PARCELAS, (contexto, entidade) -> {
      if (!Boolean.TRUE.equals(entidade.getPermiteParcelamento())) {
        return 1;
      }
      return entidade.getMaximoParcelas() != null ? entidade.getMaximoParcelas() : 24;
    });
    add(PARCELAMENTO_RESUMO, (contexto, entidade) -> {
      if (!Boolean.TRUE.equals(entidade.getPermiteParcelamento())) {
        return "À vista (1x)";
      }
      int max = entidade.getMaximoParcelas() != null ? entidade.getMaximoParcelas() : 24;
      return "Até " + max + "x";
    });
    add(SITUACAO, (contexto, entidade) -> EnumPersistivelUtils.extrairCodigo(entidade.getSituacao()));
    add(VERSAO, (contexto, entidade) -> entidade.getVersao());
  }
}
