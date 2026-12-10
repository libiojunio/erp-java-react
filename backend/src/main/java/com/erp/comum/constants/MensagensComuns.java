package com.erp.comum.constants;

/**
 * Constantes e mensagens compartilhadas entre os serviços do backend.
 */
public final class MensagensComuns {

  private MensagensComuns() {
  }

  public static final String ERRO_CONCORRENCIA =
      "Registro foi modificado por outro usuário (concorrência detectada). Por favor, atualize a tela e tente novamente.";

  public static final String ERRO_EMPRESA_NAO_IDENTIFICADA =
      "Nenhuma empresa ativa identificada na sessão";

  public static final String ERRO_SITUACAO_PADRAO =
      "A situação deve ser ATIVO (1) ou INATIVO (2)";

  public static final String ERRO_SITUACAO_TEXTO =
      "Situação inválida. Valores permitidos: ATIVO ou INATIVO.";
}
