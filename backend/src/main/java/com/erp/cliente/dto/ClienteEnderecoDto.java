package com.erp.cliente.dto;

import com.erp.cliente.domain.ClienteEndereco;
import com.erp.cliente.domain.enums.TipoEnderecoEnum;
import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.domain.enums.UfEnum;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClienteEnderecoDto {

    private Long id;

    @NotBlank(message = "O tipo do endereço é obrigatório (ex: PRINCIPAL, COBRANCA, ENTREGA)")
    private String tipo;

    @NotBlank(message = "O CEP é obrigatório")
    private String cep;

    @NotBlank(message = "O logradouro é obrigatório")
    private String logradouro;

    private String numero;

    private String complemento;

    @NotBlank(message = "O bairro é obrigatório")
    private String bairro;

    @NotBlank(message = "A cidade é obrigatória")
    private String cidade;

    @NotBlank(message = "A UF é obrigatória")
    private String uf;

    public static ClienteEnderecoDto fromEntity(ClienteEndereco endereco) {
        if (endereco == null) {
            return null;
        }
        return ClienteEnderecoDto.builder()
                .id(endereco.getId())
                .tipo(EnumPersistivelUtils.extrairCodigo(endereco.getTipo()))
                .cep(endereco.getCep())
                .logradouro(endereco.getLogradouro())
                .numero(endereco.getNumero())
                .complemento(endereco.getComplemento())
                .bairro(endereco.getBairro())
                .cidade(endereco.getCidade())
                .uf(EnumPersistivelUtils.extrairCodigo(endereco.getUf()))
                .build();
    }

    public ClienteEndereco toEntity() {
        TipoEnderecoEnum tipoEnum = TipoEnderecoEnum.PRINCIPAL;
        if (this.tipo != null && !this.tipo.trim().isEmpty()) {
            tipoEnum = TipoEnderecoEnum.fromValor(this.tipo);
        }

        String cepLimpo = "";
        if (this.cep != null) {
            cepLimpo = this.cep.replaceAll("\\D", "");
        }

        UfEnum ufEnum = UfEnum.fromValor(this.uf);

        String numeroNormalizado = null;
        if (this.numero != null && !this.numero.trim().isEmpty()) {
            numeroNormalizado = this.numero.trim();
        }

        return ClienteEndereco.builder()
                .id(this.id)
                .tipo(tipoEnum)
                .cep(cepLimpo)
                .logradouro(this.logradouro)
                .numero(numeroNormalizado)
                .complemento(this.complemento)
                .bairro(this.bairro)
                .cidade(this.cidade)
                .uf(ufEnum)
                .build();
    }
}
