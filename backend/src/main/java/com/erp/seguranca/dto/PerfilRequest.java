package com.erp.seguranca.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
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
@Schema(description = "Dados para cadastro ou atualização de perfil de acesso")
public class PerfilRequest {

  @NotBlank(message = "O código do perfil é obrigatório")
  @Size(max = 50, message = "O código do perfil deve ter no máximo 50 caracteres")
  @Schema(description = "Código identificador do perfil (ex: ROLE_GERENTE)", example = "ROLE_GERENTE")
  private String nome;

  @NotBlank(message = "A descrição do perfil é obrigatória")
  @Size(max = 255, message = "A descrição do perfil deve ter no máximo 255 caracteres")
  @Schema(description = "Descrição amigável do perfil", example = "Gerente Administrativo")
  private String descricao;

  @Schema(description = "Lista de códigos de permissões vinculadas ao perfil (ex: CLIENTES_LEITURA, CLIENTES_ESCRITA)")
  private List<String> permissoes;

  @Schema(description = "Lista de IDs de usuários vinculados ao perfil")
  private List<Long> usuariosIds;

  @Schema(description = "Versão para controle de concorrência otimista")
  private Long versao;
}
