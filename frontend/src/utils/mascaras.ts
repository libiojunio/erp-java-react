import { TipoPessoaEnum } from '../enums/TipoPessoaEnum';

export const LIMITES_CAMPOS = {
  CEP: 9,
  CPF: 14,
  CNPJ: 18,
  TELEFONE: 15,
  TELEFONE_MIN_DIGITOS: 10,
  CELULAR: 15,
  PLACA: 7,
  EMAIL: 100,
  INSCRICAO_ESTADUAL: 30,
  RAZAO_SOCIAL: 255,
  NOME_FANTASIA: 255,
  LOGRADOURO: 255,
  NUMERO: 50,
  COMPLEMENTO: 100,
  BAIRRO: 100,
  CIDADE: 100,
  NOME_CONTATO: 150,
  CARGO: 100,
  NOME_MARCA: 100,
  NOME_MODELO: 120,
  NOME_COR: 60,
  NOME_USUARIO: 150,
  NOME_PERFIL: 50,
  DESCRICAO_PERFIL: 255,
  TIPO_PRODUTO: 100,
  MARCA_PRODUTO: 100,
  UNIDADE_MEDIDA: 100,
  FORMA_PAGAMENTO: 100,
  CODIGO_PRODUTO: 50,
  NOME_PRODUTO: 150,
  DESCRICAO_PRODUTO: 500,
  OBSERVACAO_ESTOQUE: 500,
  OBSERVACOES_VENDA: 2000,
} as const;

export function limparDigitos(valor?: string | null): string {
  if (!valor) {
    return '';
  }
  return valor.replace(/\D/g, '');
}

export function limparAlfanumerico(valor?: string | null): string {
  if (!valor) {
    return '';
  }
  return valor.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function limitarTamanho(valor: string, limite: number): string {
  if (!valor) {
    return '';
  }
  return valor.slice(0, limite);
}

/**
 * Normaliza CNPJ alfanumérico: primeiros 12 caracteres [A-Z0-9] e 2 últimos dígitos verificadores [0-9].
 */
export function limparCnpjAlfanumerico(valor?: string | null): string {
  const bruto = limparAlfanumerico(valor).slice(0, 14);
  if (bruto.length <= 12) {
    return bruto;
  }
  const base = bruto.slice(0, 12);
  const dv = bruto.slice(12).replace(/\D/g, '');
  return base + dv;
}

/**
 * Máscara para CEP: 31130-450 (máximo 9 caracteres com hífen).
 */
export function mascaraCep(valor?: string | null): string {
  const digits = limparDigitos(valor).slice(0, 8);
  return digits.replace(/^(\d{5})(\d)/, '$1-$2').slice(0, LIMITES_CAMPOS.CEP);
}

/**
 * Máscara para CPF: 110.819.266-19 (máximo 14 caracteres com pontuação).
 */
export function mascaraCpf(valor?: string | null): string {
  const digits = limparDigitos(valor).slice(0, 11);
  return digits
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1-$2')
    .slice(0, LIMITES_CAMPOS.CPF);
}

/**
 * Máscara para CNPJ (numérico ou alfanumérico): 12.ABC.345/0001-95 (máximo 18 caracteres com pontuação).
 */
export function mascaraCnpj(valor?: string | null): string {
  const chars = limparCnpjAlfanumerico(valor);
  return chars
    .replace(/^([A-Z0-9]{2})([A-Z0-9])/, '$1.$2')
    .replace(/^([A-Z0-9]{2})\.([A-Z0-9]{3})([A-Z0-9])/, '$1.$2.$3')
    .replace(/\.([A-Z0-9]{3})([A-Z0-9])/, '.$1/$2')
    .replace(/([A-Z0-9]{4})(\d)/, '$1-$2')
    .slice(0, LIMITES_CAMPOS.CNPJ);
}

/**
 * Máscara para documento (CPF para PF, CNPJ alfanumérico/numérico para PJ).
 */
export function mascaraDocumento(valor?: string | null, tipo?: string): string {
  if (!valor) {
    return '';
  }
  const alfanum = limparAlfanumerico(valor);
  if (tipo === TipoPessoaEnum.PJ || alfanum.length > 11 || /[A-Z]/.test(alfanum)) {
    return mascaraCnpj(valor);
  }
  return mascaraCpf(valor);
}

/**
 * Máscara para Telefone Fixo (10 dígitos) ou Celular (11 dígitos): (XX) XXXX-XXXX / (XX) XXXXX-XXXX.
 */
export function mascaraTelefone(valor?: string | null): string {
  const digits = limparDigitos(valor).slice(0, 11);
  if (digits.length <= 10) {
    return digits
      .replace(/^(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d)/, '$1-$2')
      .slice(0, LIMITES_CAMPOS.TELEFONE);
  }
  return digits
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .slice(0, LIMITES_CAMPOS.CELULAR);
}

/**
 * Máscara para Celular: (XX) XXXXX-XXXX (máximo 15 caracteres).
 */
export function mascaraCelular(valor?: string | null): string {
  const digits = limparDigitos(valor).slice(0, 11);
  return digits
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .slice(0, LIMITES_CAMPOS.CELULAR);
}

/**
 * Valida se o telefone está vazio ou possui a quantidade mínima de dígitos exigida (padrão: 10).
 */
export function telefoneValido(
  valor?: string | null,
  minDigitos: number = LIMITES_CAMPOS.TELEFONE_MIN_DIGITOS
): boolean {
  if (minDigitos <= 0) {
    return true;
  }
  const digits = limparDigitos(valor);
  if (digits.length === 0) {
    return true;
  }
  return digits.length >= minDigitos;
}

/**
 * Máscara para placa de veículo sem hífen e em maiúsculas (máximo 7 caracteres alfanuméricos).
 */
export function mascaraPlaca(valor?: string | null): string {
  return limparAlfanumerico(valor).slice(0, LIMITES_CAMPOS.PLACA);
}

/**
 * Identifica se a placa segue o padrão ANTIGO (ABC1234) ou MERCOSUL (ABC1D23).
 */
export function identificarTipoPlaca(placa?: string | null): 'ANTIGO' | 'MERCOSUL' | '' {
  const limpa = mascaraPlaca(placa);
  if (/^[A-Z]{3}[0-9]{4}$/.test(limpa)) {
    return 'ANTIGO';
  }
  if (/^[A-Z]{3}[0-9][A-Z][0-9]{2}$/.test(limpa)) {
    return 'MERCOSUL';
  }
  return '';
}

export function placaValida(placa?: string | null): boolean {
  return identificarTipoPlaca(placa) !== '';
}

/**
 * Sanitização/limite para E-mail: remove espaços e limita a 100 caracteres.
 */
export function mascaraEmail(valor?: string | null): string {
  if (!valor) {
    return '';
  }
  return valor.replace(/\s/g, '').slice(0, LIMITES_CAMPOS.EMAIL);
}
