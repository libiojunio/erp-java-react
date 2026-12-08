package com.erp.veiculo.mapper;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.mapper.AbstractMapeador;
import com.erp.veiculo.domain.Modelo;

import java.util.Collection;

public class ModeloMapeador extends AbstractMapeador<Modelo> {

  public static final String ID = "id";
  public static final String MARCA_ID = "marcaId";
  public static final String MARCA_NOME = "marcaNome";
  public static final String NOME = "nome";
  public static final String SITUACAO = "situacao";
  public static final String VERSAO = "versao";
  public static final String CRIADO_EM = "criadoEm";
  public static final String CRIADO_POR = "criadoPor";
  public static final String ALTERADO_EM = "alteradoEm";
  public static final String ALTERADO_POR = "alteradoPor";

  public ModeloMapeador(String... campos) {
    super(campos);
    registrarCampos();
  }

  public ModeloMapeador(Collection<String> campos) {
    super(campos);
    registrarCampos();
  }

  private void registrarCampos() {
    add(ID, (contexto, modelo) -> modelo.getId());
    add(MARCA_ID, (contexto, modelo) -> {
      if (modelo.getMarca() != null) {
        return modelo.getMarca().getId();
      }
      return null;
    });
    add(MARCA_NOME, (contexto, modelo) -> {
      if (modelo.getMarca() != null) {
        return modelo.getMarca().getNome();
      }
      return null;
    });
    add(NOME, (contexto, modelo) -> modelo.getNome());
    add(SITUACAO, (contexto, modelo) -> EnumPersistivelUtils.extrairCodigo(modelo.getSituacao()));
    add(VERSAO, (contexto, modelo) -> modelo.getVersao());
    add(CRIADO_EM, (contexto, modelo) -> modelo.getCriadoEm());
    add(CRIADO_POR, (contexto, modelo) -> modelo.getCriadoPor());
    add(ALTERADO_EM, (contexto, modelo) -> modelo.getAlteradoEm());
    add(ALTERADO_POR, (contexto, modelo) -> modelo.getAlteradoPor());
  }
}
