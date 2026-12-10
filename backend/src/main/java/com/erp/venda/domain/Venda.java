package com.erp.venda.domain;

import com.erp.cliente.domain.Cliente;
import com.erp.comum.audit.AuditableEntity;
import com.erp.veiculo.domain.Veiculo;
import com.erp.venda.domain.enums.StatusVendaEnum;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.BatchSize;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "venda")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Venda extends AuditableEntity {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "empresa_id", nullable = false)
  private Long empresaId;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "veiculo_id", nullable = false)
  private Veiculo veiculo;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "cliente_id", nullable = false)
  private Cliente cliente;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "forma_pagamento_id", nullable = false)
  private FormaPagamento formaPagamento;

  @Column(name = "data_venda", nullable = false)
  private LocalDateTime dataVenda;

  @Column(name = "quantidade_parcelas", nullable = false, columnDefinition = "NUMBER(3)")
  @Builder.Default
  private Integer quantidadeParcelas = 1;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  @Builder.Default
  private StatusVendaEnum status = StatusVendaEnum.ORCAMENTO;

  @Column(name = "valor_subtotal", nullable = false, precision = 15, scale = 2)
  @Builder.Default
  private BigDecimal valorSubtotal = BigDecimal.ZERO;

  @Column(name = "valor_desconto", nullable = false, precision = 15, scale = 2)
  @Builder.Default
  private BigDecimal valorDesconto = BigDecimal.ZERO;

  @Column(name = "valor_total", nullable = false, precision = 15, scale = 2)
  @Builder.Default
  private BigDecimal valorTotal = BigDecimal.ZERO;

  @Column(length = 2000)
  private String observacoes;

  @Version
  @Column(name = "versao", nullable = false)
  @Builder.Default
  private Long versao = 0L;

  @OneToMany(mappedBy = "venda", cascade = CascadeType.ALL, orphanRemoval = true)
  @BatchSize(size = 50)
  @OrderBy("id ASC")
  @Builder.Default
  private List<VendaItem> itens = new ArrayList<>();

  public void adicionarItem(VendaItem item) {
    if (itens == null) {
      itens = new ArrayList<>();
    }
    item.setVenda(this);
    itens.add(item);
  }

  public void limparItens() {
    if (itens != null) {
      itens.clear();
    }
  }
}
