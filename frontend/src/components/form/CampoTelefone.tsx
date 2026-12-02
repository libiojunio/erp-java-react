import React from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoTexto } from './CampoTexto';
import { LABEL_TELEFONE_WHATSAPP } from '../../constants/textos';
import { formatarTelefone } from '../../utils/documentos';

export interface CampoTelefoneProps {
  visualizando?: boolean;
  label?: string;
  valor?: string | null;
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
  onChange,
  required = false,
  disabled = false,
  size = 'medium',
  fullWidth = true,
  sx,
}) => {
  return (
    <CampoTexto
      visualizando={visualizando}
      label={label}
      valor={valor}
      formatador={formatarTelefone}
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
