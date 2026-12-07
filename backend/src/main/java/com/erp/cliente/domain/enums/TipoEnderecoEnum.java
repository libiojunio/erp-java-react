package com.erp.cliente.domain.enums;

import com.erp.comum.domain.enums.AbstractEnumIntegerConverter;
import com.erp.comum.domain.enums.EnumPersistivel;
import com.erp.comum.domain.enums.EnumPersistivelUtils;
import jakarta.persistence.Converter;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum TipoEnderecoEnum implements EnumPersistivel {

    PRINCIPAL(1, "PRINCIPAL", "Principal"),
    ENTREGA(2, "ENTREGA", "Entrega"),
    COBRANCA(3, "COBRANCA", "Cobrança"),
    OUTRO(4, "OUTRO", "Outro");

    private final Integer id;
    private final String codigo;
    private final String descricao;

    public static TipoEnderecoEnum fromValor(String valor) {
        return EnumPersistivelUtils.fromValor(TipoEnderecoEnum.class, valor);
    }

    @Converter(autoApply = true)
    public static class JpaConverter extends AbstractEnumIntegerConverter<TipoEnderecoEnum> {
        public JpaConverter() {
            super(TipoEnderecoEnum.class);
        }
    }
}
