package com.erp.seguranca.domain;

import com.erp.comum.audit.AuditableEntity;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "perfil")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Perfil extends AuditableEntity {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, unique = true, length = 50)
  private String nome;

  @Column(length = 255)
  private String descricao;

  @Convert(converter = SituacaoRegistroEnum.JpaConverter.class)
  @Column(nullable = false, columnDefinition = "NUMBER(3)")
  @Builder.Default
  private SituacaoRegistroEnum situacao = SituacaoRegistroEnum.ATIVO;

  @Version
  @Builder.Default
  @Column(nullable = false)
  private Long versao = 0L;
}
