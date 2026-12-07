package com.erp.empresa.dto;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.empresa.domain.Empresa;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmpresaListagemResponse {

    private Long id;
    private String cnpj;
    private String razaoSocial;
    private String situacao;

    public static EmpresaListagemResponse fromEntity(Empresa empresa) {
        if (empresa == null) {
            return null;
        }
        return EmpresaListagemResponse.builder()
                .id(empresa.getId())
                .cnpj(empresa.getCnpj())
                .razaoSocial(empresa.getRazaoSocial())
                .situacao(EnumPersistivelUtils.extrairCodigo(empresa.getSituacao()))
                .build();
    }
}
