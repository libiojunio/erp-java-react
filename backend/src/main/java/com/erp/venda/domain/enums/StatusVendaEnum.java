package com.erp.venda.domain.enums;

import com.erp.comum.domain.enums.EnumPersistivel;
import com.erp.comum.domain.enums.EnumPersistivelUtils;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum StatusVendaEnum implements EnumPersistivel {

  ORCAMENTO(1, "ORCAMENTO", "Orçamento"),
  FINALIZADA(2, "FINALIZADA", "Finalizada"),
  CANCELADA(3, "CANCELADA", "Cancelada");

  private final Integer id;
  private final String codigo;
  private final String descricao;

  public static StatusVendaEnum fromValor(String valor) {
    return EnumPersistivelUtils.fromValor(StatusVendaEnum.class, valor);
  }
}
