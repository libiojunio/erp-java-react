import Grid from '@mui/material/Grid2';
import { Render } from '../common/Render';
import { CampoTexto } from './CampoTexto';
import { CampoSelect, OpcaoCampoSelect } from './CampoSelect';
import { CampoUfCidade } from './CampoUfCidade';
import { CampoCep, EnderecoViaCep } from './CampoCep';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

export interface EnderecoDados {
  tipo?: string;
  cep: string;
  uf: string;
  cidade: string;
  bairro: string;
  logradouro: string;
  numero: string;
  complemento: string;
}

export interface CamposEnderecoProps<T extends EnderecoDados> {
  visualizando?: boolean;
  endereco: T;
  onChange: (enderecoAtualizado: T) => void;
  exibirTipo?: boolean;
  tiposEndereco?: OpcaoCampoSelect[];
  obrigatorio?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium';
}

export const CamposEndereco = <T extends EnderecoDados>({
  visualizando = false,
  endereco,
  onChange,
  exibirTipo = false,
  tiposEndereco = [],
  obrigatorio = false,
  disabled = false,
  size = 'medium',
}: CamposEnderecoProps<T>) => {
  const atualizarCampo = (campo: keyof EnderecoDados, valor: string) => {
    onChange({
      ...endereco,
      [campo]: valor,
    });
  };

  const handleUfCidadeChange = (valores: { uf: string; cidade: string }) => {
    onChange({
      ...endereco,
      uf: valores.uf,
      cidade: valores.cidade,
    });
  };

  const handleEnderecoViaCep = (dados: EnderecoViaCep) => {
    onChange({
      ...endereco,
      logradouro: dados.logradouro || endereco.logradouro,
      bairro: dados.bairro || endereco.bairro,
      cidade: dados.cidade || endereco.cidade,
      uf: dados.uf || endereco.uf,
    });
  };

  let labelUf = 'Estado (UF)';
  let smCep = 4;
  let smNumeroBairro = 4;
  let ordemCep = 1;
  let ordemNumero = 2;
  let ordemBairro = 3;
  let ordemUfCidade = 4;
  let ordemLogradouro = 5;
  let ordemComplemento = 6;

  if (exibirTipo) {
    labelUf = 'UF';
    smCep = 6;
    smNumeroBairro = 6;
    ordemCep = 2;
    ordemUfCidade = 3;
    ordemLogradouro = 4;
    ordemNumero = 5;
    ordemBairro = 6;
    ordemComplemento = 7;
  }

  return (
    <Grid container spacing={2}>
      <Render podeExibir={exibirTipo}>
        <Grid size={{ xs: 12, sm: 6 }} sx={{ order: 1 }}>
          <CampoSelect
            visualizando={visualizando}
            size={size}
            label="Tipo de Endereço"
            valor={endereco.tipo || ''}
            opcoes={tiposEndereco}
            disabled={disabled}
            onChange={(val) => atualizarCampo('tipo', val)}
          />
        </Grid>
      </Render>

      <Grid size={{ xs: 12, sm: smCep }} sx={{ order: ordemCep }}>
        <CampoCep
          visualizando={visualizando}
          required={obrigatorio}
          size={size}
          valor={endereco.cep}
          disabled={disabled}
          onChange={(val) => atualizarCampo('cep', val)}
          onEnderecoEncontrado={handleEnderecoViaCep}
        />
      </Grid>

      <Grid size={{ xs: 12 }} sx={{ order: ordemUfCidade }}>
        <CampoUfCidade
          visualizando={visualizando}
          required={obrigatorio}
          size={size}
          labelUf={labelUf}
          labelCidade="Cidade"
          uf={endereco.uf}
          cidade={endereco.cidade}
          disabled={disabled}
          onChange={handleUfCidadeChange}
        />
      </Grid>

      <Grid size={{ xs: 12 }} sx={{ order: ordemLogradouro }}>
        <CampoTexto
          visualizando={visualizando}
          required={obrigatorio}
          size={size}
          label="Logradouro"
          valor={endereco.logradouro}
          maxLength={LIMITES_CAMPOS.LOGRADOURO}
          disabled={disabled}
          onChange={(val) => atualizarCampo('logradouro', val)}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: smNumeroBairro }} sx={{ order: ordemNumero }}>
        <CampoTexto
          visualizando={visualizando}
          required={obrigatorio}
          size={size}
          label="Número"
          valor={endereco.numero}
          maxLength={LIMITES_CAMPOS.NUMERO}
          disabled={disabled}
          onChange={(val) => atualizarCampo('numero', val)}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: smNumeroBairro }} sx={{ order: ordemBairro }}>
        <CampoTexto
          visualizando={visualizando}
          required={obrigatorio}
          size={size}
          label="Bairro"
          valor={endereco.bairro}
          maxLength={LIMITES_CAMPOS.BAIRRO}
          disabled={disabled}
          onChange={(val) => atualizarCampo('bairro', val)}
        />
      </Grid>

      <Grid size={{ xs: 12 }} sx={{ order: ordemComplemento }}>
        <CampoTexto
          visualizando={visualizando}
          size={size}
          label="Complemento"
          valor={endereco.complemento}
          maxLength={LIMITES_CAMPOS.COMPLEMENTO}
          disabled={disabled}
          onChange={(val) => atualizarCampo('complemento', val)}
        />
      </Grid>
    </Grid>
  );
};

export default CamposEndereco;
