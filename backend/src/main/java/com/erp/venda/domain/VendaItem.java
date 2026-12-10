package com.erp.venda.domain;

import com.erp.comum.audit.AuditableEntity;
import com.erp.produto.domain.Produto;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "venda_item")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VendaItem extends AuditableEntity {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "venda_id", nullable = false)
  private Venda venda;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "produto_id", nullable = false)
  private Produto produto;

  @Column(nullable = false, precision = 12, scale = 3)
  private BigDecimal quantidade;

  @Column(name = "valor_unitario", nullable = false, precision = 15, scale = 2)
  private BigDecimal valorUnitario;

  @Column(name = "custo_unitario", nullable = false, precision = 15, scale = 2)
  @Builder.Default
  private BigDecimal custoUnitario = BigDecimal.ZERO;

  @Column(name = "valor_subtotal", nullable = false, precision = 15, scale = 2)
  private BigDecimal valorSubtotal;
}
