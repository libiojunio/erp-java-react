import React from 'react';
import { Snackbar, Alert, Slide, SlideProps, AlertColor } from '@mui/material';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';

function SlideTransition(props: SlideProps) {
  return <Slide {...props} direction="left" />;
}

export interface NotificacaoSnackbarProps {
  open: boolean;
  message: string;
  severity?: AlertColor;
  autoHideDuration?: number;
  onClose: () => void;
}

export const NotificacaoSnackbar: React.FC<NotificacaoSnackbarProps> = ({
  open,
  message,
  severity = SeveridadeAlertaEnum.SUCCESS,
  autoHideDuration = 4000,
  onClose,
}) => {
  return (
    <Snackbar
      open={open}
      autoHideDuration={autoHideDuration}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      TransitionComponent={SlideTransition}
    >
      <Alert severity={severity} onClose={onClose} sx={{ width: '100%', boxShadow: 3 }}>
        {message}
      </Alert>
    </Snackbar>
  );
};

export default NotificacaoSnackbar;
