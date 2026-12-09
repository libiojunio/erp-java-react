package com.erp.venda.mapper;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.mapper.AbstractMapeador;
import com.erp.venda.domain.FormaPagamento;

import java.util.Collection;

public class FormaPagamentoMapeador extends AbstractMapeador<FormaPagamento> {

  public static final String ID = "id";
  public static final String NOME = "nome";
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
    add(SITUACAO, (contexto, entidade) -> EnumPersistivelUtils.extrairCodigo(entidade.getSituacao()));
    add(VERSAO, (contexto, entidade) -> entidade.getVersao());
  }
}
