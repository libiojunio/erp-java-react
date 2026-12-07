package com.erp.comum.domain.enums;

import jakarta.persistence.Converter;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum UfEnum implements EnumPersistivel {

    AC(1, "AC", "Acre"),
    AL(2, "AL", "Alagoas"),
    AP(3, "AP", "Amapá"),
    AM(4, "AM", "Amazonas"),
    BA(5, "BA", "Bahia"),
    CE(6, "CE", "Ceará"),
    DF(7, "DF", "Distrito Federal"),
    ES(8, "ES", "Espírito Santo"),
    GO(9, "GO", "Goiás"),
    MA(10, "MA", "Maranhão"),
    MT(11, "MT", "Mato Grosso"),
    MS(12, "MS", "Mato Grosso do Sul"),
    MG(13, "MG", "Minas Gerais"),
    PA(14, "PA", "Pará"),
    PB(15, "PB", "Paraíba"),
    PR(16, "PR", "Paraná"),
    PE(17, "PE", "Pernambuco"),
    PI(18, "PI", "Piauí"),
    RJ(19, "RJ", "Rio de Janeiro"),
    RN(20, "RN", "Rio Grande do Norte"),
    RS(21, "RS", "Rio Grande do Sul"),
    RO(22, "RO", "Rondônia"),
    RR(23, "RR", "Roraima"),
    SC(24, "SC", "Santa Catarina"),
    SP(25, "SP", "São Paulo"),
    SE(26, "SE", "Sergipe"),
    TO(27, "TO", "Tocantins");

    private final Integer id;
    private final String codigo;
    private final String descricao;

    public static UfEnum fromValor(String valor) {
        return EnumPersistivelUtils.fromValor(UfEnum.class, valor);
    }

    @Converter(autoApply = true)
    public static class JpaConverter extends AbstractEnumIntegerConverter<UfEnum> {
        public JpaConverter() {
            super(UfEnum.class);
        }
    }
}
