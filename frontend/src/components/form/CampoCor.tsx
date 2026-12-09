import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoSelect, OpcaoCampoSelect } from './CampoSelect';
import { CampoSelectMultiplo } from './CampoSelectMultiplo';
import { listarCores, obterCoresEmCache } from '../../services/corService';
import { EVENTO_CACHES_LOCAIS_LIMPOS } from '../../services/cacheLocalService';

interface CampoCorBaseProps {
  visualizando?: boolean;
  label?: string;
  nomeInicial?: string;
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

export interface CampoCorSimplesProps extends CampoCorBaseProps {
  multiplo?: false;
  valor?: string | number | null;
  onChange?: (novoValor: string) => void;
}

export interface CampoCorMultiploProps extends CampoCorBaseProps {
  multiplo: true;
  valor?: (string | number)[];
  onChange?: (novosValores: string[]) => void;
}

export type CampoCorProps = CampoCorSimplesProps | CampoCorMultiploProps;

/**
 * Componente isolado para seleção de Cor de veículo, com carregamento sob demanda
 * (/api/cores) e cache permanente no localStorage.
 */
export const CampoCor: React.FC<CampoCorProps> = (props) => {
  const {
    visualizando = false,
    label = 'Cor',
    nomeInicial,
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

  const [coresDisponiveis, setCoresDisponiveis] = useState<OpcaoCampoSelect[] | null>(() => {
    return obterCoresEmCache();
  });
  const [carregandoLista, setCarregandoLista] = useState<boolean>(false);

  useEffect(() => {
    const aoLimparCaches = () => {
      setCoresDisponiveis(null);
    };
    window.addEventListener(EVENTO_CACHES_LOCAIS_LIMPOS, aoLimparCaches);
    return () => {
      window.removeEventListener(EVENTO_CACHES_LOCAIS_LIMPOS, aoLimparCaches);
    };
  }, []);

  const carregarCoresSobDemanda = useCallback(async () => {
    if (carregandoLista) {
      return;
    }

    const emCache = obterCoresEmCache();
    if (emCache) {
      setCoresDisponiveis(emCache);
      return;
    }

    setCarregandoLista(true);
    try {
      const lista = await listarCores();
      setCoresDisponiveis(lista);
    } catch (err) {
      console.error('Falha ao carregar cores sob demanda:', err);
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
    if (temValorPreenchido && coresDisponiveis === null) {
      carregarCoresSobDemanda();
    }
  }, [temValorPreenchido, coresDisponiveis, carregarCoresSobDemanda]);

  const opcoesParaExibir = useMemo<OpcaoCampoSelect[]>(() => {
    if (coresDisponiveis !== null) {
      return coresDisponiveis;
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
      let desc = String(props.valor);
      if (nomeInicial) {
        desc = nomeInicial;
      }
      return [{ valor: String(props.valor), descricao: desc }];
    }

    return [];
  }, [coresDisponiveis, props.multiplo, props.valor, nomeInicial]);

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
        onOpen={carregarCoresSobDemanda}
        carregando={carregandoLista}
        textoCarregando="Carregando cores..."
        placeholderBusca="Buscar cor..."
        rotaPesquisa="/cores"
        textoLinkPesquisa="Abrir tela de cores"
        tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de cores"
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
      onOpen={carregarCoresSobDemanda}
      carregando={carregandoLista}
      textoCarregando="Carregando cores..."
      placeholderBusca="Buscar cor..."
      rotaPesquisa="/cores"
      textoLinkPesquisa="Abrir tela de cores"
      tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de cores"
      sx={sx}
    />
  );
};

export default CampoCor;
