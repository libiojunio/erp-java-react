package com.erp.fornecedor.mapper;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.mapper.AbstractMapeador;
import com.erp.fornecedor.domain.Fornecedor;

import java.util.Collection;

public class FornecedorMapeador extends AbstractMapeador<Fornecedor> {

  public static final String ID = "id";
  public static final String EMPRESA_ID = "empresaId";
  public static final String TIPO_PESSOA = "tipoPessoa";
  public static final String DOCUMENTO = "documento";
  public static final String NOME_RAZAO_SOCIAL = "nomeRazaoSocial";
  public static final String NOME_FANTASIA = "nomeFantasia";
  public static final String EMAIL = "email";
  public static final String TELEFONE = "telefone";
  public static final String SITUACAO = "situacao";
  public static final String VERSAO = "versao";

  public FornecedorMapeador(String... campos) {
    super(campos);
    registrarCampos();
  }

  public FornecedorMapeador(Collection<String> campos) {
    super(campos);
    registrarCampos();
  }

  private void registrarCampos() {
    add(ID, (contexto, f) -> f.getId());
    add(EMPRESA_ID, (contexto, f) -> f.getEmpresaId());
    add(TIPO_PESSOA, (contexto, f) -> EnumPersistivelUtils.extrairCodigo(f.getTipoPessoa()));
    add(DOCUMENTO, (contexto, f) -> f.getDocumento());
    add(NOME_RAZAO_SOCIAL, (contexto, f) -> f.getNomeRazaoSocial());
    add(NOME_FANTASIA, (contexto, f) -> f.getNomeFantasia());
    add(EMAIL, (contexto, f) -> f.getEmail());
    add(TELEFONE, (contexto, f) -> f.getTelefone());
    add(SITUACAO, (contexto, f) -> EnumPersistivelUtils.extrairCodigo(f.getSituacao()));
    add(VERSAO, (contexto, f) -> f.getVersao());
  }
}
