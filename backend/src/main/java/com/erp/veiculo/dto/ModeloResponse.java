package com.erp.veiculo.dto;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.veiculo.domain.Modelo;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ModeloResponse {

  private Long id;
  private Long marcaId;
  private String marcaNome;
  private String nome;
  private String situacao;
  private Long versao;
  private LocalDateTime criadoEm;
  private String criadoPor;
  private LocalDateTime alteradoEm;
  private String alteradoPor;

  public static ModeloResponse fromEntity(Modelo modelo) {
    if (modelo == null) {
      return null;
    }

    Long marcaId = null;
    String marcaNome = null;
    if (modelo.getMarca() != null) {
      marcaId = modelo.getMarca().getId();
      marcaNome = modelo.getMarca().getNome();
    }

    return ModeloResponse.builder()
        .id(modelo.getId())
        .marcaId(marcaId)
        .marcaNome(marcaNome)
        .nome(modelo.getNome())
        .situacao(EnumPersistivelUtils.extrairCodigo(modelo.getSituacao()))
        .versao(modelo.getVersao())
        .criadoEm(modelo.getCriadoEm())
        .criadoPor(modelo.getCriadoPor())
        .alteradoEm(modelo.getAlteradoEm())
        .alteradoPor(modelo.getAlteradoPor())
        .build();
  }
}
