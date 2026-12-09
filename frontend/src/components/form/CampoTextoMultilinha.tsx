import React from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoTexto } from './CampoTexto';

export interface CampoTextoMultilinhaProps {
  visualizando?: boolean;
  label: string;
  valor?: string | null;
  onChange?: (novoValor: string) => void;
  onBlur?: (valorAtual: string) => void;
  maxLength?: number;
  rows?: number;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  helperText?: React.ReactNode;
  error?: boolean;
  size?: 'small' | 'medium';
  fullWidth?: boolean;
  exibirContador?: boolean;
  sx?: SxProps<Theme>;
}

/**
 * Componente dedicado de campo de texto com suporte a quebra de linha (multilinha),
 * contador opcional de caracteres e preservação de quebras no modo visualização.
 */
export const CampoTextoMultilinha: React.FC<CampoTextoMultilinhaProps> = ({
  visualizando = false,
  label,
  valor,
  onChange,
  onBlur,
  maxLength = 2000,
  rows = 3,
  required = false,
  disabled = false,
  placeholder,
  helperText,
  error = false,
  size = 'small',
  fullWidth = true,
  exibirContador = true,
  sx,
}) => {
  const tamanhoAtual = (valor || '').length;
  let helperEfetivo = helperText;
  if (!helperEfetivo && exibirContador && maxLength !== undefined) {
    helperEfetivo = `${tamanhoAtual} / ${maxLength} caracteres`;
  }

  return (
    <CampoTexto
      visualizando={visualizando}
      multiline
      rows={rows}
      label={label}
      valor={valor}
      maxLength={maxLength}
      onChange={onChange}
      onBlur={onBlur}
      required={required}
      disabled={disabled}
      placeholder={placeholder}
      helperText={helperEfetivo}
      error={error}
      size={size}
      fullWidth={fullWidth}
      sx={sx}
    />
  );
};

export default CampoTextoMultilinha;
