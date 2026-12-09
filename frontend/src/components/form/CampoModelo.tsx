import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoSelect, OpcaoCampoSelect } from './CampoSelect';
import { CampoSelectMultiplo } from './CampoSelectMultiplo';
import {
  listarModelosPorMarca,
  normalizarMarcasLista,
  obterModelosEmCache,
} from '../../services/modeloService';
import { EVENTO_CACHES_LOCAIS_LIMPOS } from '../../services/cacheLocalService';

interface CampoModeloBaseProps {
  marcaId?: string | number | (string | number)[] | null;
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

export interface CampoModeloSimplesProps extends CampoModeloBaseProps {
  multiplo?: false;
  valor?: string | number | null;
  onChange?: (novoValor: string) => void;
}

export interface CampoModeloMultiploProps extends CampoModeloBaseProps {
  multiplo: true;
  valor?: (string | number)[];
  onChange?: (novosValores: string[]) => void;
}

export type CampoModeloProps = CampoModeloSimplesProps | CampoModeloMultiploProps;

/**
 * Componente isolado para seleção de Modelo dependente da(s) Marca(s) informada(s),
 * com carregamento sob demanda (/api/modelos) e cache permanente no localStorage.
 */
export const CampoModelo: React.FC<CampoModeloProps> = (props) => {
  const {
    marcaId,
    visualizando = false,
    label = 'Modelo',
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

  const marcasSelecionadas = useMemo(() => normalizarMarcasLista(marcaId), [marcaId]);
  const chaveMarcas = marcasSelecionadas.join(',');

  const [modelosDisponiveis, setModelosDisponiveis] = useState<OpcaoCampoSelect[] | null>(() => {
    return obterModelosEmCache(marcasSelecionadas);
  });
  const [carregandoLista, setCarregandoLista] = useState<boolean>(false);

  useEffect(() => {
    setModelosDisponiveis(obterModelosEmCache(marcasSelecionadas));
  }, [chaveMarcas]);

  useEffect(() => {
    const aoLimparCaches = () => {
      setModelosDisponiveis(null);
    };
    window.addEventListener(EVENTO_CACHES_LOCAIS_LIMPOS, aoLimparCaches);
    return () => {
      window.removeEventListener(EVENTO_CACHES_LOCAIS_LIMPOS, aoLimparCaches);
    };
  }, []);

  const carregarModelosSobDemanda = useCallback(async () => {
    if (carregandoLista) {
      return;
    }

    const emCache = obterModelosEmCache(marcasSelecionadas);
    if (emCache !== null) {
      setModelosDisponiveis(emCache);
      return;
    }

    setCarregandoLista(true);
    try {
      const lista = await listarModelosPorMarca(marcasSelecionadas);
      setModelosDisponiveis(lista);
    } catch (err) {
      console.error('Falha ao carregar lista de modelos sob demanda:', err);
    } finally {
      setCarregandoLista(false);
    }
  }, [carregandoLista, chaveMarcas]);

  let temValorPreenchido = false;
  if (props.multiplo) {
    temValorPreenchido = Array.isArray(props.valor) && props.valor.length > 0;
  } else {
    temValorPreenchido = Boolean(props.valor);
  }

  useEffect(() => {
    if (temValorPreenchido && modelosDisponiveis === null) {
      carregarModelosSobDemanda();
    }
  }, [temValorPreenchido, modelosDisponiveis, carregarModelosSobDemanda]);

  const opcoesParaExibir = useMemo<OpcaoCampoSelect[]>(() => {
    if (modelosDisponiveis !== null) {
      return modelosDisponiveis;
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
  }, [modelosDisponiveis, props.multiplo, props.valor, nomeInicial]);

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
        onOpen={carregarModelosSobDemanda}
        carregando={carregandoLista}
        textoCarregando="Carregando modelos..."
        placeholderBusca="Buscar modelo..."
        rotaPesquisa="/modelos"
        textoLinkPesquisa="Abrir tela de modelos"
        tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de modelos"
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
      onOpen={carregarModelosSobDemanda}
      carregando={carregandoLista}
      textoCarregando="Carregando modelos..."
      placeholderBusca="Buscar modelo..."
      rotaPesquisa="/modelos"
      textoLinkPesquisa="Abrir tela de modelos"
      tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de modelos"
      sx={sx}
    />
  );
};

export default CampoModelo;
