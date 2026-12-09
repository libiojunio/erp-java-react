package com.erp.seguranca.dto;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.seguranca.domain.Perfil;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PerfilResponse {

  private Long id;
  private String nome;
  private String descricao;
  private String situacao;
  private Long versao;
  private LocalDateTime criadoEm;
  private String criadoPor;
  private LocalDateTime alteradoEm;
  private String alteradoPor;

  public static PerfilResponse fromEntity(Perfil perfil) {
    if (perfil == null) {
      return null;
    }

    return PerfilResponse.builder()
        .id(perfil.getId())
        .nome(perfil.getNome())
        .descricao(perfil.getDescricao())
        .situacao(EnumPersistivelUtils.extrairCodigo(perfil.getSituacao()))
        .versao(perfil.getVersao())
        .criadoEm(perfil.getCriadoEm())
        .criadoPor(perfil.getCriadoPor())
        .alteradoEm(perfil.getAlteradoEm())
        .alteradoPor(perfil.getAlteradoPor())
        .build();
  }
}
