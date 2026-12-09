package com.erp.fornecedor.domain;

import com.erp.cliente.domain.enums.TipoPessoaEnum;
import com.erp.comum.audit.AuditableEntity;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "fornecedor")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Fornecedor extends AuditableEntity {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "empresa_id", nullable = false)
  private Long empresaId;

  @Convert(converter = TipoPessoaEnum.JpaConverter.class)
  @Column(name = "tipo_pessoa", nullable = false, columnDefinition = "NUMBER(3)")
  @Builder.Default
  private TipoPessoaEnum tipoPessoa = TipoPessoaEnum.PJ;

  @Column(length = 14)
  private String documento;

  @Column(name = "nome_razao_social", nullable = false, length = 255)
  private String nomeRazaoSocial;

  @Column(name = "nome_fantasia", length = 255)
  private String nomeFantasia;

  @Column(length = 150)
  private String email;

  @Column(length = 20)
  private String telefone;

  @Column(length = 1000)
  private String observacoes;

  @Convert(converter = SituacaoRegistroEnum.JpaConverter.class)
  @Column(nullable = false, columnDefinition = "NUMBER(3)")
  @Builder.Default
  private SituacaoRegistroEnum situacao = SituacaoRegistroEnum.ATIVO;

  @Version
  @Column(name = "versao", nullable = false)
  @Builder.Default
  private Long versao = 0L;
}
