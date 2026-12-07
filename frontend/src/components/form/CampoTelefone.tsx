import React, { useState } from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoTexto } from './CampoTexto';
import { LABEL_TELEFONE_WHATSAPP } from '../../constants/textos';
import {
  LIMITES_CAMPOS,
  limparDigitos,
  mascaraCelular,
  mascaraTelefone,
  telefoneValido,
} from '../../utils/mascaras';

export interface CampoTelefoneProps {
  visualizando?: boolean;
  label?: string;
  valor?: string | null;
  somenteCelular?: boolean;
  minDigitos?: number;
  onChange?: (novoValor: string) => void;
  onBlur?: (valorAtual: string) => void;
  required?: boolean;
  disabled?: boolean;
  error?: boolean;
  helperText?: React.ReactNode;
  size?: 'small' | 'medium';
  fullWidth?: boolean;
  sx?: SxProps<Theme>;
}

export const CampoTelefone: React.FC<CampoTelefoneProps> = ({
  visualizando = false,
  label = LABEL_TELEFONE_WHATSAPP,
  valor,
  somenteCelular = false,
  minDigitos = LIMITES_CAMPOS.TELEFONE_MIN_DIGITOS,
  onChange,
  onBlur,
  required = false,
  disabled = false,
  error = false,
  helperText,
  size = 'medium',
  fullWidth = true,
  sx,
}) => {
  const [tocado, setTocado] = useState(false);

  let formatador = mascaraTelefone;
  let limite = LIMITES_CAMPOS.TELEFONE;
  const placeholder = '(00) 00000-0000';

  if (somenteCelular) {
    formatador = mascaraCelular;
    limite = LIMITES_CAMPOS.CELULAR;
  }

  const handleChange = (novoValor: string) => {
    if (limparDigitos(novoValor).length === 0) {
      setTocado(false);
    }
    if (onChange) {
      onChange(novoValor);
    }
  };

  const handleBlur = (valorAtual: string) => {
    setTocado(true);
    if (onBlur) {
      onBlur(valorAtual);
    }
  };

  const tamanhoInsuficiente = tocado && minDigitos > 0 && !telefoneValido(valor, minDigitos);
  let helperFinal = helperText;
  if (tamanhoInsuficiente) {
    helperFinal = `Informe pelo menos ${minDigitos} dígitos (DDD + número).`;
  }

  return (
    <CampoTexto
      visualizando={visualizando}
      label={label}
      valor={valor}
      formatador={formatador}
      maxLength={limite}
      placeholder={placeholder}
      onChange={handleChange}
      onBlur={handleBlur}
      required={required}
      disabled={disabled}
      error={Boolean(error || tamanhoInsuficiente)}
      helperText={helperFinal}
      size={size}
      fullWidth={fullWidth}
      sx={sx}
    />
  );
};

export default CampoTelefone;
