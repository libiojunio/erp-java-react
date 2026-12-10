package com.erp.produto.dto;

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
public class MotivoBaixaEstoqueRequest {

  @NotBlank(message = "Nome do motivo é obrigatório.")
  @Size(max = 100, message = "Nome do motivo deve ter no máximo 100 caracteres.")
  private String nome;

  private Long versao;
}
