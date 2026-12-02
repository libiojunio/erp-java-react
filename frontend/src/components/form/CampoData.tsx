import React from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoTexto } from './CampoTexto';

export interface CampoDataProps {
  visualizando?: boolean;
  label: string;
  valor?: string | null;
  onChange?: (novoValor: string) => void;
  required?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium';
  helperText?: React.ReactNode;
  error?: boolean;
  fullWidth?: boolean;
  sx?: SxProps<Theme>;
}

export const CampoData: React.FC<CampoDataProps> = ({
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
  sx,
}) => {
  return (
    <CampoTexto
      visualizando={visualizando}
      label={label}
      valor={valor}
      type="date"
      onChange={onChange}
      required={required}
      disabled={disabled}
      size={size}
      helperText={helperText}
      error={error}
      fullWidth={fullWidth}
      slotProps={{ inputLabel: { shrink: true } }}
      sx={sx}
    />
  );
};

export default CampoData;
