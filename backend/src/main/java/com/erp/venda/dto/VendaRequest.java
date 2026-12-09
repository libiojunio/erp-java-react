package com.erp.venda.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VendaRequest {

  @NotNull(message = "Veículo (placa) é obrigatório.")
  private Long veiculoId;

  @NotNull(message = "Cliente vinculado é obrigatório.")
  private Long clienteId;

  @NotNull(message = "Data da venda é obrigatória.")
  private LocalDate dataVenda;

  @NotNull(message = "Forma de pagamento é obrigatória.")
  private Long formaPagamentoId;

  @DecimalMin(value = "0.0", message = "Valor de desconto não pode ser negativo.")
  private BigDecimal valorDesconto;

  @Size(max = 2000, message = "Observações deve ter no máximo 2000 caracteres.")
  private String observacoes;

  private Boolean finalizar;

  private Long versao;

  @NotEmpty(message = "Adicione pelo menos uma peça à venda.")
  @Valid
  private List<VendaItemRequest> itens;
}
