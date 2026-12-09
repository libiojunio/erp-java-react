package com.erp.seguranca.dto;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.seguranca.domain.Perfil;
import com.erp.seguranca.domain.Usuario;
import com.erp.seguranca.domain.UsuarioEmpresa;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UsuarioResponse {

  private Long id;
  private String nome;
  private String email;
  private String situacao;
  private Boolean emailConfirmado;
  private LocalDateTime confirmadoEm;
  private Boolean alteracaoSenhaPendente;
  private String emailPendente;
  private Boolean alteracaoEmailPendente;
  private Integer tentativasLoginFalhas;
  private LocalDateTime bloqueadoEm;
  private List<Long> perfisIds;
  private List<PerfilResumoDto> perfis;
  private List<Long> empresasIds;
  private Long empresaPadraoId;
  private List<EmpresaResumoDto> empresas;
  private Long versao;
  private LocalDateTime criadoEm;
  private String criadoPor;
  private LocalDateTime alteradoEm;
  private String alteradoPor;

  @Data
  @Builder
  @NoArgsConstructor
  @AllArgsConstructor
  public static class PerfilResumoDto {
    private Long id;
    private String nome;
    private String descricao;
  }

  public static UsuarioResponse fromEntity(Usuario usuario) {
    if (usuario == null) {
      return null;
    }

    List<Perfil> perfisOrdenados = usuario.getPerfis() == null
        ? Collections.emptyList()
        : usuario.getPerfis().stream()
            .sorted(Comparator.comparing(Perfil::getNome))
            .collect(Collectors.toList());

    List<Long> perfisIds = perfisOrdenados.stream()
        .map(Perfil::getId)
        .collect(Collectors.toList());

    List<PerfilResumoDto> perfisDto = perfisOrdenados.stream()
        .map(p -> PerfilResumoDto.builder()
            .id(p.getId())
            .nome(p.getNome())
            .descricao(p.getDescricao())
            .build())
        .collect(Collectors.toList());

    List<UsuarioEmpresa> vinculos = usuario.getUsuarioEmpresas() == null
        ? Collections.emptyList()
        : usuario.getUsuarioEmpresas().stream()
            .filter(v -> v.getEmpresa() != null)
            .sorted(Comparator.comparing(v -> v.getEmpresa().getId()))
            .collect(Collectors.toList());

    List<Long> empresasIds = vinculos.stream()
        .map(v -> v.getEmpresa().getId())
        .collect(Collectors.toList());

    Long empresaPadraoId = vinculos.stream()
        .filter(v -> Integer.valueOf(1).equals(v.getPadrao()))
        .map(v -> v.getEmpresa().getId())
        .findFirst()
        .orElse(empresasIds.isEmpty() ? null : empresasIds.get(0));

    List<EmpresaResumoDto> empresasDto = vinculos.stream()
        .map(v -> EmpresaResumoDto.fromEntity(v.getEmpresa()))
        .collect(Collectors.toList());

    return UsuarioResponse.builder()
        .id(usuario.getId())
        .nome(usuario.getNome())
        .email(usuario.getEmail())
        .situacao(EnumPersistivelUtils.extrairCodigo(usuario.getSituacao()))
        .emailConfirmado(Boolean.TRUE.equals(usuario.getEmailConfirmado()))
        .confirmadoEm(usuario.getConfirmadoEm())
        .alteracaoSenhaPendente(
            usuario.getTokenAlteracaoSenha() != null && usuario.getSenhaPendente() != null)
        .emailPendente(usuario.getEmailPendente())
        .alteracaoEmailPendente(
            usuario.getTokenAlteracaoEmail() != null && usuario.getEmailPendente() != null)
        .tentativasLoginFalhas(usuario.getTentativasLoginFalhas() != null ? usuario.getTentativasLoginFalhas() : 0)
        .bloqueadoEm(usuario.getBloqueadoEm())
        .perfisIds(perfisIds)
        .perfis(perfisDto)
        .empresasIds(empresasIds)
        .empresaPadraoId(empresaPadraoId)
        .empresas(empresasDto)
        .versao(usuario.getVersao())
        .criadoEm(usuario.getCriadoEm())
        .criadoPor(usuario.getCriadoPor())
        .alteradoEm(usuario.getAlteradoEm())
        .alteradoPor(usuario.getAlteradoPor())
        .build();
  }
}
