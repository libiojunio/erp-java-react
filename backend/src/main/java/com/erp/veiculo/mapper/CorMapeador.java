package com.erp.veiculo.mapper;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.mapper.AbstractMapeador;
import com.erp.veiculo.domain.Cor;

import java.util.Collection;

public class CorMapeador extends AbstractMapeador<Cor> {

  public static final String ID = "id";
  public static final String NOME = "nome";
  public static final String SITUACAO = "situacao";
  public static final String VERSAO = "versao";
  public static final String CRIADO_EM = "criadoEm";
  public static final String CRIADO_POR = "criadoPor";
  public static final String ALTERADO_EM = "alteradoEm";
  public static final String ALTERADO_POR = "alteradoPor";

  public CorMapeador(String... campos) {
    super(campos);
    registrarCampos();
  }

  public CorMapeador(Collection<String> campos) {
    super(campos);
    registrarCampos();
  }

  private void registrarCampos() {
    add(ID, (contexto, cor) -> cor.getId());
    add(NOME, (contexto, cor) -> cor.getNome());
    add(SITUACAO, (contexto, cor) -> EnumPersistivelUtils.extrairCodigo(cor.getSituacao()));
    add(VERSAO, (contexto, cor) -> cor.getVersao());
    add(CRIADO_EM, (contexto, cor) -> cor.getCriadoEm());
    add(CRIADO_POR, (contexto, cor) -> cor.getCriadoPor());
    add(ALTERADO_EM, (contexto, cor) -> cor.getAlteradoEm());
    add(ALTERADO_POR, (contexto, cor) -> cor.getAlteradoPor());
  }
}
