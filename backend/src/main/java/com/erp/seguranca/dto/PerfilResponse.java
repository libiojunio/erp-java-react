package com.erp.seguranca.dto;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.seguranca.constants.PermissoesConstantes;
import com.erp.seguranca.domain.Perfil;
import com.erp.seguranca.domain.Usuario;
import com.erp.seguranca.domain.enums.PermissaoSistemaEnum;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PerfilResponse {

  private Long id;
  private String nome;
  private String descricao;
  private String situacao;
  private List<String> permissoes;
  private List<Long> usuariosIds;
  private List<UsuarioPerfilResumoDto> usuarios;
  private Long versao;
  private LocalDateTime criadoEm;
  private String criadoPor;
  private LocalDateTime alteradoEm;
  private String alteradoPor;

  @Data
  @Builder
  @NoArgsConstructor
  @AllArgsConstructor
  public static class UsuarioPerfilResumoDto {
    private Long id;
    private String nome;
    private String email;
    private String situacao;
  }

  public static PerfilResponse fromEntity(Perfil perfil) {
    return fromEntity(perfil, Collections.emptyList());
  }

  public static PerfilResponse fromEntity(Perfil perfil, List<Usuario> usuariosVinculados) {
    if (perfil == null) {
      return null;
    }

    List<String> permissoesOrdenadas;
    if (PermissoesConstantes.ROLE_ADMIN.equalsIgnoreCase(perfil.getNome())) {
      permissoesOrdenadas = new ArrayList<>(PermissaoSistemaEnum.todosCodigos());
    } else if (perfil.getPermissoes() != null) {
      permissoesOrdenadas = PermissaoSistemaEnum.expandirComLeiturasImplicitas(perfil.getPermissoes())
          .stream()
          .sorted()
          .collect(Collectors.toList());
    } else {
      permissoesOrdenadas = Collections.emptyList();
    }

    List<Usuario> listaUsuarios = usuariosVinculados != null ? usuariosVinculados : Collections.emptyList();
    List<Long> usuariosIds = listaUsuarios.stream()
        .map(Usuario::getId)
        .collect(Collectors.toList());

    List<UsuarioPerfilResumoDto> usuariosDto = listaUsuarios.stream()
        .map(u -> UsuarioPerfilResumoDto.builder()
            .id(u.getId())
            .nome(u.getNome())
            .email(u.getEmail())
            .situacao(EnumPersistivelUtils.extrairCodigo(u.getSituacao()))
            .build())
        .collect(Collectors.toList());

    return PerfilResponse.builder()
        .id(perfil.getId())
        .nome(perfil.getNome())
        .descricao(perfil.getDescricao())
        .situacao(EnumPersistivelUtils.extrairCodigo(perfil.getSituacao()))
        .permissoes(permissoesOrdenadas)
        .usuariosIds(usuariosIds)
        .usuarios(usuariosDto)
        .versao(perfil.getVersao())
        .criadoEm(perfil.getCriadoEm())
        .criadoPor(perfil.getCriadoPor())
        .alteradoEm(perfil.getAlteradoEm())
        .alteradoPor(perfil.getAlteradoPor())
        .build();
  }
}
