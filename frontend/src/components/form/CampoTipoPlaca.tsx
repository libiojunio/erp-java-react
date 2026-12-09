import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoSelect, OpcaoCampoSelect } from './CampoSelect';
import { CampoSelectMultiplo } from './CampoSelectMultiplo';
import { listarTiposPlaca, obterTiposPlacaEmCache } from '../../services/tipoPlacaService';
import { EVENTO_CACHES_LOCAIS_LIMPOS } from '../../services/cacheLocalService';

interface CampoTipoPlacaBaseProps {
  visualizando?: boolean;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium';
  helperText?: React.ReactNode;
  error?: boolean;
  fullWidth?: boolean;
  exibirDescricaoNaVisualizacao?: boolean;
  focarBuscaAoAbrir?: boolean;
  alturaMaximaMenu?: number;
  sx?: SxProps<Theme>;
}

export interface CampoTipoPlacaSimplesProps extends CampoTipoPlacaBaseProps {
  multiplo?: false;
  valor?: string | number | null;
  onChange?: (novoValor: string) => void;
}

export interface CampoTipoPlacaMultiploProps extends CampoTipoPlacaBaseProps {
  multiplo: true;
  valor?: (string | number)[];
  onChange?: (novosValores: string[]) => void;
}

export type CampoTipoPlacaProps = CampoTipoPlacaSimplesProps | CampoTipoPlacaMultiploProps;

/**
 * Componente isolado para seleção de Tipo de Placa, com carregamento sob demanda
 * (/api/tipos-placa) e cache permanente no localStorage.
 */
export const CampoTipoPlaca: React.FC<CampoTipoPlacaProps> = (props) => {
  const {
    visualizando = false,
    label = 'Tipo da Placa',
    required = false,
    disabled = false,
    size = 'medium',
    helperText,
    error = false,
    fullWidth = true,
    exibirDescricaoNaVisualizacao = true,
    focarBuscaAoAbrir = true,
    alturaMaximaMenu,
    sx,
  } = props;

  const [tiposDisponiveis, setTiposDisponiveis] = useState<OpcaoCampoSelect[] | null>(() => {
    return obterTiposPlacaEmCache();
  });
  const [carregandoLista, setCarregandoLista] = useState<boolean>(false);

  useEffect(() => {
    const aoLimparCaches = () => {
      setTiposDisponiveis(null);
    };
    window.addEventListener(EVENTO_CACHES_LOCAIS_LIMPOS, aoLimparCaches);
    return () => {
      window.removeEventListener(EVENTO_CACHES_LOCAIS_LIMPOS, aoLimparCaches);
    };
  }, []);

  const carregarTiposSobDemanda = useCallback(async () => {
    if (carregandoLista) {
      return;
    }

    const emCache = obterTiposPlacaEmCache();
    if (emCache !== null) {
      setTiposDisponiveis(emCache);
      return;
    }

    setCarregandoLista(true);
    try {
      const lista = await listarTiposPlaca();
      setTiposDisponiveis(lista);
    } catch (err) {
      console.error('Falha ao carregar tipos de placa sob demanda:', err);
    } finally {
      setCarregandoLista(false);
    }
  }, [carregandoLista]);

  const temValorPreenchido = props.multiplo
    ? Array.isArray(props.valor) && props.valor.length > 0
    : Boolean(props.valor);

  useEffect(() => {
    if (temValorPreenchido && tiposDisponiveis === null) {
      carregarTiposSobDemanda();
    }
  }, [temValorPreenchido, tiposDisponiveis, carregarTiposSobDemanda]);

  const opcoesParaExibir = useMemo<OpcaoCampoSelect[]>(() => {
    if (tiposDisponiveis !== null) {
      return tiposDisponiveis;
    }

    if (props.multiplo) {
      if (Array.isArray(props.valor) && props.valor.length > 0) {
        return props.valor.map((item) => ({
          valor: String(item),
          descricao: String(item),
        }));
      }
      return [];
    }

    if (props.valor) {
      return [{ valor: String(props.valor), descricao: String(props.valor) }];
    }

    return [];
  }, [tiposDisponiveis, props.multiplo, props.valor]);

  if (props.multiplo) {
    return (
      <CampoSelectMultiplo
        visualizando={visualizando}
        label={label}
        valor={props.valor}
        opcoes={opcoesParaExibir}
        onChange={props.onChange}
        required={required}
        disabled={disabled}
        size={size}
        helperText={helperText}
        error={error}
        fullWidth={fullWidth}
        focarBuscaAoAbrir={focarBuscaAoAbrir}
        alturaMaximaMenu={alturaMaximaMenu}
        onOpen={carregarTiposSobDemanda}
        carregando={carregandoLista}
        textoCarregando="Carregando tipos de placa..."
        placeholderBusca="Buscar tipo de placa..."
        sx={sx}
      />
    );
  }

  return (
    <CampoSelect
      visualizando={visualizando}
      label={label}
      valor={props.valor}
      opcoes={opcoesParaExibir}
      onChange={props.onChange}
      required={required}
      disabled={disabled}
      size={size}
      helperText={helperText}
      error={error}
      fullWidth={fullWidth}
      exibirDescricaoNaVisualizacao={exibirDescricaoNaVisualizacao}
      alturaMaximaMenu={alturaMaximaMenu}
      onOpen={carregarTiposSobDemanda}
      carregando={carregandoLista}
      textoCarregando="Carregando tipos de placa..."
      placeholderBusca="Buscar tipo de placa..."
      sx={sx}
    />
  );
};

export default CampoTipoPlaca;
