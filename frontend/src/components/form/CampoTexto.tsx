import React from 'react';
import { TextField, TextFieldProps, SxProps, Theme } from '@mui/material';
import { CampoVisualizacao } from '../common/CampoVisualizacao';

export interface CampoTextoProps {
  visualizando?: boolean;
  label: string;
  valor?: string | number | null;
  valorVisualizacao?: string | number | null;
  onChange?: (novoValor: string) => void;
  onBlur?: (valorAtual: string) => void;
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
  formatador?: (valor: string) => string;
  maxLength?: number;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  helperText?: React.ReactNode;
  error?: boolean;
  size?: 'small' | 'medium';
  type?: React.HTMLInputTypeAttribute;
  name?: string;
  id?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  margin?: TextFieldProps['margin'];
  fullWidth?: boolean;
  multiline?: boolean;
  rows?: number;
  slotProps?: TextFieldProps['slotProps'];
  sx?: SxProps<Theme>;
}

export const CampoTexto: React.FC<CampoTextoProps> = ({
  visualizando = false,
  label,
  valor,
  valorVisualizacao,
  onChange,
  onBlur,
  onKeyDown,
  formatador,
  maxLength,
  required = false,
  disabled = false,
  placeholder,
  helperText,
  error = false,
  size = 'medium',
  type = 'text',
  name,
  id,
  autoComplete,
  autoFocus = false,
  margin,
  fullWidth = true,
  multiline = false,
  rows,
  slotProps,
  sx,
}) => {
  if (visualizando) {
    let valorExibicao = valor;
    if (valorVisualizacao !== undefined) {
      valorExibicao = valorVisualizacao;
    }
    return <CampoVisualizacao label={label} valor={valorExibicao} />;
  }

  let valorInput: string | number = '';
  if (valor !== null && valor !== undefined) {
    valorInput = valor;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!onChange) {
      return;
    }
    let valorFinal = e.target.value;
    if (maxLength !== undefined && !formatador) {
      valorFinal = valorFinal.slice(0, maxLength);
    }
    if (formatador) {
      valorFinal = formatador(valorFinal);
    }
    onChange(valorFinal);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (onBlur) {
      onBlur(e.target.value);
    }
  };

  let slotPropsFinais: TextFieldProps['slotProps'] = slotProps;
  if (maxLength !== undefined) {
    const htmlInputAtual = (slotProps && typeof slotProps.htmlInput === 'object' && slotProps.htmlInput !== null)
      ? slotProps.htmlInput
      : {};
    slotPropsFinais = {
      ...slotProps,
      htmlInput: {
        ...htmlInputAtual,
        maxLength,
      },
    };
  }

  return (
    <TextField
      id={id}
      name={name}
      fullWidth={fullWidth}
      required={required}
      size={size}
      margin={margin}
      type={type}
      label={label}
      placeholder={placeholder}
      value={valorInput}
      disabled={disabled}
      error={error}
      helperText={helperText}
      autoComplete={autoComplete}
      autoFocus={autoFocus}
      multiline={multiline}
      rows={rows}
      slotProps={slotPropsFinais}
      onChange={handleChange}
      onBlur={handleBlur}
      onKeyDown={onKeyDown}
      sx={sx}
    />
  );
};

export default CampoTexto;
