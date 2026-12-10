import { useCallback, useState } from 'react';
import { SeveridadeAlertaEnum } from '../enums/SeveridadeAlertaEnum';

export interface SnackbarState {
  open: boolean;
  message: string;
  severity: SeveridadeAlertaEnum;
}

export function useSnackbar() {
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: '',
    severity: SeveridadeAlertaEnum.SUCCESS,
  });

  const mostrarSnackbar = useCallback(
    (message: string, severity: SeveridadeAlertaEnum = SeveridadeAlertaEnum.SUCCESS) => {
      setSnackbar({
        open: true,
        message,
        severity,
      });
    },
    [],
  );

  const fecharSnackbar = useCallback(() => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  }, []);

  return {
    snackbar,
    setSnackbar,
    mostrarSnackbar,
    fecharSnackbar,
  };
}
