package com.erp.seguranca.validation;

import com.erp.comum.exception.BusinessException;

import java.util.regex.Pattern;

/**
 * Validador de complexidade mínima de senha:
 * mínimo 8 caracteres, ao menos 1 letra maiúscula, 1 número e 1 caractere especial.
 */
public final class SenhaForteValidator {

  public static final int TAMANHO_MINIMO = 8;

  private static final Pattern TEM_MAIUSCULA = Pattern.compile("[A-Z]");
  private static final Pattern TEM_NUMERO = Pattern.compile("[0-9]");
  private static final Pattern TEM_ESPECIAL = Pattern.compile("[^A-Za-z0-9\\s]");

  private static final String MENSAGEM_PADRAO =
      "A senha deve ter no mínimo 8 caracteres, com pelo menos 1 letra maiúscula, 1 número e 1 caractere especial (ex: @, !, #, $).";

  private SenhaForteValidator() {
  }

  public static void validar(String senha) {
    if (senha == null || senha.length() < TAMANHO_MINIMO) {
      throw new BusinessException(MENSAGEM_PADRAO);
    }
    if (!TEM_MAIUSCULA.matcher(senha).find()) {
      throw new BusinessException(MENSAGEM_PADRAO);
    }
    if (!TEM_NUMERO.matcher(senha).find()) {
      throw new BusinessException(MENSAGEM_PADRAO);
    }
    if (!TEM_ESPECIAL.matcher(senha).find()) {
      throw new BusinessException(MENSAGEM_PADRAO);
    }
  }
}
