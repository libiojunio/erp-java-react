import Grid from '@mui/material/Grid2';
import { Render } from '../common/Render';
import { CampoTexto } from './CampoTexto';
import { CampoSelect, OpcaoCampoSelect } from './CampoSelect';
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
  ufs: OpcaoCampoSelect[];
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
  ufs,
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
  let smLogradouro = 6;
  let smNumero = 2;
  let smBairro = 4;
  let smCidade = 4;
  let ordemCidade = 4;
  let ordemBairro = 5;
  let ordemLogradouro = 6;
  let ordemNumero = 7;
  let ordemComplemento = 8;

  if (exibirTipo) {
    labelUf = 'UF';
    smLogradouro = 8;
    smNumero = 4;
    smBairro = 3;
    smCidade = 3;
    ordemLogradouro = 4;
    ordemNumero = 5;
    ordemComplemento = 6;
    ordemBairro = 7;
    ordemCidade = 8;
  }

  return (
    <Grid container spacing={2}>
      <Render podeExibir={exibirTipo}>
        <Grid size={{ xs: 12, sm: 4 }} sx={{ order: 1 }}>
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

      <Grid size={{ xs: 12, sm: 4 }} sx={{ order: 2 }}>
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

      <Grid size={{ xs: 12, sm: 4 }} sx={{ order: 3 }}>
        <CampoSelect
          visualizando={visualizando}
          required={obrigatorio}
          size={size}
          label={labelUf}
          valor={endereco.uf}
          opcoes={ufs}
          disabled={disabled}
          onChange={(val) => atualizarCampo('uf', val)}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: smCidade }} sx={{ order: ordemCidade }}>
        <CampoTexto
          visualizando={visualizando}
          required={obrigatorio}
          size={size}
          label="Cidade"
          valor={endereco.cidade}
          maxLength={LIMITES_CAMPOS.CIDADE}
          disabled={disabled}
          onChange={(val) => atualizarCampo('cidade', val)}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: smBairro }} sx={{ order: ordemBairro }}>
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

      <Grid size={{ xs: 12, sm: smLogradouro }} sx={{ order: ordemLogradouro }}>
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

      <Grid size={{ xs: 12, sm: smNumero }} sx={{ order: ordemNumero }}>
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

      <Grid size={{ xs: 12, sm: 6 }} sx={{ order: ordemComplemento }}>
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
