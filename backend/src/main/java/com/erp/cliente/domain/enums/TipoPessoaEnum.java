package com.erp.cliente.domain.enums;

import com.erp.comum.domain.enums.AbstractEnumIntegerConverter;
import com.erp.comum.domain.enums.EnumPersistivel;
import com.erp.comum.domain.enums.EnumPersistivelUtils;
import jakarta.persistence.Converter;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum TipoPessoaEnum implements EnumPersistivel {

    PF(1, "PF", "Pessoa Física"),
    PJ(2, "PJ", "Pessoa Jurídica");

    private final Integer id;
    private final String codigo;
    private final String descricao;

    public static TipoPessoaEnum fromValor(String valor) {
        return EnumPersistivelUtils.fromValor(TipoPessoaEnum.class, valor);
    }

    @Converter(autoApply = true)
    public static class JpaConverter extends AbstractEnumIntegerConverter<TipoPessoaEnum> {
        public JpaConverter() {
            super(TipoPessoaEnum.class);
        }
    }
}
