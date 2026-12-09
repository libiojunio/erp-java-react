package com.erp.venda.dto;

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
public class FormaPagamentoRequest {

  @NotBlank(message = "Nome da forma de pagamento é obrigatório.")
  @Size(max = 100, message = "Nome da forma de pagamento deve ter no máximo 100 caracteres.")
  private String nome;

  private Long versao;
}
