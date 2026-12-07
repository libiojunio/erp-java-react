package com.erp.empresa.domain;

import com.erp.comum.audit.AuditableEntity;
import com.erp.comum.domain.enums.UfEnum;
import com.erp.empresa.domain.enums.SituacaoEmpresaEnum;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "empresa")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Empresa extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "razao_social", nullable = false)
    private String razaoSocial;

    @Column(name = "nome_fantasia")
    private String nomeFantasia;

    @Column(name = "cnpj", nullable = false, unique = true, length = 14)
    private String cnpj;

    @Column(name = "inscricao_estadual", length = 30)
    private String inscricaoEstadual;

    @Column(length = 8)
    private String cep;

    @Column(length = 255)
    private String logradouro;

    @Column(length = 50)
    private String numero;

    @Column(length = 100)
    private String complemento;

    @Column(length = 100)
    private String bairro;

    @Column(length = 100)
    private String cidade;

    @Convert(converter = UfEnum.JpaConverter.class)
    @Column(columnDefinition = "NUMBER(3)")
    private UfEnum uf;

    @Convert(converter = SituacaoEmpresaEnum.JpaConverter.class)
    @Column(nullable = false, columnDefinition = "NUMBER(3)")
    @Builder.Default
    private SituacaoEmpresaEnum situacao = SituacaoEmpresaEnum.ATIVO;

    @Column(name = "arquivo_id")
    private Long arquivoId;

    @Version
    @Column(name = "versao", nullable = false)
    @Builder.Default
    private Long versao = 0L;
}
