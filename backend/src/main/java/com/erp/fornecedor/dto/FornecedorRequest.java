package com.erp.fornecedor.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FornecedorRequest {

  @NotBlank(message = "Tipo de pessoa é obrigatório.")
  private String tipoPessoa;

  @Size(max = 18, message = "Documento deve ter no máximo 18 caracteres.")
  private String documento;

  @NotBlank(message = "Nome / Razão Social é obrigatório.")
  @Size(max = 255, message = "Nome / Razão Social deve ter no máximo 255 caracteres.")
  private String nomeRazaoSocial;

  @Size(max = 255, message = "Nome Fantasia deve ter no máximo 255 caracteres.")
  private String nomeFantasia;

  @Size(max = 150, message = "E-mail deve ter no máximo 150 caracteres.")
  private String email;

  @Size(max = 20, message = "Telefone deve ter no máximo 20 caracteres.")
  private String telefone;

  @Size(max = 1000, message = "Observações deve ter no máximo 1000 caracteres.")
  private String observacoes;

  private Long versao;
}
