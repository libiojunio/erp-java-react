package com.erp.comum.domain.enums;

import jakarta.persistence.Converter;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum SituacaoRegistroEnum implements EnumPersistivel {

    ATIVO(1, "ATIVO", "Ativo"),
    INATIVO(2, "INATIVO", "Inativo");

    private final Integer id;
    private final String codigo;
    private final String descricao;

    public static SituacaoRegistroEnum fromValor(String valor) {
        return EnumPersistivelUtils.fromValor(SituacaoRegistroEnum.class, valor);
    }

    @Converter(autoApply = true)
    public static class JpaConverter extends AbstractEnumIntegerConverter<SituacaoRegistroEnum> {
        public JpaConverter() {
            super(SituacaoRegistroEnum.class);
        }
    }
}
