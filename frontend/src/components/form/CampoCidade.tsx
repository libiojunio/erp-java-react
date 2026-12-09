import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoSelect, OpcaoCampoSelect } from './CampoSelect';
import { CampoSelectMultiplo } from './CampoSelectMultiplo';
import {
  listarCidadesPorUf,
  normalizarUfsLista,
  obterCidadesEmCache,
} from '../../services/cidadeService';
import { EVENTO_CACHES_LOCAIS_LIMPOS } from '../../services/cacheLocalService';

interface CampoCidadeBaseProps {
  uf?: string | string[] | null;
  visualizando?: boolean;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium';
  helperText?: React.ReactNode;
  error?: boolean;
  fullWidth?: boolean;
  focarBuscaAoAbrir?: boolean;
  alturaMaximaMenu?: number;
  sx?: SxProps<Theme>;
}

export interface CampoCidadeSimplesProps extends CampoCidadeBaseProps {
  multiplo?: false;
  valor?: string | null;
  onChange?: (novoValor: string) => void;
}

export interface CampoCidadeMultiploProps extends CampoCidadeBaseProps {
  multiplo: true;
  valor?: (string | number)[];
  onChange?: (novosValores: string[]) => void;
}

export type CampoCidadeProps = CampoCidadeSimplesProps | CampoCidadeMultiploProps;

/**
 * Componente isolado para seleção de Cidade dependente da(s) UF(s) informada(s),
 * com carregamento sob demanda via serviço próprio (/api/cidades) e cache local por UF.
 */
export const CampoCidade: React.FC<CampoCidadeProps> = (props) => {
  const {
    uf,
    visualizando = false,
    label = 'Cidade',
    required = false,
    disabled = false,
    size = 'medium',
    helperText,
    error = false,
    fullWidth = true,
    focarBuscaAoAbrir = true,
    alturaMaximaMenu,
    sx,
  } = props;

  const ufsSelecionadas = useMemo(() => normalizarUfsLista(uf), [uf]);
  const chaveUfs = ufsSelecionadas.join(',');

  const [cidadesDisponiveis, setCidadesDisponiveis] = useState<OpcaoCampoSelect[] | null>(() => {
    return obterCidadesEmCache(ufsSelecionadas);
  });
  const [carregandoLista, setCarregandoLista] = useState<boolean>(false);

  useEffect(() => {
    setCidadesDisponiveis(obterCidadesEmCache(ufsSelecionadas));
  }, [chaveUfs]);

  useEffect(() => {
    const aoLimparCaches = () => {
      setCidadesDisponiveis(null);
    };
    window.addEventListener(EVENTO_CACHES_LOCAIS_LIMPOS, aoLimparCaches);
    return () => {
      window.removeEventListener(EVENTO_CACHES_LOCAIS_LIMPOS, aoLimparCaches);
    };
  }, []);

  const carregarCidadesSobDemanda = useCallback(async () => {
    if (carregandoLista) {
      return;
    }

    const emCache = obterCidadesEmCache(ufsSelecionadas);
    if (emCache !== null) {
      setCidadesDisponiveis(emCache);
      return;
    }

    setCarregandoLista(true);
    try {
      const lista = await listarCidadesPorUf(ufsSelecionadas);
      setCidadesDisponiveis(lista);
    } catch (err) {
      console.error('Falha ao carregar lista de cidades sob demanda:', err);
    } finally {
      setCarregandoLista(false);
    }
  }, [carregandoLista, chaveUfs]);

  const opcoesParaExibir = useMemo<OpcaoCampoSelect[]>(() => {
    if (cidadesDisponiveis !== null) {
      return cidadesDisponiveis;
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
  }, [cidadesDisponiveis, props.multiplo, props.valor]);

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
        onOpen={carregarCidadesSobDemanda}
        carregando={carregandoLista}
        textoCarregando="Carregando cidades..."
        placeholderBusca="Buscar cidade..."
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
      alturaMaximaMenu={alturaMaximaMenu}
      onOpen={carregarCidadesSobDemanda}
      carregando={carregandoLista}
      textoCarregando="Carregando cidades..."
      placeholderBusca="Buscar cidade..."
      sx={sx}
    />
  );
};

export default CampoCidade;
