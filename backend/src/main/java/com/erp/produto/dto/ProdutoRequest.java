package com.erp.produto.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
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
public class ProdutoRequest {

  @NotNull(message = "Tipo de produto é obrigatório.")
  private Long tipoProdutoId;

  @NotNull(message = "Marca do produto é obrigatória.")
  private Long marcaProdutoId;

  @NotNull(message = "Unidade de medida é obrigatória.")
  private Long unidadeMedidaId;

  @Size(max = 50, message = "Código SKU deve ter no máximo 50 caracteres.")
  private String codigo;

  @NotBlank(message = "Nome do produto é obrigatório.")
  @Size(max = 150, message = "Nome do produto deve ter no máximo 150 caracteres.")
  private String nome;

  @Size(max = 500, message = "Descrição deve ter no máximo 500 caracteres.")
  private String descricao;

  @DecimalMin(value = "0.0", message = "Estoque mínimo não pode ser negativo.")
  private BigDecimal estoqueMinimo;

  @NotNull(message = "Preço de venda é obrigatório.")
  @DecimalMin(value = "0.0", message = "Preço de venda não pode ser negativo.")
  private BigDecimal precoVenda;

  @DecimalMin(value = "0.0", message = "Preço de custo não pode ser negativo.")
  private BigDecimal ultimoCusto;

  @DecimalMin(value = "0.0", message = "Quantidade inicial não pode ser negativa.")
  private BigDecimal quantidadeInicial;

  @DecimalMin(value = "0.0", message = "Preço pago inicial não pode ser negativo.")
  private BigDecimal precoCustoInicial;

  @Size(max = 500, message = "Observação deve ter no máximo 500 caracteres.")
  private String observacaoInicial;

  private Long fornecedorId;

  private Long versao;
}
