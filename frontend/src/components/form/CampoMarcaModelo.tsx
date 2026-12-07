import React from 'react';
import { SxProps, Theme } from '@mui/material';
import Grid from '@mui/material/Grid2';
import { CampoMarca } from './CampoMarca';
import { CampoModelo } from './CampoModelo';
import { normalizarMarcasLista, obterModelosEmCache } from '../../services/modeloService';

interface CampoMarcaModeloBaseProps {
  visualizando?: boolean;
  labelMarca?: string;
  labelModelo?: string;
  nomeMarcaInicial?: string;
  nomeModeloInicial?: string;
  required?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium';
  alturaMaximaMenu?: number;
  sx?: SxProps<Theme>;
}

export interface CampoMarcaModeloSimplesProps extends CampoMarcaModeloBaseProps {
  multiplo?: false;
  marcaId?: string | number | null;
  modeloId?: string | number | null;
  onChange?: (valores: { marcaId: string; modeloId: string }) => void;
}

export interface CampoMarcaModeloMultiploProps extends CampoMarcaModeloBaseProps {
  multiplo: true;
  marcaIds?: (string | number)[];
  modeloIds?: (string | number)[];
  onChange?: (valores: { marcaIds: string[]; modeloIds: string[] }) => void;
}

export type CampoMarcaModeloProps = CampoMarcaModeloSimplesProps | CampoMarcaModeloMultiploProps;

/**
 * Componente composto que agrupa CampoMarca e CampoModelo lado a lado (6 + 6 colunas)
 * no mesmo padrão do CampoUfCidade, coordenando o vínculo entre Marca e Modelo.
 */
export const CampoMarcaModelo: React.FC<CampoMarcaModeloProps> = (props) => {
  const {
    visualizando = false,
    labelMarca = 'Marca',
    labelModelo = 'Modelo',
    nomeMarcaInicial,
    nomeModeloInicial,
    required = false,
    disabled = false,
    size = 'medium',
    alturaMaximaMenu,
    sx,
  } = props;

  if (props.multiplo) {
    const marcasAtuais = (props.marcaIds || []).map((v) => String(v));
    const modelosAtuais = (props.modeloIds || []).map((v) => String(v));

    const handleMarcasChange = (novasMarcas: string[]) => {
      if (!props.onChange) {
        return;
      }

      if (novasMarcas.length === 0) {
        props.onChange({ marcaIds: novasMarcas, modeloIds: modelosAtuais });
        return;
      }

      const marcasAtuaisNorm = normalizarMarcasLista(marcasAtuais);
      const novasMarcasNorm = normalizarMarcasLista(novasMarcas);
      const algumaMarcaRemovida = marcasAtuaisNorm.some((m) => !novasMarcasNorm.includes(m));

      let novosModelos = modelosAtuais;
      if (algumaMarcaRemovida) {
        const cacheRestante = obterModelosEmCache(novasMarcasNorm);
        if (cacheRestante !== null) {
          const validos = new Set(cacheRestante.map((opt) => String(opt.valor)));
          novosModelos = modelosAtuais.filter((m) => validos.has(m));
        } else {
          novosModelos = [];
        }
      }

      props.onChange({ marcaIds: novasMarcas, modeloIds: novosModelos });
    };

    const handleModelosChange = (novosModelos: string[]) => {
      if (!props.onChange) {
        return;
      }
      props.onChange({ marcaIds: marcasAtuais, modeloIds: novosModelos });
    };

    return (
      <Grid container spacing={2} sx={sx}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <CampoMarca
            multiplo
            visualizando={visualizando}
            label={labelMarca}
            valor={marcasAtuais}
            onChange={handleMarcasChange}
            required={required}
            disabled={disabled}
            size={size}
            alturaMaximaMenu={alturaMaximaMenu}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <CampoModelo
            multiplo
            marcaId={marcasAtuais}
            visualizando={visualizando}
            label={labelModelo}
            valor={modelosAtuais}
            onChange={handleModelosChange}
            required={required}
            disabled={disabled}
            size={size}
            alturaMaximaMenu={alturaMaximaMenu}
          />
        </Grid>
      </Grid>
    );
  }

  let marcaAtual = '';
  if (props.marcaId !== null && props.marcaId !== undefined) {
    marcaAtual = String(props.marcaId);
  }

  let modeloAtual = '';
  if (props.modeloId !== null && props.modeloId !== undefined) {
    modeloAtual = String(props.modeloId);
  }

  const handleMarcaChange = (novaMarca: string) => {
    if (!props.onChange) {
      return;
    }
    let proximoModelo = '';
    if (novaMarca === '' || novaMarca === marcaAtual) {
      proximoModelo = modeloAtual;
    }
    props.onChange({ marcaId: novaMarca, modeloId: proximoModelo });
  };

  const handleModeloChange = (novoModelo: string) => {
    if (!props.onChange) {
      return;
    }
    props.onChange({ marcaId: marcaAtual, modeloId: novoModelo });
  };

  return (
    <Grid container spacing={2} sx={sx}>
      <Grid size={{ xs: 12, sm: 6 }}>
        <CampoMarca
          visualizando={visualizando}
          label={labelMarca}
          nomeInicial={nomeMarcaInicial}
          valor={marcaAtual}
          onChange={handleMarcaChange}
          required={required}
          disabled={disabled}
          size={size}
          alturaMaximaMenu={alturaMaximaMenu}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <CampoModelo
          marcaId={marcaAtual}
          visualizando={visualizando}
          label={labelModelo}
          nomeInicial={nomeModeloInicial}
          valor={modeloAtual}
          onChange={handleModeloChange}
          required={required}
          disabled={disabled}
          size={size}
          alturaMaximaMenu={alturaMaximaMenu}
        />
      </Grid>
    </Grid>
  );
};

export default CampoMarcaModelo;
