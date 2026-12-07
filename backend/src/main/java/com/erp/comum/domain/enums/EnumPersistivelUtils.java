package com.erp.comum.domain.enums;

import com.erp.comum.exception.BusinessException;

import java.util.ArrayList;
import java.util.List;

public final class EnumPersistivelUtils {

    private EnumPersistivelUtils() {
    }

    public static <E extends Enum<E> & EnumPersistivel> E fromId(Class<E> enumClass, Integer id) {
        if (id == null) {
            return null;
        }
        for (E item : enumClass.getEnumConstants()) {
            if (item.getId().equals(id)) {
                return item;
            }
        }
        throw new BusinessException("Valor numérico inválido (" + id + ") para " + enumClass.getSimpleName());
    }

    public static <E extends Enum<E> & EnumPersistivel> E fromCodigo(Class<E> enumClass, String codigo) {
        if (codigo == null || codigo.trim().isEmpty()) {
            return null;
        }
        String codigoLimpo = codigo.trim();
        for (E item : enumClass.getEnumConstants()) {
            if (item.getCodigo().equalsIgnoreCase(codigoLimpo) || item.name().equalsIgnoreCase(codigoLimpo)) {
                return item;
            }
        }
        throw new BusinessException("Código inválido (" + codigo + ") para " + enumClass.getSimpleName());
    }

    public static <E extends Enum<E> & EnumPersistivel> E fromValor(Class<E> enumClass, String valor) {
        if (valor == null || valor.trim().isEmpty()) {
            return null;
        }
        String valorLimpo = valor.trim();
        try {
            Integer idNumerico = Integer.valueOf(valorLimpo);
            for (E item : enumClass.getEnumConstants()) {
                if (item.getId().equals(idNumerico)) {
                    return item;
                }
            }
        } catch (NumberFormatException ignored) {
            // Valor informado não é numérico; segue para busca por código
        }
        for (E item : enumClass.getEnumConstants()) {
            if (item.getCodigo().equalsIgnoreCase(valorLimpo) || item.name().equalsIgnoreCase(valorLimpo)) {
                return item;
            }
        }
        throw new BusinessException("Valor inválido (" + valor + ") para " + enumClass.getSimpleName());
    }

    public static <E extends Enum<E> & EnumPersistivel> List<E> fromValores(Class<E> enumClass, List<String> valores) {
        List<E> resultado = new ArrayList<>();
        if (valores == null) {
            return resultado;
        }
        for (String valor : valores) {
            E convertido = fromValor(enumClass, valor);
            if (convertido != null && !resultado.contains(convertido)) {
                resultado.add(convertido);
            }
        }
        return resultado;
    }

    public static <E extends Enum<E> & EnumPersistivel> String extrairCodigo(E valor) {
        if (valor == null) {
            return null;
        }
        return valor.getCodigo();
    }
}
