import React from 'react';
import { SxProps, Theme } from '@mui/material';
import Grid from '@mui/material/Grid2';
import { CampoUf } from './CampoUf';
import { CampoCidade } from './CampoCidade';
import { normalizarUfsLista, obterCidadesEmCache } from '../../services/cidadeService';

interface CampoUfCidadeBaseProps {
  visualizando?: boolean;
  labelUf?: string;
  labelCidade?: string;
  required?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium';
  alturaMaximaMenu?: number;
  sx?: SxProps<Theme>;
}

export interface CampoUfCidadeSimplesProps extends CampoUfCidadeBaseProps {
  multiplo?: false;
  uf?: string | null;
  cidade?: string | null;
  onChange?: (valores: { uf: string; cidade: string }) => void;
}

export interface CampoUfCidadeMultiploProps extends CampoUfCidadeBaseProps {
  multiplo: true;
  ufs?: (string | number)[];
  cidades?: (string | number)[];
  onChange?: (valores: { ufs: string[]; cidades: string[] }) => void;
}

export type CampoUfCidadeProps = CampoUfCidadeSimplesProps | CampoUfCidadeMultiploProps;

/**
 * Componente composto que agrupa CampoUf e CampoCidade lado a lado (6 + 6 colunas)
 * ocupando uma linha inteira (12 colunas) e coordenando a dependência entre UF e Cidade.
 */
export const CampoUfCidade: React.FC<CampoUfCidadeProps> = (props) => {
  const {
    visualizando = false,
    labelUf = 'UF',
    labelCidade = 'Cidade',
    required = false,
    disabled = false,
    size = 'medium',
    alturaMaximaMenu,
    sx,
  } = props;

  if (props.multiplo) {
    const ufsAtuais = (props.ufs || []).map((v) => String(v));
    const cidadesAtuais = (props.cidades || []).map((v) => String(v));

    const handleUfsChange = (novasUfs: string[]) => {
      if (!props.onChange) {
        return;
      }

      if (novasUfs.length === 0) {
        props.onChange({ ufs: novasUfs, cidades: cidadesAtuais });
        return;
      }

      const ufsAtuaisNorm = normalizarUfsLista(ufsAtuais);
      const novasUfsNorm = normalizarUfsLista(novasUfs);
      const algumaUfRemovida = ufsAtuaisNorm.some((u) => !novasUfsNorm.includes(u));

      let novasCidades = cidadesAtuais;
      if (algumaUfRemovida) {
        const cacheRestante = obterCidadesEmCache(novasUfsNorm);
        if (cacheRestante !== null) {
          const validas = new Set(cacheRestante.map((opt) => String(opt.valor)));
          novasCidades = cidadesAtuais.filter((c) => validas.has(c));
        } else {
          novasCidades = [];
        }
      }

      props.onChange({ ufs: novasUfs, cidades: novasCidades });
    };

    const handleCidadesChange = (novasCidades: string[]) => {
      if (!props.onChange) {
        return;
      }
      props.onChange({ ufs: ufsAtuais, cidades: novasCidades });
    };

    return (
      <Grid container spacing={2} sx={sx}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <CampoUf
            multiplo
            visualizando={visualizando}
            label={labelUf}
            valor={ufsAtuais}
            onChange={handleUfsChange}
            required={required}
            disabled={disabled}
            size={size}
            alturaMaximaMenu={alturaMaximaMenu}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <CampoCidade
            multiplo
            uf={ufsAtuais}
            visualizando={visualizando}
            label={labelCidade}
            valor={cidadesAtuais}
            onChange={handleCidadesChange}
            required={required}
            disabled={disabled}
            size={size}
            alturaMaximaMenu={alturaMaximaMenu}
          />
        </Grid>
      </Grid>
    );
  }

  const ufAtual = props.uf || '';
  const cidadeAtual = props.cidade || '';

  const handleUfChange = (novaUf: string) => {
    if (!props.onChange) {
      return;
    }
    let proximaCidade = '';
    if (novaUf === '' || novaUf === ufAtual) {
      proximaCidade = cidadeAtual;
    }
    props.onChange({ uf: novaUf, cidade: proximaCidade });
  };

  const handleCidadeChange = (novaCidade: string) => {
    if (!props.onChange) {
      return;
    }
    props.onChange({ uf: ufAtual, cidade: novaCidade });
  };

  return (
    <Grid container spacing={2} sx={sx}>
      <Grid size={{ xs: 12, sm: 6 }}>
        <CampoUf
          visualizando={visualizando}
          label={labelUf}
          valor={ufAtual}
          onChange={handleUfChange}
          required={required}
          disabled={disabled}
          size={size}
          alturaMaximaMenu={alturaMaximaMenu}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <CampoCidade
          uf={ufAtual}
          visualizando={visualizando}
          label={labelCidade}
          valor={cidadeAtual}
          onChange={handleCidadeChange}
          required={required}
          disabled={disabled}
          size={size}
          alturaMaximaMenu={alturaMaximaMenu}
        />
      </Grid>
    </Grid>
  );
};

export default CampoUfCidade;
