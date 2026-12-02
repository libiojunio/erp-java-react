import React from 'react';
import { Alert, AlertColor, SxProps, Theme } from '@mui/material';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { Render } from './Render';

export interface AlertaProps {
  rotulo?: React.ReactNode;
  texto?: React.ReactNode;
  children?: React.ReactNode;
  severity?: AlertColor;
  onClose?: () => void;
  sx?: SxProps<Theme>;
}

export const Alerta: React.FC<AlertaProps> = ({
  rotulo,
  texto,
  children,
  severity = SeveridadeAlertaEnum.INFO,
  onClose,
  sx,
}) => {
  let conteudoRotulo: React.ReactNode = null;
  if (rotulo) {
    if (typeof rotulo === 'string') {
      conteudoRotulo = `${rotulo} `;
    } else {
      conteudoRotulo = rotulo;
    }
  }

  return (
    <Alert severity={severity} onClose={onClose} sx={{ mb: 2.5, alignItems: 'center', ...sx }}>
      {conteudoRotulo}
      <Render podeExibir={texto}>
        <strong>{texto}</strong>
      </Render>
      {children}
    </Alert>
  );
};

export default Alerta;
