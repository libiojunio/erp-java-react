package com.erp.comum.dto;

import com.erp.comum.domain.enums.EnumPersistivel;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Representação genérica de uma opção para componentes de seleção/dropdown")
public class OpcaoSelectDto {

  @Schema(description = "Identificador numérico persistido no banco de dados", example = "1")
  private Integer id;

  @Schema(description = "Código identificador do enum", example = "ATIVO")
  private String codigo;

  @Schema(description = "Valor correspondente à chave ou constante do enum", example = "ATIVO")
  private String valor;

  @Schema(description = "Descrição amigável para exibição visual ao usuário", example = "Ativo")
  private String descricao;

  public OpcaoSelectDto(String valor, String descricao) {
    this.codigo = valor;
    this.valor = valor;
    this.descricao = descricao;
  }

  public static OpcaoSelectDto de(Long id, String descricao) {
    if (id == null) {
      return null;
    }
    return OpcaoSelectDto.builder()
        .id(id.intValue())
        .codigo(String.valueOf(id))
        .valor(String.valueOf(id))
        .descricao(descricao)
        .build();
  }

  public static OpcaoSelectDto de(EnumPersistivel enumItem) {
    if (enumItem == null) {
      return null;
    }
    return de(enumItem, enumItem.getDescricao());
  }

  public static OpcaoSelectDto de(EnumPersistivel enumItem, String descricaoCustomizada) {
    if (enumItem == null) {
      return null;
    }
    return OpcaoSelectDto.builder()
        .id(enumItem.getId())
        .codigo(enumItem.getCodigo())
        .valor(enumItem.getCodigo())
        .descricao(descricaoCustomizada)
        .build();
  }
}
