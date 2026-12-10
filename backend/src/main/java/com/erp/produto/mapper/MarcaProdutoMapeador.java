package com.erp.produto.mapper;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.mapper.AbstractMapeador;
import com.erp.produto.domain.MarcaProduto;

import java.util.Collection;

public class MarcaProdutoMapeador extends AbstractMapeador<MarcaProduto> {

  public static final String ID = "id";
  public static final String NOME = "nome";
  public static final String SITUACAO = "situacao";
  public static final String VERSAO = "versao";
  public static final String CRIADO_EM = "criadoEm";
  public static final String CRIADO_POR = "criadoPor";
  public static final String ALTERADO_EM = "alteradoEm";
  public static final String ALTERADO_POR = "alteradoPor";

  public MarcaProdutoMapeador(String... campos) {
    super(campos);
    registrarCampos();
  }

  public MarcaProdutoMapeador(Collection<String> campos) {
    super(campos);
    registrarCampos();
  }

  private void registrarCampos() {
    add(ID, (contexto, marca) -> marca.getId());
    add(NOME, (contexto, marca) -> marca.getNome());
    add(SITUACAO, (contexto, marca) -> EnumPersistivelUtils.extrairCodigo(marca.getSituacao()));
    add(VERSAO, (contexto, marca) -> marca.getVersao());
    add(CRIADO_EM, (contexto, marca) -> marca.getCriadoEm());
    add(CRIADO_POR, (contexto, marca) -> marca.getCriadoPor());
    add(ALTERADO_EM, (contexto, marca) -> marca.getAlteradoEm());
    add(ALTERADO_POR, (contexto, marca) -> marca.getAlteradoPor());
  }
}
