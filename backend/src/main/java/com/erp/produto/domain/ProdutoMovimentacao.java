package com.erp.produto.domain;

import com.erp.comum.audit.AuditableEntity;
import com.erp.fornecedor.domain.Fornecedor;
import com.erp.produto.domain.enums.TipoMovimentacaoProdutoEnum;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "produto_movimentacao")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProdutoMovimentacao extends AuditableEntity {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "produto_id", nullable = false)
  private Produto produto;

  @Column(name = "empresa_id", nullable = false)
  private Long empresaId;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private TipoMovimentacaoProdutoEnum tipo;

  @Column(nullable = false, precision = 12, scale = 3)
  private BigDecimal quantidade;

  @Column(name = "saldo_anterior", nullable = false, precision = 12, scale = 3)
  private BigDecimal saldoAnterior;

  @Column(name = "saldo_posterior", nullable = false, precision = 12, scale = 3)
  private BigDecimal saldoPosterior;

  @Column(name = "preco_custo_unitario", nullable = false, precision = 15, scale = 2)
  @Builder.Default
  private BigDecimal precoCustoUnitario = BigDecimal.ZERO;

  @Column(name = "valor_total", nullable = false, precision = 15, scale = 2)
  @Builder.Default
  private BigDecimal valorTotal = BigDecimal.ZERO;

  @Column(name = "venda_id")
  private Long vendaId;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "fornecedor_id")
  private Fornecedor fornecedor;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "motivo_baixa_id")
  private MotivoBaixaEstoque motivoBaixa;

  @Column(length = 500)
  private String observacao;

  @Column(name = "data_movimentacao", nullable = false)
  @Builder.Default
  private LocalDateTime dataMovimentacao = LocalDateTime.now();
}
