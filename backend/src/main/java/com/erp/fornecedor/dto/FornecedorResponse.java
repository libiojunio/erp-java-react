package com.erp.fornecedor.dto;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.fornecedor.domain.Fornecedor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FornecedorResponse {

  private Long id;
  private Long empresaId;
  private String tipoPessoa;
  private String documento;
  private String nomeRazaoSocial;
  private String nomeFantasia;
  private String email;
  private String telefone;
  private String observacoes;
  private String situacao;
  private Long versao;
  private LocalDateTime criadoEm;
  private String criadoPor;
  private LocalDateTime alteradoEm;
  private String alteradoPor;

  public static FornecedorResponse fromEntity(Fornecedor entidade) {
    if (entidade == null) {
      return null;
    }
    return FornecedorResponse.builder()
        .id(entidade.getId())
        .empresaId(entidade.getEmpresaId())
        .tipoPessoa(EnumPersistivelUtils.extrairCodigo(entidade.getTipoPessoa()))
        .documento(entidade.getDocumento())
        .nomeRazaoSocial(entidade.getNomeRazaoSocial())
        .nomeFantasia(entidade.getNomeFantasia())
        .email(entidade.getEmail())
        .telefone(entidade.getTelefone())
        .observacoes(entidade.getObservacoes())
        .situacao(EnumPersistivelUtils.extrairCodigo(entidade.getSituacao()))
        .versao(entidade.getVersao())
        .criadoEm(entidade.getCriadoEm())
        .criadoPor(entidade.getCriadoPor())
        .alteradoEm(entidade.getAlteradoEm())
        .alteradoPor(entidade.getAlteradoPor())
        .build();
  }
}
