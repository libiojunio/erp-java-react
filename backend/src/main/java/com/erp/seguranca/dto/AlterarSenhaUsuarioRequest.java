package com.erp.seguranca.dto;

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
@Schema(description = "Dados para alteração administrativa de senha do usuário")
public class AlterarSenhaUsuarioRequest {

  @NotBlank(message = "A nova senha é obrigatória")
  @Size(min = 8, max = 100, message = "A nova senha deve ter entre 8 e 100 caracteres")
  private String novaSenha;

  @Size(max = 100, message = "A confirmação de senha deve ter no máximo 100 caracteres")
  private String confirmarNovaSenha;
}
