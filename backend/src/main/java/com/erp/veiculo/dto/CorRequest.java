package com.erp.veiculo.dto;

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
public class CorRequest {

  @NotBlank(message = "O nome da cor é obrigatório")
  @Size(max = 60, message = "O nome da cor deve ter no máximo 60 caracteres")
  private String nome;

  private Long versao;
}
