import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoSelect, OpcaoCampoSelect } from './CampoSelect';
import { CampoSelectMultiplo } from './CampoSelectMultiplo';
import { listarSituacoes, obterSituacoesEmCache } from '../../services/situacaoService';
import { EVENTO_CACHES_LOCAIS_LIMPOS } from '../../services/cacheLocalService';

interface CampoSituacaoBaseProps {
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

export interface CampoSituacaoSimplesProps extends CampoSituacaoBaseProps {
  multiplo?: false;
  valor?: string | number | null;
  onChange?: (novoValor: string) => void;
}

export interface CampoSituacaoMultiploProps extends CampoSituacaoBaseProps {
  multiplo: true;
  valor?: (string | number)[];
  onChange?: (novosValores: string[]) => void;
}

export type CampoSituacaoProps = CampoSituacaoSimplesProps | CampoSituacaoMultiploProps;

/**
 * Componente isolado para seleção de Situação (Ativo / Inativo), com carregamento sob demanda
 * (/api/situacoes) e cache permanente no localStorage.
 */
export const CampoSituacao: React.FC<CampoSituacaoProps> = (props) => {
  const {
    visualizando = false,
    label = 'Situação',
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

  const [situacoesDisponiveis, setSituacoesDisponiveis] = useState<OpcaoCampoSelect[] | null>(() => {
    return obterSituacoesEmCache();
  });
  const [carregandoLista, setCarregandoLista] = useState<boolean>(false);

  useEffect(() => {
    const aoLimparCaches = () => {
      setSituacoesDisponiveis(null);
    };
    window.addEventListener(EVENTO_CACHES_LOCAIS_LIMPOS, aoLimparCaches);
    return () => {
      window.removeEventListener(EVENTO_CACHES_LOCAIS_LIMPOS, aoLimparCaches);
    };
  }, []);

  const carregarSituacoesSobDemanda = useCallback(async () => {
    if (carregandoLista) {
      return;
    }

    const emCache = obterSituacoesEmCache();
    if (emCache !== null) {
      setSituacoesDisponiveis(emCache);
      return;
    }

    setCarregandoLista(true);
    try {
      const lista = await listarSituacoes();
      setSituacoesDisponiveis(lista);
    } catch (err) {
      console.error('Falha ao carregar situações sob demanda:', err);
    } finally {
      setCarregandoLista(false);
    }
  }, [carregandoLista]);

  const temValorPreenchido = props.multiplo
    ? Array.isArray(props.valor) && props.valor.length > 0
    : Boolean(props.valor);

  useEffect(() => {
    if (temValorPreenchido && situacoesDisponiveis === null) {
      carregarSituacoesSobDemanda();
    }
  }, [temValorPreenchido, situacoesDisponiveis, carregarSituacoesSobDemanda]);

  const opcoesParaExibir = useMemo<OpcaoCampoSelect[]>(() => {
    if (situacoesDisponiveis !== null) {
      return situacoesDisponiveis;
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
  }, [situacoesDisponiveis, props.multiplo, props.valor]);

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
        onOpen={carregarSituacoesSobDemanda}
        carregando={carregandoLista}
        textoCarregando="Carregando situações..."
        placeholderBusca="Buscar situação..."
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
      onOpen={carregarSituacoesSobDemanda}
      carregando={carregandoLista}
      textoCarregando="Carregando situações..."
      placeholderBusca="Buscar situação..."
      sx={sx}
    />
  );
};

export default CampoSituacao;
