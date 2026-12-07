import { ArquivoInfo } from './arquivo';
import { OpcaoSelect } from './cliente';

export interface EmpresaDadosIniciais {
  situacoes: OpcaoSelect[];
}

export interface EmpresaItem {
  id: number;
  cnpj: string;
  razaoSocial: string;
  situacao: string;
}

export interface EmpresaForm {
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  inscricaoEstadual: string;
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
  versao?: number;
  arquivoId?: number | null;
  arquivo?: ArquivoInfo | null;
}
