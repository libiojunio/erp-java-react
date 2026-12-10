package com.erp.produto.dto;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.produto.domain.MotivoBaixaEstoque;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MotivoBaixaEstoqueResponse {

  private Long id;
  private String nome;
  private String situacao;
  private Long versao;
  private LocalDateTime criadoEm;
  private String criadoPor;
  private LocalDateTime alteradoEm;
  private String alteradoPor;

  public static MotivoBaixaEstoqueResponse fromEntity(MotivoBaixaEstoque entidade) {
    if (entidade == null) {
      return null;
    }
    return MotivoBaixaEstoqueResponse.builder()
        .id(entidade.getId())
        .nome(entidade.getNome())
        .situacao(EnumPersistivelUtils.extrairCodigo(entidade.getSituacao()))
        .versao(entidade.getVersao())
        .criadoEm(entidade.getCriadoEm())
        .criadoPor(entidade.getCriadoPor())
        .alteradoEm(entidade.getAlteradoEm())
        .alteradoPor(entidade.getAlteradoPor())
        .build();
  }
}
