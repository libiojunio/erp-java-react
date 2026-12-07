package com.erp.seguranca.domain.enums;

import com.erp.comum.domain.enums.AbstractEnumIntegerConverter;
import com.erp.comum.domain.enums.EnumPersistivel;
import com.erp.comum.domain.enums.EnumPersistivelUtils;
import jakarta.persistence.Converter;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum SituacaoUsuarioEnum implements EnumPersistivel {

    ATIVO(1, "ATIVO", "Ativo"),
    INATIVO(2, "INATIVO", "Inativo"),
    BLOQUEADO(3, "BLOQUEADO", "Bloqueado");

    private final Integer id;
    private final String codigo;
    private final String descricao;

    public static SituacaoUsuarioEnum fromValor(String valor) {
        return EnumPersistivelUtils.fromValor(SituacaoUsuarioEnum.class, valor);
    }

    @Converter(autoApply = true)
    public static class JpaConverter extends AbstractEnumIntegerConverter<SituacaoUsuarioEnum> {
        public JpaConverter() {
            super(SituacaoUsuarioEnum.class);
        }
    }
}
