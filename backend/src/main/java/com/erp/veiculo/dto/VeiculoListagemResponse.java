package com.erp.veiculo.dto;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.veiculo.domain.Veiculo;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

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

        int qtdClientes = 0;
        String resumoClientes = "";
        if (veiculo.getClientes() != null) {
            qtdClientes = veiculo.getClientes().size();
            resumoClientes = veiculo.getClientes().stream()
                    .map(vc -> {
                        if (vc != null && vc.getCliente() != null) {
                            return vc.getCliente().getNomeRazaoSocial();
                        }
                        return null;
                    })
                    .filter(Objects::nonNull)
                    .collect(Collectors.joining(", "));
        }

        return VeiculoListagemResponse.builder()
                .id(veiculo.getId())
                .placa(veiculo.getPlaca())
                .placaAnterior(veiculo.getPlacaAnterior())
                .tipo(EnumPersistivelUtils.extrairCodigo(veiculo.getTipo()))
                .marcaNome(marcaNome)
                .modeloNome(modeloNome)
                .anoFabricacao(veiculo.getAnoFabricacao())
                .corNome(corNome)
                .quantidadeClientes(qtdClientes)
                .clientesResumo(resumoClientes)
                .situacao(EnumPersistivelUtils.extrairCodigo(veiculo.getSituacao()))
                .build();
    }
}
