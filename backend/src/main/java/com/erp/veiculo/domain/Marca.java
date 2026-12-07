package com.erp.veiculo.domain;

import com.erp.comum.audit.AuditableEntity;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "marca")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Marca extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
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
