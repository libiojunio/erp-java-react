package com.erp.cliente.domain;

import com.erp.cliente.domain.enums.TipoEnderecoEnum;
import com.erp.comum.audit.AuditableEntity;
import com.erp.comum.domain.enums.UfEnum;
import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "cliente_endereco")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClienteEndereco extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id", nullable = false)
    @JsonBackReference
    private Cliente cliente;

    @Convert(converter = TipoEnderecoEnum.JpaConverter.class)
    @Column(nullable = false, columnDefinition = "NUMBER(3)")
    @Builder.Default
    private TipoEnderecoEnum tipo = TipoEnderecoEnum.PRINCIPAL; // 1=PRINCIPAL, 2=ENTREGA, 3=COBRANCA, 4=OUTRO

    @Column(nullable = false, length = 8)
    private String cep;

    @Column(nullable = false, length = 255)
    private String logradouro;

    @Column(nullable = false, length = 50)
    private String numero;

    @Column(length = 100)
    private String complemento;

    @Column(nullable = false, length = 100)
    private String bairro;

    @Column(nullable = false, length = 100)
    private String cidade;

    @Convert(converter = UfEnum.JpaConverter.class)
    @Column(nullable = false, columnDefinition = "NUMBER(3)")
    private UfEnum uf;
}
