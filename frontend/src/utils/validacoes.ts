export const REQUISITOS_SENHA_FORTE =
  'Mínimo de 8 caracteres, com pelo menos 1 letra maiúscula, 1 número e 1 caractere especial (ex: @, !, #, $).';

/**
 * Valida se a senha atende à política de segurança do sistema.
 * Retorna uma mensagem descritiva em caso de falha, ou null se válida.
 */
export function validarSenhaForte(senha: string): string | null {
  if (!senha || senha.length < 8) {
    return REQUISITOS_SENHA_FORTE;
  }
  if (!/[A-Z]/.test(senha)) {
    return REQUISITOS_SENHA_FORTE;
  }
  if (!/[0-9]/.test(senha)) {
    return REQUISITOS_SENHA_FORTE;
  }
  if (!/[^A-Za-z0-9\s]/.test(senha)) {
    return REQUISITOS_SENHA_FORTE;
  }
  return null;
}
