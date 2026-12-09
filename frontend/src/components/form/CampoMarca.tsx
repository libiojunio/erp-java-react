import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoSelect, OpcaoCampoSelect } from './CampoSelect';
import { CampoSelectMultiplo } from './CampoSelectMultiplo';
import { listarMarcas, obterMarcasEmCache } from '../../services/marcaService';
import { EVENTO_CACHES_LOCAIS_LIMPOS } from '../../services/cacheLocalService';

interface CampoMarcaBaseProps {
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

export interface CampoMarcaSimplesProps extends CampoMarcaBaseProps {
  multiplo?: false;
  valor?: string | number | null;
  onChange?: (novoValor: string) => void;
}

export interface CampoMarcaMultiploProps extends CampoMarcaBaseProps {
  multiplo: true;
  valor?: (string | number)[];
  onChange?: (novosValores: string[]) => void;
}

export type CampoMarcaProps = CampoMarcaSimplesProps | CampoMarcaMultiploProps;

/**
 * Componente isolado para seleção de Marca de veículo, com carregamento sob demanda
 * (/api/marcas) e cache permanente no localStorage.
 */
export const CampoMarca: React.FC<CampoMarcaProps> = (props) => {
  const {
    visualizando = false,
    label = 'Marca',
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

  const [marcasDisponiveis, setMarcasDisponiveis] = useState<OpcaoCampoSelect[] | null>(() => {
    return obterMarcasEmCache();
  });
  const [carregandoLista, setCarregandoLista] = useState<boolean>(false);

  useEffect(() => {
    const aoLimparCaches = () => {
      setMarcasDisponiveis(null);
    };
    window.addEventListener(EVENTO_CACHES_LOCAIS_LIMPOS, aoLimparCaches);
    return () => {
      window.removeEventListener(EVENTO_CACHES_LOCAIS_LIMPOS, aoLimparCaches);
    };
  }, []);

  const carregarMarcasSobDemanda = useCallback(async () => {
    if (carregandoLista) {
      return;
    }

    const emCache = obterMarcasEmCache();
    if (emCache) {
      setMarcasDisponiveis(emCache);
      return;
    }

    setCarregandoLista(true);
    try {
      const lista = await listarMarcas();
      setMarcasDisponiveis(lista);
    } catch (err) {
      console.error('Falha ao carregar marcas sob demanda:', err);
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
    if (temValorPreenchido && marcasDisponiveis === null) {
      carregarMarcasSobDemanda();
    }
  }, [temValorPreenchido, marcasDisponiveis, carregarMarcasSobDemanda]);

  const opcoesParaExibir = useMemo<OpcaoCampoSelect[]>(() => {
    if (marcasDisponiveis !== null) {
      return marcasDisponiveis;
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
  }, [marcasDisponiveis, props.multiplo, props.valor, nomeInicial]);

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
        onOpen={carregarMarcasSobDemanda}
        carregando={carregandoLista}
        textoCarregando="Carregando marcas..."
        placeholderBusca="Buscar marca..."
        rotaPesquisa="/marcas"
        textoLinkPesquisa="Abrir tela de marcas"
        tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de marcas"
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
      onOpen={carregarMarcasSobDemanda}
      carregando={carregandoLista}
      textoCarregando="Carregando marcas..."
      placeholderBusca="Buscar marca..."
      rotaPesquisa="/marcas"
      textoLinkPesquisa="Abrir tela de marcas"
      tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de marcas"
      sx={sx}
    />
  );
};

export default CampoMarca;
