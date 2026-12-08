package com.erp.empresa.mapper;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.mapper.AbstractMapeador;
import com.erp.empresa.domain.Empresa;

import java.util.Collection;

public class EmpresaMapeador extends AbstractMapeador<Empresa> {

  public static final String ID = "id";
  public static final String RAZAO_SOCIAL = "razaoSocial";
  public static final String NOME_FANTASIA = "nomeFantasia";
  public static final String CNPJ = "cnpj";
  public static final String INSCRICAO_ESTADUAL = "inscricaoEstadual";
  public static final String CEP = "cep";
  public static final String LOGRADOURO = "logradouro";
  public static final String NUMERO = "numero";
  public static final String COMPLEMENTO = "complemento";
  public static final String BAIRRO = "bairro";
  public static final String CIDADE = "cidade";
  public static final String UF = "uf";
  public static final String UF_DESCRICAO = "ufDescricao";
  public static final String SITUACAO = "situacao";
  public static final String ARQUIVO_ID = "arquivoId";
  public static final String VERSAO = "versao";
  public static final String CRIADO_EM = "criadoEm";
  public static final String CRIADO_POR = "criadoPor";
  public static final String ALTERADO_EM = "alteradoEm";
  public static final String ALTERADO_POR = "alteradoPor";

  public EmpresaMapeador(String... campos) {
    super(campos);
    registrarCampos();
  }

  public EmpresaMapeador(Collection<String> campos) {
    super(campos);
    registrarCampos();
  }

  private void registrarCampos() {
    add(ID, (contexto, empresa) -> empresa.getId());
    add(RAZAO_SOCIAL, (contexto, empresa) -> empresa.getRazaoSocial());
    add(NOME_FANTASIA, (contexto, empresa) -> empresa.getNomeFantasia());
    add(CNPJ, (contexto, empresa) -> empresa.getCnpj());
    add(INSCRICAO_ESTADUAL, (contexto, empresa) -> empresa.getInscricaoEstadual());
    add(CEP, (contexto, empresa) -> empresa.getCep());
    add(LOGRADOURO, (contexto, empresa) -> empresa.getLogradouro());
    add(NUMERO, (contexto, empresa) -> empresa.getNumero());
    add(COMPLEMENTO, (contexto, empresa) -> empresa.getComplemento());
    add(BAIRRO, (contexto, empresa) -> empresa.getBairro());
    add(CIDADE, (contexto, empresa) -> empresa.getCidade());
    add(UF, (contexto, empresa) -> EnumPersistivelUtils.extrairCodigo(empresa.getUf()));
    add(UF_DESCRICAO, (contexto, empresa) -> {
      if (empresa.getUf() != null) {
        return empresa.getUf().getCodigo() + " - " + empresa.getUf().getDescricao();
      }
      return null;
    });
    add(SITUACAO, (contexto, empresa) -> EnumPersistivelUtils.extrairCodigo(empresa.getSituacao()));
    add(ARQUIVO_ID, (contexto, empresa) -> empresa.getArquivoId());
    add(VERSAO, (contexto, empresa) -> empresa.getVersao());
    add(CRIADO_EM, (contexto, empresa) -> empresa.getCriadoEm());
    add(CRIADO_POR, (contexto, empresa) -> empresa.getCriadoPor());
    add(ALTERADO_EM, (contexto, empresa) -> empresa.getAlteradoEm());
    add(ALTERADO_POR, (contexto, empresa) -> empresa.getAlteradoPor());
  }
}
