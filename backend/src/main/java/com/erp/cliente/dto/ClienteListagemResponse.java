package com.erp.cliente.dto;

import com.erp.cliente.domain.Cliente;
import com.erp.comum.domain.enums.EnumPersistivelUtils;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClienteListagemResponse {

    private Long id;
    private String tipoPessoa;
    private String documento;
    private String nomeRazaoSocial;
    private String situacao;

    public static ClienteListagemResponse fromEntity(Cliente cliente) {
        if (cliente == null) {
            return null;
        }
        return ClienteListagemResponse.builder()
                .id(cliente.getId())
                .tipoPessoa(EnumPersistivelUtils.extrairCodigo(cliente.getTipoPessoa()))
                .documento(cliente.getDocumento())
                .nomeRazaoSocial(cliente.getNomeRazaoSocial())
                .situacao(EnumPersistivelUtils.extrairCodigo(cliente.getSituacao()))
                .build();
    }
}
