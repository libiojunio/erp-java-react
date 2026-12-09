package com.erp.seguranca.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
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
@Schema(description = "Dados para solicitação de alteração de e-mail do usuário")
public class AlterarEmailUsuarioRequest {

  @NotBlank(message = "O novo e-mail é obrigatório")
  @Email(message = "Informe um endereço de e-mail válido")
  @Size(max = 150, message = "O e-mail deve ter no máximo 150 caracteres")
  private String novoEmail;
}
