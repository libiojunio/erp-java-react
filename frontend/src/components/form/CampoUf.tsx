import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoSelect, OpcaoCampoSelect } from './CampoSelect';
import { CampoSelectMultiplo } from './CampoSelectMultiplo';
import { listarUfs, obterUfsEmCache } from '../../services/ufService';
import { EVENTO_CACHES_LOCAIS_LIMPOS } from '../../services/cacheLocalService';

interface CampoUfBaseProps {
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

export interface CampoUfSimplesProps extends CampoUfBaseProps {
  multiplo?: false;
  valor?: string | null;
  onChange?: (novoValor: string) => void;
}

export interface CampoUfMultiploProps extends CampoUfBaseProps {
  multiplo: true;
  valor?: (string | number)[];
  onChange?: (novosValores: string[]) => void;
}

export type CampoUfProps = CampoUfSimplesProps | CampoUfMultiploProps;

/**
 * Componente isolado para seleção de Unidade Federativa (UF), com carregamento
 * sob demanda via serviço próprio (/api/ufs) e cache local após a primeira chamada.
 */
export const CampoUf: React.FC<CampoUfProps> = (props) => {
  const {
    visualizando = false,
    label = 'UF',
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

  const [ufsDisponiveis, setUfsDisponiveis] = useState<OpcaoCampoSelect[] | null>(() => {
    return obterUfsEmCache();
  });
  const [carregandoLista, setCarregandoLista] = useState<boolean>(false);

  useEffect(() => {
    const aoLimparCaches = () => {
      setUfsDisponiveis(null);
    };
    window.addEventListener(EVENTO_CACHES_LOCAIS_LIMPOS, aoLimparCaches);
    return () => {
      window.removeEventListener(EVENTO_CACHES_LOCAIS_LIMPOS, aoLimparCaches);
    };
  }, []);

  const carregarUfsSobDemanda = useCallback(async () => {
    if (carregandoLista) {
      return;
    }

    const emCache = obterUfsEmCache();
    if (emCache) {
      setUfsDisponiveis(emCache);
      return;
    }

    setCarregandoLista(true);
    try {
      const lista = await listarUfs();
      setUfsDisponiveis(lista);
    } catch (err) {
      console.error('Falha ao carregar lista de UFs sob demanda:', err);
    } finally {
      setCarregandoLista(false);
    }
  }, [carregandoLista]);

  let temValorPreenchido = false;
  if (props.multiplo) {
    temValorPreenchido = Array.isArray(props.valor) && props.valor.length > 0;
  } else {
    temValorPreenchido = Boolean(props.valor);
  }

  useEffect(() => {
    if (temValorPreenchido && ufsDisponiveis === null) {
      carregarUfsSobDemanda();
    }
  }, [temValorPreenchido, ufsDisponiveis, carregarUfsSobDemanda]);

  const opcoesParaExibir = useMemo<OpcaoCampoSelect[]>(() => {
    if (ufsDisponiveis !== null) {
      return ufsDisponiveis;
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
      return [
        {
          valor: String(props.valor),
          descricao: String(props.valor),
        },
      ];
    }

    return [];
  }, [ufsDisponiveis, props.multiplo, props.valor]);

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
        onOpen={carregarUfsSobDemanda}
        carregando={carregandoLista}
        textoCarregando="Carregando UFs..."
        placeholderBusca="Buscar UF..."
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
      onOpen={carregarUfsSobDemanda}
      carregando={carregandoLista}
      textoCarregando="Carregando UFs..."
      placeholderBusca="Buscar UF..."
      sx={sx}
    />
  );
};

export default CampoUf;
