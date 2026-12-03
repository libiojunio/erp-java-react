import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoSelect, OpcaoCampoSelect } from './CampoSelect';
import { CampoSelectMultiplo } from './CampoSelectMultiplo';
import {
  listarCidadesPorUf,
  normalizarUfsLista,
  obterCidadesEmCache,
} from '../../services/cidadeService';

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
    alturaMaximaMenu,
    sx,
  } = props;

  const ufsSelecionadas = useMemo(() => normalizarUfsLista(uf), [uf]);
  const chaveUfs = ufsSelecionadas.join(',');
  const possuiUf = ufsSelecionadas.length > 0;

  const [cidadesDisponiveis, setCidadesDisponiveis] = useState<OpcaoCampoSelect[] | null>(() => {
    if (!possuiUf) {
      return [];
    }
    return obterCidadesEmCache(ufsSelecionadas);
  });
  const [carregandoLista, setCarregandoLista] = useState<boolean>(false);

  useEffect(() => {
    if (!possuiUf) {
      setCidadesDisponiveis([]);
      return;
    }
    setCidadesDisponiveis(obterCidadesEmCache(ufsSelecionadas));
  }, [chaveUfs, possuiUf]);

  const carregarCidadesSobDemanda = useCallback(async () => {
    if (!possuiUf || carregandoLista) {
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
  }, [possuiUf, carregandoLista, chaveUfs]);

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

  let helperTextFinal = helperText;
  if (!possuiUf && !visualizando && helperText === undefined) {
    helperTextFinal = 'Selecione a UF primeiro';
  }

  const campoDesabilitado = disabled || !possuiUf;

  if (props.multiplo) {
    return (
      <CampoSelectMultiplo
        visualizando={visualizando}
        label={label}
        valor={props.valor}
        opcoes={opcoesParaExibir}
        onChange={props.onChange}
        required={required}
        disabled={campoDesabilitado}
        size={size}
        helperText={helperTextFinal}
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
  }

  return (
    <CampoSelect
      visualizando={visualizando}
      label={label}
      valor={props.valor}
      opcoes={opcoesParaExibir}
      onChange={props.onChange}
      required={required}
      disabled={campoDesabilitado}
      size={size}
      helperText={helperTextFinal}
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
