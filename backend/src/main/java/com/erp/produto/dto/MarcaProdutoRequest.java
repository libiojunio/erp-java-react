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
@Schema(description = "Dados de entrada para criação ou atualização de marca de produto")
public class MarcaProdutoRequest {

  @NotBlank(message = "Nome da marca do produto é obrigatório.")
  @Size(max = 100, message = "Nome da marca do produto deve ter no máximo 100 caracteres.")
  private String nome;

  private Long versao;
}
