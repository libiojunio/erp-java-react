package com.erp.seguranca.domain;

import com.erp.comum.audit.AuditableEntity;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import jakarta.persistence.*;
import lombok.*;

import java.util.LinkedHashSet;
import java.util.Set;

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

  @ElementCollection(fetch = FetchType.EAGER)
  @CollectionTable(name = "perfil_permissao", joinColumns = @JoinColumn(name = "perfil_id"))
  @Column(name = "permissao", nullable = false, length = 80)
  @Builder.Default
  private Set<String> permissoes = new LinkedHashSet<>();

  @Version
  @Builder.Default
  @Column(nullable = false)
  private Long versao = 0L;
}
