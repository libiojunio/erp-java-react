package com.erp.peca.mapper;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.mapper.AbstractMapeador;
import com.erp.peca.domain.TipoPeca;

import java.util.Collection;

public class TipoPecaMapeador extends AbstractMapeador<TipoPeca> {

  public static final String ID = "id";
  public static final String NOME = "nome";
  public static final String SITUACAO = "situacao";
  public static final String VERSAO = "versao";
  public static final String CRIADO_EM = "criadoEm";
  public static final String CRIADO_POR = "criadoPor";
  public static final String ALTERADO_EM = "alteradoEm";
  public static final String ALTERADO_POR = "alteradoPor";

  public TipoPecaMapeador(String... campos) {
    super(campos);
    registrarCampos();
  }

  public TipoPecaMapeador(Collection<String> campos) {
    super(campos);
    registrarCampos();
  }

  private void registrarCampos() {
    add(ID, (contexto, tipo) -> tipo.getId());
    add(NOME, (contexto, tipo) -> tipo.getNome());
    add(SITUACAO, (contexto, tipo) -> EnumPersistivelUtils.extrairCodigo(tipo.getSituacao()));
    add(VERSAO, (contexto, tipo) -> tipo.getVersao());
    add(CRIADO_EM, (contexto, tipo) -> tipo.getCriadoEm());
    add(CRIADO_POR, (contexto, tipo) -> tipo.getCriadoPor());
    add(ALTERADO_EM, (contexto, tipo) -> tipo.getAlteradoEm());
    add(ALTERADO_POR, (contexto, tipo) -> tipo.getAlteradoPor());
  }
}
