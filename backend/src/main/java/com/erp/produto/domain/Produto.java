package com.erp.produto.domain;

import com.erp.comum.audit.AuditableEntity;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "produto")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Produto extends AuditableEntity {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "empresa_id", nullable = false)
  private Long empresaId;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "tipo_produto_id", nullable = false)
  private TipoProduto tipoProduto;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "marca_produto_id", nullable = false)
  private MarcaProduto marcaProduto;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "unidade_medida_id", nullable = false)
  private UnidadeMedida unidadeMedida;

  @Column(length = 50)
  private String codigo;

  @Column(nullable = false, length = 150)
  private String nome;

  @Column(length = 500)
  private String descricao;

  @Column(name = "estoque_atual", nullable = false, precision = 12, scale = 3)
  @Builder.Default
  private BigDecimal estoqueAtual = BigDecimal.ZERO;

  @Column(name = "estoque_minimo", nullable = false, precision = 12, scale = 3)
  @Builder.Default
  private BigDecimal estoqueMinimo = BigDecimal.ZERO;

  @Column(name = "ultimo_custo", nullable = false, precision = 15, scale = 2)
  @Builder.Default
  private BigDecimal ultimoCusto = BigDecimal.ZERO;

  @Column(name = "preco_venda", nullable = false, precision = 15, scale = 2)
  @Builder.Default
  private BigDecimal precoVenda = BigDecimal.ZERO;

  @Convert(converter = SituacaoRegistroEnum.JpaConverter.class)
  @Column(nullable = false, columnDefinition = "NUMBER(3)")
  @Builder.Default
  private SituacaoRegistroEnum situacao = SituacaoRegistroEnum.ATIVO;

  @Version
  @Column(name = "versao", nullable = false)
  @Builder.Default
  private Long versao = 0L;
}
