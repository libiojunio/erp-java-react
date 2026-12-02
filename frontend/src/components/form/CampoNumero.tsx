import React from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoTexto } from './CampoTexto';

export interface CampoNumeroProps {
  visualizando?: boolean;
  label: string;
  valor?: number | string | null;
  onChange?: (novoValor: string) => void;
  required?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium';
  helperText?: React.ReactNode;
  error?: boolean;
  fullWidth?: boolean;
  min?: number;
  max?: number;
  step?: number | string;
  sx?: SxProps<Theme>;
}

export const CampoNumero: React.FC<CampoNumeroProps> = ({
  visualizando = false,
  label,
  valor,
  onChange,
  required = false,
  disabled = false,
  size = 'medium',
  helperText,
  error = false,
  fullWidth = true,
  min,
  max,
  step,
  sx,
}) => {
  return (
    <CampoTexto
      visualizando={visualizando}
      label={label}
      valor={valor}
      type="number"
      onChange={onChange}
      required={required}
      disabled={disabled}
      size={size}
      helperText={helperText}
      error={error}
      fullWidth={fullWidth}
      slotProps={{
        htmlInput: {
          min,
          max,
          step,
        },
      }}
      sx={sx}
    />
  );
};

export default CampoNumero;
