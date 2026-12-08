package com.erp.veiculo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ModeloRequest {

  @NotNull(message = "A marca do modelo é obrigatória")
  private Long marcaId;

  @NotBlank(message = "O nome do modelo é obrigatório")
  @Size(max = 120, message = "O nome do modelo deve ter no máximo 120 caracteres")
  private String nome;

  private Long versao;
}
