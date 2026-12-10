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

export function formatarMoeda(valor?: number | string | null): string {
  const numero = Number(valor ?? 0);
  if (Number.isNaN(numero)) {
    return 'R$ 0,00';
  }
  return numero.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatarQuantidade(valor?: number | string | null): string {
  const numero = Number(valor ?? 0);
  if (Number.isNaN(numero)) {
    return '0';
  }
  return numero.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 3 });
}

export function formatarDataBr(valor?: string | null): string {
  if (!valor) {
    return TEXTO_PADRAO_VAZIO;
  }
  const match = valor.trim().match(/^(\d{4})[-/](\d{2})[-/](\d{2})/);
  if (!match) {
    return valor;
  }
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function formatarDataHoraBr(valor?: string | null): string {
  if (!valor) {
    return TEXTO_PADRAO_VAZIO;
  }
  const match = valor.trim().match(/^(\d{4})[-/](\d{2})[-/](\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if (!match) {
    return valor;
  }
  const data = `${match[3]}/${match[2]}/${match[1]}`;
  if (match[4] && match[5]) {
    return `${data} ${match[4]}:${match[5]}`;
  }
  return data;
}

export function obterDataAtualIso(): string {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export function obterDataHoraAtualIso(): string {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  const hora = String(agora.getHours()).padStart(2, '0');
  const minuto = String(agora.getMinutes()).padStart(2, '0');
  return `${ano}-${mes}-${dia}T${hora}:${minuto}`;
}

export function normalizarDataHoraIso(valor?: string | null): string {
  if (!valor || !valor.trim()) {
    return '';
  }
  const match = valor.trim().match(/^(\d{4})[-/](\d{2})[-/](\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if (!match) {
    return valor;
  }
  const hh = match[4] || '00';
  const mm = match[5] || '00';
  return `${match[1]}-${match[2]}-${match[3]}T${hh}:${mm}`;
}
