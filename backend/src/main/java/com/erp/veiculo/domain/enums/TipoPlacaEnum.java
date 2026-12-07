package com.erp.veiculo.domain.enums;

import com.erp.comum.domain.enums.EnumPersistivel;
import com.erp.comum.domain.enums.EnumPersistivelUtils;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum TipoPlacaEnum implements EnumPersistivel {

    ANTIGO(1, "ANTIGO", "Antigo (ABC1234)"),
    MERCOSUL(2, "MERCOSUL", "Mercosul (ABC1D23)");

    private final Integer id;
    private final String codigo;
    private final String descricao;

    public static TipoPlacaEnum fromValor(String valor) {
        return EnumPersistivelUtils.fromValor(TipoPlacaEnum.class, valor);
    }
}
