import {
  limparDigitos,
  limparAlfanumerico,
  mascaraCpf,
  mascaraCnpj,
  mascaraDocumento,
  mascaraCep,
  mascaraTelefone,
} from './mascaras';

export {
  limparDigitos,
  limparAlfanumerico,
  mascaraCpf as formatarCpf,
  mascaraCnpj as formatarCnpj,
  mascaraDocumento as formatarDocumento,
  mascaraCep as formatarCep,
  mascaraTelefone as formatarTelefone,
};

export function validarCpf(cpf: string): boolean {
  const digits = limparDigitos(cpf);
  if (digits.length !== 11) {
    return false;
  }
  if (/^(\d)\1{10}$/.test(digits)) {
    return false;
  }

  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += parseInt(digits.charAt(i), 10) * (10 - i);
  }
  let resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) {
    resto = 0;
  }
  if (resto !== parseInt(digits.charAt(9), 10)) {
    return false;
  }

  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += parseInt(digits.charAt(i), 10) * (11 - i);
  }
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) {
    resto = 0;
  }
  return resto === parseInt(digits.charAt(10), 10);
}

/**
 * Valida CNPJ numérico tradicional ou alfanumérico (regra oficial RFB: ASCII - 48, módulo 11).
 * Os 12 primeiros caracteres aceitam [A-Z0-9] e os 2 dígitos verificadores finais devem ser [0-9].
 */
export function validarCnpj(cnpj: string): boolean {
  const limpo = limparAlfanumerico(cnpj);
  if (limpo.length !== 14) {
    return false;
  }
  if (!/^[A-Z0-9]{12}[0-9]{2}$/.test(limpo)) {
    return false;
  }
  if (/^([A-Z0-9])\1{13}$/.test(limpo)) {
    return false;
  }

  const calcularDigito = (baseStr: string, pesos: number[]): number => {
    let soma = 0;
    for (let i = 0; i < baseStr.length; i++) {
      const valorCaractere = baseStr.charCodeAt(i) - 48;
      soma += valorCaractere * pesos[i];
    }
    const resto = soma % 11;
    if (resto < 2) {
      return 0;
    }
    return 11 - resto;
  };

  const base = limpo.slice(0, 12);
  const pesos1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const digito1 = calcularDigito(base, pesos1);
  if (digito1 !== parseInt(limpo.charAt(12), 10)) {
    return false;
  }

  const pesos2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const digito2 = calcularDigito(base + digito1, pesos2);
  return digito2 === parseInt(limpo.charAt(13), 10);
}
