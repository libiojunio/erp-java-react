package com.erp.comum.domain.converter;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

/**
 * Converte valores booleanos Java para colunas numéricas NUMBER(1) (1 = true, 0 = false).
 */
@Converter
public class BooleanNumericConverter implements AttributeConverter<Boolean, Integer> {

  @Override
  public Integer convertToDatabaseColumn(Boolean attribute) {
    if (Boolean.TRUE.equals(attribute)) {
      return 1;
    }
    return 0;
  }

  @Override
  public Boolean convertToEntityAttribute(Integer dbData) {
    return Integer.valueOf(1).equals(dbData);
  }
}
