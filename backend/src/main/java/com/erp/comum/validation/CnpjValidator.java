package com.erp.comum.validation;

public final class CnpjValidator {

    private CnpjValidator() {
    }

    /**
     * Normaliza um CNPJ removendo pontuação e mantendo apenas letras maiúsculas e números.
     */
    public static String normalizar(String cnpj) {
        if (cnpj == null) {
            return "";
        }
        return cnpj.trim().toUpperCase().replaceAll("[^A-Z0-9]", "");
    }

    /**
     * Valida um número de CNPJ (numérico tradicional ou alfanumérico conforme padrão RFB).
     * Estrutura: 12 caracteres alfanuméricos [A-Z0-9] + 2 dígitos verificadores numéricos [0-9].
     * Cálculo Módulo 11 utilizando o valor ASCII - 48 para cada caractere.
     */
    public static boolean isValido(String cnpj) {
        if (cnpj == null) {
            return false;
        }

        String limpo = normalizar(cnpj);

        if (limpo.length() != 14) {
            return false;
        }

        // Os 12 primeiros caracteres devem ser alfanuméricos [A-Z0-9] e os 2 dígitos verificadores numéricos [0-9]
        if (!limpo.matches("^[A-Z0-9]{12}[0-9]{2}$")) {
            return false;
        }

        // Rejeita sequências de caracteres todos iguais (ex: 00000000000000, 11111111111111)
        if (limpo.matches("^([A-Z0-9])\\1{13}$")) {
            return false;
        }

        try {
            String base = limpo.substring(0, 12);
            int digito1 = calcularDigito(base, new int[]{5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2});
            int digito2 = calcularDigito(base + digito1, new int[]{6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2});

            return limpo.equals(base + digito1 + digito2);
        } catch (Exception e) {
            return false;
        }
    }

    public static boolean isValid(String cnpj) {
        return isValido(cnpj);
    }

    private static int calcularDigito(String str, int[] peso) {
        int soma = 0;
        for (int i = str.length() - 1; i >= 0; i--) {
            // Regra RFB para CNPJ alfanumérico: valor do caractere = código ASCII - 48
            int valorCaractere = str.charAt(i) - 48;
            soma += valorCaractere * peso[peso.length - str.length() + i];
        }
        int resto = soma % 11;
        if (resto < 2) {
            return 0;
        }
        return 11 - resto;
    }
}
