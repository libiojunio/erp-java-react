package com.erp.venda.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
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
  private LocalDateTime dataVenda;

  @NotNull(message = "Forma de pagamento é obrigatória.")
  private Long formaPagamentoId;

  @Min(value = 1, message = "Quantidade de parcelas deve ser no mínimo 1.")
  @Max(value = 24, message = "Quantidade de parcelas deve ser no máximo 24.")
  private Integer quantidadeParcelas;

  @DecimalMin(value = "0.0", message = "Valor de desconto não pode ser negativo.")
  private BigDecimal valorDesconto;

  @Size(max = 2000, message = "Observações deve ter no máximo 2000 caracteres.")
  private String observacoes;

  private Boolean finalizar;

  private Long versao;

  @NotEmpty(message = "Adicione pelo menos um produto à venda.")
  @Valid
  private List<VendaItemRequest> itens;
}
