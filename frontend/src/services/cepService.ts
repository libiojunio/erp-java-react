import { limparDigitos } from '../utils/documentos';

export interface EnderecoViaCep {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
}

export async function buscarEnderecoPorCep(cepDigitado: string): Promise<EnderecoViaCep | null> {
  const cepLimpo = limparDigitos(cepDigitado);
  if (cepLimpo.length !== 8) {
    return null;
  }

  const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
  if (!response.ok) {
    throw new Error('Falha ao consultar serviço de CEP.');
  }

  const dados = await response.json();
  if (dados.erro) {
    return null;
  }

  return {
    cep: dados.cep || cepLimpo,
    logradouro: dados.logradouro || '',
    complemento: dados.complemento || '',
    bairro: dados.bairro || '',
    cidade: dados.localidade || '',
    uf: dados.uf || '',
  };
}
