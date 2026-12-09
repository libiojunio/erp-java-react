import React from 'react';
import { InputAdornment, SxProps, Theme } from '@mui/material';
import { CampoTexto } from './CampoTexto';
import { formatarMoeda } from '../../utils/formatadores';

export interface CampoMonetarioProps {
  visualizando?: boolean;
  label: string;
  valor?: string | number | null;
  onChange?: (novoValorDecimal: string) => void;
  onBlur?: (valorAtual: string) => void;
  required?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  size?: 'small' | 'medium';
  placeholder?: string;
  helperText?: React.ReactNode;
  helperTextErro?: boolean;
  error?: boolean;
  fullWidth?: boolean;
  prefixo?: string;
  maxDigitos?: number;
  sx?: SxProps<Theme>;
}

export function formatarNumeroParaMascaraMonetaria(valor?: string | number | null): string {
  if (valor === null || valor === undefined || String(valor).trim() === '') {
    return '';
  }
  const numero = Number(valor);
  if (Number.isNaN(numero)) {
    return '';
  }
  return numero.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function mascararDigitosMonetarios(
  valorDigitado: string,
  textoAnterior: string,
  maxDigitos: number,
): { textoFormatado: string; valorDecimal: string } {
  const digitos = valorDigitado.replace(/\D/g, '').slice(0, maxDigitos);

  if (!digitos) {
    return { textoFormatado: '', valorDecimal: '' };
  }

  const centavos = Number(digitos);
  if (centavos === 0 && textoAnterior === '0,00') {
    return { textoFormatado: '', valorDecimal: '' };
  }

  const decimal = centavos / 100;
  return {
    textoFormatado: decimal.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
    valorDecimal: decimal.toFixed(2),
  };
}

/**
 * Componente monetário com máscara automática brasileira (. nos milhares e , nos centavos)
 * emitindo valor decimal padrão (ex: "1234.56") compatível com BigDecimal no backend.
 */
export const CampoMonetario: React.FC<CampoMonetarioProps> = ({
  visualizando = false,
  label,
  valor,
  onChange,
  onBlur,
  required = false,
  disabled = false,
  autoFocus = false,
  size = 'small',
  placeholder = '0,00',
  helperText,
  helperTextErro = false,
  error = false,
  fullWidth = true,
  prefixo = 'R$',
  maxDigitos = 12,
  sx,
}) => {
  const textoFormatado = formatarNumeroParaMascaraMonetaria(valor);
  const valorVisualizacao = valor !== null && valor !== undefined && String(valor).trim() !== ''
    ? formatarMoeda(valor)
    : undefined;

  const handleChange = (novoTexto: string) => {
    if (!onChange) {
      return;
    }
    const { valorDecimal } = mascararDigitosMonetarios(novoTexto, textoFormatado, maxDigitos);
    onChange(valorDecimal);
  };

  return (
    <CampoTexto
      visualizando={visualizando}
      label={label}
      valor={textoFormatado}
      valorVisualizacao={valorVisualizacao}
      placeholder={placeholder}
      autoFocus={autoFocus}
      required={required}
      disabled={disabled}
      size={size}
      helperText={helperText}
      helperTextErro={helperTextErro}
      error={error}
      fullWidth={fullWidth}
      onChange={handleChange}
      onBlur={onBlur}
      slotProps={{
        htmlInput: {
          inputMode: 'numeric',
        },
        input: {
          startAdornment: prefixo ? (
            <InputAdornment position="start">{prefixo}</InputAdornment>
          ) : undefined,
        },
      }}
      sx={{
        '& input': {
          fontVariantNumeric: 'tabular-nums',
        },
        ...((typeof sx === 'object' && sx !== null && !Array.isArray(sx)) ? sx : {}),
      }}
    />
  );
};

export default CampoMonetario;
