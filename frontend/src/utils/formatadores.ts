import { TEXTO_PADRAO_VAZIO, SEM_EMPRESA_SELECIONADA } from '../constants/textos';
import { formatarCnpj } from './documentos';

export function valorOuPadrao(valor: string | number | null | undefined, padrao: string): string {
  if (valor === null || valor === undefined) {
    return padrao;
  }
  const texto = String(valor);
  if (texto.trim() === '') {
    return padrao;
  }
  return texto;
}

export function valorOuTraco(valor?: string | number | null): string {
  return valorOuPadrao(valor, TEXTO_PADRAO_VAZIO);
}

export function formatarCidadeUf(cidade?: string | null, uf?: string | null): string {
  if (!cidade) {
    return TEXTO_PADRAO_VAZIO;
  }
  let textoUf = '';
  if (uf) {
    textoUf = uf;
  }
  return `${cidade}/${textoUf}`;
}

export function obterNomeExibicaoEmpresa(
  empresa?: { nomeFantasia?: string | null; razaoSocial?: string | null } | null,
): string {
  if (!empresa) {
    return '';
  }
  if (empresa.nomeFantasia) {
    return empresa.nomeFantasia;
  }
  if (empresa.razaoSocial) {
    return empresa.razaoSocial;
  }
  return '';
}

export function formatarEmpresaComCnpj(
  empresa?: { nomeFantasia?: string | null; razaoSocial?: string | null; cnpj?: string | null } | null,
): string {
  if (!empresa) {
    return SEM_EMPRESA_SELECIONADA;
  }
  const nome = obterNomeExibicaoEmpresa(empresa);
  const cnpjFormatado = formatarCnpj(empresa.cnpj || '');
  if (!cnpjFormatado) {
    return nome;
  }
  return `${nome} (CNPJ: ${cnpjFormatado})`;
}

export function obterMensagemErroApi(err: any, mensagemPadrao: string): string {
  if (err && err.response && err.response.data && err.response.data.mensagem) {
    return err.response.data.mensagem;
  }
  return mensagemPadrao;
}

export function clonarObjeto<T>(objeto: T): T {
  return JSON.parse(JSON.stringify(objeto));
}
