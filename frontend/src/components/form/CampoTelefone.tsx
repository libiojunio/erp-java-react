import React from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoTexto } from './CampoTexto';
import { LABEL_TELEFONE_WHATSAPP } from '../../constants/textos';
import { LIMITES_CAMPOS, mascaraCelular, mascaraTelefone } from '../../utils/mascaras';

export interface CampoTelefoneProps {
  visualizando?: boolean;
  label?: string;
  valor?: string | null;
  somenteCelular?: boolean;
  onChange?: (novoValor: string) => void;
  required?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium';
  fullWidth?: boolean;
  sx?: SxProps<Theme>;
}

export const CampoTelefone: React.FC<CampoTelefoneProps> = ({
  visualizando = false,
  label = LABEL_TELEFONE_WHATSAPP,
  valor,
  somenteCelular = false,
  onChange,
  required = false,
  disabled = false,
  size = 'medium',
  fullWidth = true,
  sx,
}) => {
  let formatador = mascaraTelefone;
  let limite = LIMITES_CAMPOS.TELEFONE;
  let placeholder = '(00) 00000-0000';

  if (somenteCelular) {
    formatador = mascaraCelular;
    limite = LIMITES_CAMPOS.CELULAR;
  }

  return (
    <CampoTexto
      visualizando={visualizando}
      label={label}
      valor={valor}
      formatador={formatador}
      maxLength={limite}
      placeholder={placeholder}
      onChange={onChange}
      required={required}
      disabled={disabled}
      size={size}
      fullWidth={fullWidth}
      sx={sx}
    />
  );
};

export default CampoTelefone;
