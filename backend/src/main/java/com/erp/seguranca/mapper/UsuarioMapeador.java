package com.erp.seguranca.mapper;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.mapper.AbstractMapeador;
import com.erp.seguranca.domain.Perfil;
import com.erp.seguranca.domain.Usuario;

import java.util.Collection;
import java.util.stream.Collectors;

public class UsuarioMapeador extends AbstractMapeador<Usuario> {

  public static final String ID = "id";
  public static final String NOME = "nome";
  public static final String EMAIL = "email";
  public static final String PERFIS = "perfis";
  public static final String EMAIL_CONFIRMADO = "emailConfirmado";
  public static final String SITUACAO = "situacao";
  public static final String VERSAO = "versao";
  public static final String CRIADO_EM = "criadoEm";
  public static final String CRIADO_POR = "criadoPor";
  public static final String ALTERADO_EM = "alteradoEm";
  public static final String ALTERADO_POR = "alteradoPor";

  public UsuarioMapeador(String... campos) {
    super(campos);
    registrarCampos();
  }

  public UsuarioMapeador(Collection<String> campos) {
    super(campos);
    registrarCampos();
  }

  private void registrarCampos() {
    add(ID, (contexto, usuario) -> usuario.getId());
    add(NOME, (contexto, usuario) -> usuario.getNome());
    add(EMAIL, (contexto, usuario) -> usuario.getEmail());
    add(PERFIS, (contexto, usuario) -> {
      if (usuario.getPerfis() == null || usuario.getPerfis().isEmpty()) {
        return "";
      }
      return usuario.getPerfis().stream()
          .map(PerfilMapeadorHelper::formatarRotuloPerfil)
          .sorted()
          .collect(Collectors.joining(", "));
    });
    add(EMAIL_CONFIRMADO, (contexto, usuario) -> Boolean.TRUE.equals(usuario.getEmailConfirmado()));
    add(SITUACAO, (contexto, usuario) -> EnumPersistivelUtils.extrairCodigo(usuario.getSituacao()));
    add(VERSAO, (contexto, usuario) -> usuario.getVersao());
    add(CRIADO_EM, (contexto, usuario) -> usuario.getCriadoEm());
    add(CRIADO_POR, (contexto, usuario) -> usuario.getCriadoPor());
    add(ALTERADO_EM, (contexto, usuario) -> usuario.getAlteradoEm());
    add(ALTERADO_POR, (contexto, usuario) -> usuario.getAlteradoPor());
  }

  private static final class PerfilMapeadorHelper {
    private static String formatarRotuloPerfil(Perfil perfil) {
      if (perfil == null) {
        return "";
      }
      if (perfil.getDescricao() != null && !perfil.getDescricao().isBlank()) {
        return perfil.getDescricao();
      }
      return perfil.getNome();
    }
  }
}
