package com.erp.veiculo.dto;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.veiculo.domain.Veiculo;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VeiculoListagemResponse {

    private Long id;
    private String placa;
    private String placaAnterior;
    private String tipo;
    private String marcaNome;
    private String modeloNome;
    private Integer anoFabricacao;
    private String corNome;
    private Integer quantidadeClientes;
    private String clientesResumo;

    @Builder.Default
    private List<VeiculoClienteResponse> clientes = new ArrayList<>();

    private String situacao;

    public static VeiculoListagemResponse fromEntity(Veiculo veiculo) {
        if (veiculo == null) {
            return null;
        }

        String marcaNome = null;
        if (veiculo.getMarca() != null) {
            marcaNome = veiculo.getMarca().getNome();
        }

        String modeloNome = null;
        if (veiculo.getModelo() != null) {
            modeloNome = veiculo.getModelo().getNome();
        }

        String corNome = null;
        if (veiculo.getCor() != null) {
            corNome = veiculo.getCor().getNome();
        }

        List<VeiculoClienteResponse> listaClientes = new ArrayList<>();
        if (veiculo.getClientes() != null) {
            listaClientes = veiculo.getClientes().stream()
                    .map(VeiculoClienteResponse::fromEntity)
                    .filter(Objects::nonNull)
                    .sorted(Comparator.comparing(
                            VeiculoClienteResponse::getNomeRazaoSocial,
                            Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)))
                    .collect(Collectors.toList());
        }

        String resumoClientes = listaClientes.stream()
                .map(VeiculoClienteResponse::getNomeRazaoSocial)
                .filter(Objects::nonNull)
                .collect(Collectors.joining(", "));

        return VeiculoListagemResponse.builder()
                .id(veiculo.getId())
                .placa(veiculo.getPlaca())
                .placaAnterior(veiculo.getPlacaAnterior())
                .tipo(EnumPersistivelUtils.extrairCodigo(veiculo.getTipo()))
                .marcaNome(marcaNome)
                .modeloNome(modeloNome)
                .anoFabricacao(veiculo.getAnoFabricacao())
                .corNome(corNome)
                .quantidadeClientes(listaClientes.size())
                .clientesResumo(resumoClientes)
                .clientes(listaClientes)
                .situacao(EnumPersistivelUtils.extrairCodigo(veiculo.getSituacao()))
                .build();
    }
}
