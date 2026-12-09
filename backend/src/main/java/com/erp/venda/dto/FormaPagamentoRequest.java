package com.erp.venda.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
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

  private Boolean permiteParcelamento;

  @Min(value = 1, message = "Máximo de parcelas deve ser no mínimo 1.")
  @Max(value = 24, message = "Máximo de parcelas deve ser no máximo 24.")
  private Integer maximoParcelas;

  private Long versao;
}
