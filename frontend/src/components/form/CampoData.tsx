import React, { useRef } from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoTexto } from './CampoTexto';

export interface CampoDataProps {
  visualizando?: boolean;
  label: string;
  valor?: string | null;
  habilitarHora?: boolean;
  onChange?: (novoValor: string) => void;
  required?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium';
  helperText?: React.ReactNode;
  error?: boolean;
  fullWidth?: boolean;
  sx?: SxProps<Theme>;
}

function formatarDataParaVisualizacao(valor?: string | null, habilitarHora = false): string {
  if (!valor || !valor.trim()) {
    return '';
  }

  const texto = valor.trim();
  const match = texto.match(/^(\d{4})[-/](\d{2})[-/](\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if (!match) {
    return texto.replace(/-/g, '/');
  }

  const dataFormatada = `${match[1]}/${match[2]}/${match[3]}`;
  if (habilitarHora && match[4] && match[5]) {
    return `${dataFormatada} ${match[4]}:${match[5]}`;
  }

  return dataFormatada;
}

function normalizarValorInputData(valor?: string | null, habilitarHora = false): string {
  if (!valor || !valor.trim()) {
    return '';
  }

  const texto = valor.trim().replace(/\//g, '-');
  if (habilitarHora) {
    const match = texto.match(/^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}))?/);
    if (match) {
      if (match[2]) {
        return `${match[1]}T${match[2]}`;
      }
      return `${match[1]}T00:00`;
    }
    return texto;
  }

  return texto.substring(0, 10);
}

export const CampoData: React.FC<CampoDataProps> = ({
  visualizando = false,
  label,
  valor,
  habilitarHora = false,
  onChange,
  required = false,
  disabled = false,
  size = 'medium',
  helperText,
  error = false,
  fullWidth = true,
  sx,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  let tipoCampo = 'date';
  if (habilitarHora) {
    tipoCampo = 'datetime-local';
  }

  const handleAbrirSeletorData = () => {
    if (disabled || visualizando) {
      return;
    }
    const input = inputRef.current;
    if (!input) {
      return;
    }
    input.focus();
    if (typeof input.showPicker === 'function') {
      try {
        input.showPicker();
      } catch {
        // Fallback silencioso caso o navegador já tenha aberto o seletor nativo
      }
    }
  };

  let cursorCampo: 'pointer' | 'default' = 'pointer';
  if (disabled) {
    cursorCampo = 'default';
  }

  const estiloCursor = {
    '& .MuiInputBase-root': {
      cursor: cursorCampo,
    },
    '& input': {
      cursor: cursorCampo,
    },
  };

  let sxFinal: SxProps<Theme> = estiloCursor;
  if (sx) {
    if (Array.isArray(sx)) {
      sxFinal = [estiloCursor, ...sx];
    } else {
      sxFinal = [estiloCursor, sx as Exclude<SxProps<Theme>, readonly unknown[]>];
    }
  }

  const valorVisualizacao = formatarDataParaVisualizacao(valor, habilitarHora);
  const valorInput = normalizarValorInputData(valor, habilitarHora);

  return (
    <CampoTexto
      visualizando={visualizando}
      label={label}
      valor={valorInput}
      valorVisualizacao={valorVisualizacao}
      type={tipoCampo}
      onChange={onChange}
      required={required}
      disabled={disabled}
      size={size}
      helperText={helperText}
      error={error}
      fullWidth={fullWidth}
      slotProps={{
        inputLabel: { shrink: true },
        input: {
          onClick: handleAbrirSeletorData,
        },
        htmlInput: {
          ref: inputRef,
        },
      }}
      sx={sxFinal}
    />
  );
};

export default CampoData;
