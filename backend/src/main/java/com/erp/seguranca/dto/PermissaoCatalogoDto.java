package com.erp.seguranca.dto;

import com.erp.seguranca.domain.enums.PermissaoSistemaEnum;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PermissaoCatalogoDto {

  private String codigo;
  private String modulo;
  private String tela;
  private String tipo;
  private String descricao;
  private String permissaoLeituraRelacionada;

  public static PermissaoCatalogoDto fromEnum(PermissaoSistemaEnum item) {
    return PermissaoCatalogoDto.builder()
        .codigo(item.name())
        .modulo(item.getModulo())
        .tela(item.getTela())
        .tipo(item.getTipo().name())
        .descricao(item.getDescricao())
        .permissaoLeituraRelacionada(
            item.getPermissaoLeituraImplicita() != null ? item.getPermissaoLeituraImplicita().name() : null
        )
        .build();
  }
}
