package com.erp.comum.domain.enums;

import jakarta.persistence.AttributeConverter;

public abstract class AbstractEnumIntegerConverter<E extends Enum<E> & EnumPersistivel>
        implements AttributeConverter<E, Integer> {

    private final Class<E> enumClass;

    protected AbstractEnumIntegerConverter(Class<E> enumClass) {
        this.enumClass = enumClass;
    }

    @Override
    public Integer convertToDatabaseColumn(E attribute) {
        if (attribute == null) {
            return null;
        }
        return attribute.getId();
    }

    @Override
    public E convertToEntityAttribute(Integer dbData) {
        if (dbData == null) {
            return null;
        }
        return EnumPersistivelUtils.fromId(enumClass, dbData);
    }
}
