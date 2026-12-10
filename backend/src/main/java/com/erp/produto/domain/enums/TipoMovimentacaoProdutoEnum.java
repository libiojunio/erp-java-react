package com.erp.produto.domain.enums;

import com.erp.comum.domain.enums.EnumPersistivel;
import com.erp.comum.domain.enums.EnumPersistivelUtils;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum TipoMovimentacaoProdutoEnum implements EnumPersistivel {

  ENTRADA(1, "ENTRADA", "Entrada de Estoque"),
  SAIDA_VENDA(2, "SAIDA_VENDA", "Saída por Venda"),
  ESTORNO_VENDA(3, "ESTORNO_VENDA", "Estorno de Venda"),
  BAIXA_MANUAL(4, "BAIXA_MANUAL", "Baixa Manual de Estoque");

  private final Integer id;
  private final String codigo;
  private final String descricao;

  public static TipoMovimentacaoProdutoEnum fromValor(String valor) {
    return EnumPersistivelUtils.fromValor(TipoMovimentacaoProdutoEnum.class, valor);
  }
}
