package com.erp.venda.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VendaItemRequest {

  @NotNull(message = "Produto é obrigatório.")
  private Long produtoId;

  @NotNull(message = "Quantidade é obrigatória.")
  @DecimalMin(value = "0.001", message = "Quantidade deve ser maior que zero.")
  private BigDecimal quantidade;

  @NotNull(message = "Valor unitário é obrigatório.")
  @DecimalMin(value = "0.0", message = "Valor unitário não pode ser negativo.")
  private BigDecimal valorUnitario;
}
