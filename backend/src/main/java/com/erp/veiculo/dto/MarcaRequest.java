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
public class MarcaRequest {

  @NotBlank(message = "O nome da marca é obrigatório")
  @Size(max = 100, message = "O nome da marca deve ter no máximo 100 caracteres")
  private String nome;

  private Long versao;
}
