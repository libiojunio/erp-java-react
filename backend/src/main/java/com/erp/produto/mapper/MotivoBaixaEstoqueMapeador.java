package com.erp.produto.mapper;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.mapper.AbstractMapeador;
import com.erp.produto.domain.MotivoBaixaEstoque;

import java.util.Collection;

public class MotivoBaixaEstoqueMapeador extends AbstractMapeador<MotivoBaixaEstoque> {

  public static final String ID = "id";
  public static final String NOME = "nome";
  public static final String SITUACAO = "situacao";
  public static final String VERSAO = "versao";

  public MotivoBaixaEstoqueMapeador(String... campos) {
    super(campos);
    registrarCampos();
  }

  public MotivoBaixaEstoqueMapeador(Collection<String> campos) {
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
