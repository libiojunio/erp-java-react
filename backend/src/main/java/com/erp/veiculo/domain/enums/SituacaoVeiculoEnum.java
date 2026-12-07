package com.erp.veiculo.domain.enums;

import com.erp.comum.domain.enums.AbstractEnumIntegerConverter;
import com.erp.comum.domain.enums.EnumPersistivel;
import com.erp.comum.domain.enums.EnumPersistivelUtils;
import jakarta.persistence.Converter;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum SituacaoVeiculoEnum implements EnumPersistivel {

    ATIVO(1, "ATIVO", "Ativo"),
    INATIVO(2, "INATIVO", "Inativo");

    private final Integer id;
    private final String codigo;
    private final String descricao;

    public static SituacaoVeiculoEnum fromValor(String valor) {
        return EnumPersistivelUtils.fromValor(SituacaoVeiculoEnum.class, valor);
    }

    @Converter(autoApply = true)
    public static class JpaConverter extends AbstractEnumIntegerConverter<SituacaoVeiculoEnum> {
        public JpaConverter() {
            super(SituacaoVeiculoEnum.class);
        }
    }
}
