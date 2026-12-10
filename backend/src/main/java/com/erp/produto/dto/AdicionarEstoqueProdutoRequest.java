package com.erp.produto.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Dados para adição de estoque em um produto informando o preço pago")
public class AdicionarEstoqueProdutoRequest {

  @NotNull(message = "Quantidade é obrigatória.")
  @DecimalMin(value = "0.001", message = "Quantidade deve ser maior que zero.")
  private BigDecimal quantidade;

  @NotNull(message = "Preço pago unitário é obrigatório.")
  @DecimalMin(value = "0.0", message = "Preço pago unitário não pode ser negativo.")
  private BigDecimal precoCustoUnitario;

  @DecimalMin(value = "0.0", message = "Novo preço de venda não pode ser negativo.")
  private BigDecimal novoPrecoVenda;

  private Long fornecedorId;

  @Size(max = 500, message = "Observação deve ter no máximo 500 caracteres.")
  private String observacao;
}
