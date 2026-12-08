package com.erp.cliente.mapper;

import com.erp.cliente.domain.Cliente;
import com.erp.cliente.dto.ClienteContatoDto;
import com.erp.cliente.dto.ClienteEnderecoDto;
import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.mapper.AbstractMapeador;

import java.util.Collection;
import java.util.List;
import java.util.stream.Collectors;

public class ClienteMapeador extends AbstractMapeador<Cliente> {

  public static final String ID = "id";
  public static final String EMPRESA_ID = "empresaId";
  public static final String TIPO_PESSOA = "tipoPessoa";
  public static final String DOCUMENTO = "documento";
  public static final String NOME_RAZAO_SOCIAL = "nomeRazaoSocial";
  public static final String NOME_FANTASIA = "nomeFantasia";
  public static final String INSCRICAO_ESTADUAL = "inscricaoEstadual";
  public static final String DATA_NASCIMENTO = "dataNascimento";
  public static final String EMAIL = "email";
  public static final String TELEFONE = "telefone";
  public static final String SITUACAO = "situacao";
  public static final String ARQUIVO_ID = "arquivoId";
  public static final String VERSAO = "versao";
  public static final String ENDERECOS = "enderecos";
  public static final String CONTATOS = "contatos";
  public static final String CRIADO_EM = "criadoEm";
  public static final String CRIADO_POR = "criadoPor";
  public static final String ALTERADO_EM = "alteradoEm";
  public static final String ALTERADO_POR = "alteradoPor";

  public ClienteMapeador(String... campos) {
    super(campos);
    registrarCampos();
  }

  public ClienteMapeador(Collection<String> campos) {
    super(campos);
    registrarCampos();
  }

  private void registrarCampos() {
    add(ID, (contexto, cliente) -> cliente.getId());
    add(EMPRESA_ID, (contexto, cliente) -> cliente.getEmpresaId());
    add(TIPO_PESSOA, (contexto, cliente) -> EnumPersistivelUtils.extrairCodigo(cliente.getTipoPessoa()));
    add(DOCUMENTO, (contexto, cliente) -> cliente.getDocumento());
    add(NOME_RAZAO_SOCIAL, (contexto, cliente) -> cliente.getNomeRazaoSocial());
    add(NOME_FANTASIA, (contexto, cliente) -> cliente.getNomeFantasia());
    add(INSCRICAO_ESTADUAL, (contexto, cliente) -> cliente.getInscricaoEstadual());
    add(DATA_NASCIMENTO, (contexto, cliente) -> cliente.getDataNascimento());
    add(EMAIL, (contexto, cliente) -> cliente.getEmail());
    add(TELEFONE, (contexto, cliente) -> cliente.getTelefone());
    add(SITUACAO, (contexto, cliente) -> EnumPersistivelUtils.extrairCodigo(cliente.getSituacao()));
    add(ARQUIVO_ID, (contexto, cliente) -> cliente.getArquivoId());
    add(VERSAO, (contexto, cliente) -> cliente.getVersao());
    add(ENDERECOS, (contexto, cliente) -> {
      if (cliente.getEnderecos() == null) {
        return List.of();
      }
      return cliente.getEnderecos().stream()
          .map(ClienteEnderecoDto::fromEntity)
          .collect(Collectors.toList());
    });
    add(CONTATOS, (contexto, cliente) -> {
      if (cliente.getContatos() == null) {
        return List.of();
      }
      return cliente.getContatos().stream()
          .map(ClienteContatoDto::fromEntity)
          .collect(Collectors.toList());
    });
    add(CRIADO_EM, (contexto, cliente) -> cliente.getCriadoEm());
    add(CRIADO_POR, (contexto, cliente) -> cliente.getCriadoPor());
    add(ALTERADO_EM, (contexto, cliente) -> cliente.getAlteradoEm());
    add(ALTERADO_POR, (contexto, cliente) -> cliente.getAlteradoPor());
  }
}
