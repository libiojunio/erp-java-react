package com.erp.veiculo.dto;

import com.erp.cliente.domain.Cliente;
import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.veiculo.domain.VeiculoCliente;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VeiculoClienteResponse {

    private Long id;
    private String tipoPessoa;
    private String documento;
    private String nomeRazaoSocial;
    private String nomeFantasia;
    private String situacao;

    public static VeiculoClienteResponse fromEntity(VeiculoCliente vinculo) {
        if (vinculo == null || vinculo.getCliente() == null) {
            return null;
        }
        Cliente cliente = vinculo.getCliente();
        return VeiculoClienteResponse.builder()
                .id(cliente.getId())
                .tipoPessoa(EnumPersistivelUtils.extrairCodigo(cliente.getTipoPessoa()))
                .documento(cliente.getDocumento())
                .nomeRazaoSocial(cliente.getNomeRazaoSocial())
                .nomeFantasia(cliente.getNomeFantasia())
                .situacao(EnumPersistivelUtils.extrairCodigo(cliente.getSituacao()))
                .build();
    }
}
