package com.erp.veiculo.dto;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.veiculo.domain.Marca;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MarcaResponse {

  private Long id;
  private String nome;
  private String situacao;
  private Long versao;
  private LocalDateTime criadoEm;
  private String criadoPor;
  private LocalDateTime alteradoEm;
  private String alteradoPor;

  public static MarcaResponse fromEntity(Marca marca) {
    if (marca == null) {
      return null;
    }
    return MarcaResponse.builder()
        .id(marca.getId())
        .nome(marca.getNome())
        .situacao(EnumPersistivelUtils.extrairCodigo(marca.getSituacao()))
        .versao(marca.getVersao())
        .criadoEm(marca.getCriadoEm())
        .criadoPor(marca.getCriadoPor())
        .alteradoEm(marca.getAlteradoEm())
        .alteradoPor(marca.getAlteradoPor())
        .build();
  }
}
