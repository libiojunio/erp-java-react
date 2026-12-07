package com.erp.veiculo.dto;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.veiculo.domain.Veiculo;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VeiculoResponse {

    private Long id;
    private Long empresaId;
    private String placa;
    private String placaAnterior;
    private String tipo;
    private Long marcaId;
    private String marcaNome;
    private Long modeloId;
    private String modeloNome;
    private Integer anoFabricacao;
    private Long corId;
    private String corNome;
    private String situacao;
    private Long versao;

    @Builder.Default
    private List<VeiculoClienteResponse> clientes = new ArrayList<>();

    private LocalDateTime criadoEm;
    private String criadoPor;
    private LocalDateTime alteradoEm;
    private String alteradoPor;

    public static VeiculoResponse fromEntity(Veiculo veiculo) {
        if (veiculo == null) {
            return null;
        }

        List<VeiculoClienteResponse> listaClientes = new ArrayList<>();
        if (veiculo.getClientes() != null) {
            listaClientes = veiculo.getClientes().stream()
                    .map(VeiculoClienteResponse::fromEntity)
                    .filter(Objects::nonNull)
                    .collect(Collectors.toList());
        }

        Long marcaId = null;
        String marcaNome = null;
        if (veiculo.getMarca() != null) {
            marcaId = veiculo.getMarca().getId();
            marcaNome = veiculo.getMarca().getNome();
        }

        Long modeloId = null;
        String modeloNome = null;
        if (veiculo.getModelo() != null) {
            modeloId = veiculo.getModelo().getId();
            modeloNome = veiculo.getModelo().getNome();
        }

        Long corId = null;
        String corNome = null;
        if (veiculo.getCor() != null) {
            corId = veiculo.getCor().getId();
            corNome = veiculo.getCor().getNome();
        }

        return VeiculoResponse.builder()
                .id(veiculo.getId())
                .empresaId(veiculo.getEmpresaId())
                .placa(veiculo.getPlaca())
                .placaAnterior(veiculo.getPlacaAnterior())
                .tipo(EnumPersistivelUtils.extrairCodigo(veiculo.getTipo()))
                .marcaId(marcaId)
                .marcaNome(marcaNome)
                .modeloId(modeloId)
                .modeloNome(modeloNome)
                .anoFabricacao(veiculo.getAnoFabricacao())
                .corId(corId)
                .corNome(corNome)
                .situacao(EnumPersistivelUtils.extrairCodigo(veiculo.getSituacao()))
                .versao(veiculo.getVersao())
                .clientes(listaClientes)
                .criadoEm(veiculo.getCriadoEm())
                .criadoPor(veiculo.getCriadoPor())
                .alteradoEm(veiculo.getAlteradoEm())
                .alteradoPor(veiculo.getAlteradoPor())
                .build();
    }
}
