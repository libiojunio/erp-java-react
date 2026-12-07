package com.erp.cliente.domain.enums;

import com.erp.comum.domain.enums.AbstractEnumIntegerConverter;
import com.erp.comum.domain.enums.EnumPersistivel;
import com.erp.comum.domain.enums.EnumPersistivelUtils;
import jakarta.persistence.Converter;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum TipoContatoEnum implements EnumPersistivel {

    COMERCIAL(1, "COMERCIAL", "Comercial"),
    FINANCEIRO(2, "FINANCEIRO", "Financeiro"),
    SUPORTE(3, "SUPORTE", "Suporte"),
    OUTRO(4, "OUTRO", "Outro");

    private final Integer id;
    private final String codigo;
    private final String descricao;

    public static TipoContatoEnum fromValor(String valor) {
        return EnumPersistivelUtils.fromValor(TipoContatoEnum.class, valor);
    }

    @Converter(autoApply = true)
    public static class JpaConverter extends AbstractEnumIntegerConverter<TipoContatoEnum> {
        public JpaConverter() {
            super(TipoContatoEnum.class);
        }
    }
}
