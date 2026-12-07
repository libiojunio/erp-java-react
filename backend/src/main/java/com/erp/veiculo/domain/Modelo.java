package com.erp.veiculo.domain;

import com.erp.comum.audit.AuditableEntity;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "modelo")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Modelo extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "marca_id", nullable = false)
    private Marca marca;

    @Column(nullable = false, length = 120)
    private String nome;

    @Convert(converter = SituacaoRegistroEnum.JpaConverter.class)
    @Column(nullable = false, columnDefinition = "NUMBER(3)")
    @Builder.Default
    private SituacaoRegistroEnum situacao = SituacaoRegistroEnum.ATIVO;

    @Version
    @Column(name = "versao", nullable = false)
    @Builder.Default
    private Long versao = 0L;
}
