import React, { useMemo } from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoSelect, OpcaoCampoSelect } from './CampoSelect';
import { CampoSelectMultiplo } from './CampoSelectMultiplo';
import { STORAGE_KEYS } from '../../constants/textos';
import { lerOpcoesLocalStorage, salvarOpcoesLocalStorage } from '../../services/ufService';

interface CampoAnoBaseProps {
  anoInicio?: number;
  anoFim?: number;
  ordemDecrescente?: boolean;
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

export interface CampoAnoSimplesProps extends CampoAnoBaseProps {
  multiplo?: false;
  valor?: string | number | null;
  onChange?: (novoValor: string) => void;
}

export interface CampoAnoMultiploProps extends CampoAnoBaseProps {
  multiplo: true;
  valor?: (string | number)[];
  onChange?: (novosValores: string[]) => void;
}

export type CampoAnoProps = CampoAnoSimplesProps | CampoAnoMultiploProps;

function obterOuGerarAnosComPersistencia(
  anoInicio: number,
  anoFim: number,
  ordemDecrescente: boolean,
): OpcaoCampoSelect[] {
  let ordemTag = 'asc';
  if (ordemDecrescente) {
    ordemTag = 'desc';
  }
  const chave = `${STORAGE_KEYS.CACHE_ANOS_PREFIXO}${anoInicio}_${anoFim}_${ordemTag}`;

  const emCache = lerOpcoesLocalStorage(chave);
  if (emCache !== null) {
    return emCache;
  }

  const inicio = Math.min(anoInicio, anoFim);
  const fim = Math.max(anoInicio, anoFim);
  const lista: OpcaoCampoSelect[] = [];

  if (ordemDecrescente) {
    for (let ano = fim; ano >= inicio; ano -= 1) {
      lista.push({ valor: String(ano), descricao: String(ano) });
    }
  } else {
    for (let ano = inicio; ano <= fim; ano += 1) {
      lista.push({ valor: String(ano), descricao: String(ano) });
    }
  }

  salvarOpcoesLocalStorage(chave, lista);
  return lista;
}

/**
 * Componente reutilizável de seleção de Ano parametrizável por anoInicio e anoFim,
 * com persistência da lista gerada no localStorage.
 */
export const CampoAno: React.FC<CampoAnoProps> = (props) => {
  const {
    anoInicio = 1990,
    anoFim = 2026,
    ordemDecrescente = true,
    visualizando = false,
    label = 'Ano',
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

  const opcoes = useMemo(() => {
    return obterOuGerarAnosComPersistencia(anoInicio, anoFim, ordemDecrescente);
  }, [anoInicio, anoFim, ordemDecrescente]);

  if (props.multiplo) {
    return (
      <CampoSelectMultiplo
        visualizando={visualizando}
        label={label}
        valor={props.valor}
        opcoes={opcoes}
        onChange={props.onChange}
        required={required}
        disabled={disabled}
        size={size}
        helperText={helperText}
        error={error}
        fullWidth={fullWidth}
        focarBuscaAoAbrir={focarBuscaAoAbrir}
        alturaMaximaMenu={alturaMaximaMenu}
        placeholderBusca="Buscar ano..."
        sx={sx}
      />
    );
  }

  let valorNormalizado: string = '';
  if (props.valor !== null && props.valor !== undefined && props.valor !== '') {
    valorNormalizado = String(props.valor);
  }

  return (
    <CampoSelect
      visualizando={visualizando}
      label={label}
      valor={valorNormalizado}
      opcoes={opcoes}
      onChange={props.onChange}
      required={required}
      disabled={disabled}
      size={size}
      helperText={helperText}
      error={error}
      fullWidth={fullWidth}
      alturaMaximaMenu={alturaMaximaMenu}
      placeholderBusca="Buscar ano..."
      sx={sx}
    />
  );
};

export default CampoAno;
