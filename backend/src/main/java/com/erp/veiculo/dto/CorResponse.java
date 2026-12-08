package com.erp.veiculo.dto;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.veiculo.domain.Cor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CorResponse {

  private Long id;
  private String nome;
  private String situacao;
  private Long versao;
  private LocalDateTime criadoEm;
  private String criadoPor;
  private LocalDateTime alteradoEm;
  private String alteradoPor;

  public static CorResponse fromEntity(Cor cor) {
    if (cor == null) {
      return null;
    }
    return CorResponse.builder()
        .id(cor.getId())
        .nome(cor.getNome())
        .situacao(EnumPersistivelUtils.extrairCodigo(cor.getSituacao()))
        .versao(cor.getVersao())
        .criadoEm(cor.getCriadoEm())
        .criadoPor(cor.getCriadoPor())
        .alteradoEm(cor.getAlteradoEm())
        .alteradoPor(cor.getAlteradoPor())
        .build();
  }
}
