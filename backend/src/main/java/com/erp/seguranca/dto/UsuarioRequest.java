package com.erp.seguranca.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Dados para cadastro ou atualização de usuário")
public class UsuarioRequest {

  @NotBlank(message = "O nome do usuário é obrigatório")
  @Size(max = 150, message = "O nome deve ter no máximo 150 caracteres")
  private String nome;

  @NotBlank(message = "O e-mail é obrigatório")
  @Email(message = "Informe um endereço de e-mail válido")
  @Size(max = 150, message = "O e-mail deve ter no máximo 150 caracteres")
  private String email;

  @Size(min = 8, max = 100, message = "A senha deve ter entre 8 e 100 caracteres")
  @Schema(description = "Obrigatória no cadastro; ignorada na edição (use endpoint específico de alteração de senha)")
  private String senha;

  @NotEmpty(message = "Selecione ao menos um perfil para o usuário")
  private List<Long> perfisIds;

  @NotEmpty(message = "Selecione ao menos uma empresa para o usuário")
  private List<Long> empresasIds;

  @Schema(description = "ID da empresa padrão inicial do usuário")
  private Long empresaPadraoId;

  @Builder.Default
  @Schema(description = "Define se deve enviar o e-mail de confirmação ao cadastrar/alterar e-mail")
  private Boolean enviarEmailConfirmacao = true;

  @Schema(description = "Versão para controle de concorrência otimista")
  private Long versao;
}
