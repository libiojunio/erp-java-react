package com.erp.veiculo.domain;

import com.erp.cliente.domain.Cliente;
import com.erp.comum.audit.AuditableEntity;
import com.erp.veiculo.domain.enums.SituacaoVeiculoEnum;
import com.erp.veiculo.domain.enums.TipoPlacaEnum;
import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.BatchSize;

import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "veiculo")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Veiculo extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "empresa_id", nullable = false)
    private Long empresaId;

    @Column(nullable = false, length = 7)
    private String placa;

    @Column(name = "placa_anterior", length = 7)
    private String placaAnterior;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private TipoPlacaEnum tipo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "marca_id")
    private Marca marca;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "modelo_id")
    private Modelo modelo;

    @Column(name = "ano_fabricacao", columnDefinition = "NUMBER(4)")
    private Integer anoFabricacao;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cor_id")
    private Cor cor;

    @Convert(converter = SituacaoVeiculoEnum.JpaConverter.class)
    @Column(nullable = false, columnDefinition = "NUMBER(3)")
    @Builder.Default
    private SituacaoVeiculoEnum situacao = SituacaoVeiculoEnum.ATIVO;

    @Version
    @Column(name = "versao", nullable = false)
    @Builder.Default
    private Long versao = 0L;

    @OneToMany(mappedBy = "veiculo", cascade = CascadeType.ALL, orphanRemoval = true)
    @BatchSize(size = 50)
    @Builder.Default
    private Set<VeiculoCliente> clientes = new LinkedHashSet<>();

    public void adicionarCliente(Cliente cliente) {
        if (clientes == null) {
            clientes = new LinkedHashSet<>();
        }
        VeiculoCliente vinculo = VeiculoCliente.builder()
                .veiculo(this)
                .cliente(cliente)
                .build();
        clientes.add(vinculo);
    }
}
