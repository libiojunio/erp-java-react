package com.erp.produto.dto;

import io.swagger.v3.oas.annotations.media.Schema;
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
@Schema(description = "Dados de entrada para criação ou atualização de tipo de produto")
public class TipoProdutoRequest {

  @NotBlank(message = "Nome do tipo de produto é obrigatório.")
  @Size(max = 100, message = "Nome do tipo de produto deve ter no máximo 100 caracteres.")
  private String nome;

  private Long versao;
}
