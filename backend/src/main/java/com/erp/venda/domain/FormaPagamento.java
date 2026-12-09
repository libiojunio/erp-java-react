package com.erp.venda.domain;

import com.erp.comum.audit.AuditableEntity;
import com.erp.comum.domain.converter.BooleanNumericConverter;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "forma_pagamento")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FormaPagamento extends AuditableEntity {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, unique = true, length = 100)
  private String nome;

  @Convert(converter = BooleanNumericConverter.class)
  @Column(name = "permite_parcelamento", nullable = false, columnDefinition = "NUMBER(1)")
  @Builder.Default
  private Boolean permiteParcelamento = false;

  @Column(name = "maximo_parcelas", nullable = false, columnDefinition = "NUMBER(3)")
  @Builder.Default
  private Integer maximoParcelas = 1;

  @Convert(converter = SituacaoRegistroEnum.JpaConverter.class)
  @Column(nullable = false, columnDefinition = "NUMBER(3)")
  @Builder.Default
  private SituacaoRegistroEnum situacao = SituacaoRegistroEnum.ATIVO;

  @Version
  @Column(name = "versao", nullable = false)
  @Builder.Default
  private Long versao = 0L;
}
