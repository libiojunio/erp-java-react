package com.erp.dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardItemEstoqueResponse {

  private Long id;
  private String codigo;
  private String nome;
  private String unidadeMedidaNome;
  private BigDecimal saldoInicialDia;
  private BigDecimal estoqueAtual;
  private BigDecimal variacaoHoje;
  private Integer quantidadeMovimentacoes;
  private String ultimaMovimentacaoTipo;
  private String ultimaMovimentacaoTipoDescricao;
  private LocalDateTime ultimaMovimentacaoEm;
}
