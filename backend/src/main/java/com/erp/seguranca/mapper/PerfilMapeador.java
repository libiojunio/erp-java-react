package com.erp.seguranca.mapper;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.mapper.AbstractMapeador;
import com.erp.seguranca.constants.PermissoesConstantes;
import com.erp.seguranca.domain.Perfil;

import java.util.Collection;

public class PerfilMapeador extends AbstractMapeador<Perfil> {

  public static final String ID = "id";
  public static final String NOME = "nome";
  public static final String DESCRICAO = "descricao";
  public static final String PERMISSOES = "permissoes";
  public static final String SITUACAO = "situacao";
  public static final String VERSAO = "versao";
  public static final String CRIADO_EM = "criadoEm";
  public static final String CRIADO_POR = "criadoPor";
  public static final String ALTERADO_EM = "alteradoEm";
  public static final String ALTERADO_POR = "alteradoPor";

  public PerfilMapeador(String... campos) {
    super(campos);
    registrarCampos();
  }

  public PerfilMapeador(Collection<String> campos) {
    super(campos);
    registrarCampos();
  }

  private void registrarCampos() {
    add(ID, (contexto, perfil) -> perfil.getId());
    add(NOME, (contexto, perfil) -> perfil.getNome());
    add(DESCRICAO, (contexto, perfil) -> perfil.getDescricao());
    add(PERMISSOES, (contexto, perfil) -> {
      if (PermissoesConstantes.ROLE_ADMIN.equalsIgnoreCase(perfil.getNome())) {
        return "Acesso total (Admin)";
      }
      int qtd = perfil.getPermissoes() != null ? perfil.getPermissoes().size() : 0;
      if (qtd == 0) {
        return "Nenhuma permissão";
      }
      if (qtd == 1) {
        return "1 permissão";
      }
      return qtd + " permissões";
    });
    add(SITUACAO, (contexto, perfil) -> EnumPersistivelUtils.extrairCodigo(perfil.getSituacao()));
    add(VERSAO, (contexto, perfil) -> perfil.getVersao());
    add(CRIADO_EM, (contexto, perfil) -> perfil.getCriadoEm());
    add(CRIADO_POR, (contexto, perfil) -> perfil.getCriadoPor());
    add(ALTERADO_EM, (contexto, perfil) -> perfil.getAlteradoEm());
    add(ALTERADO_POR, (contexto, perfil) -> perfil.getAlteradoPor());
  }
}
