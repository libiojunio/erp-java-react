import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  ButtonProps,
} from '@mui/material';
import { LABEL_CANCELAR } from '../../constants/textos';

export interface DialogoConfirmacaoProps {
  open: boolean;
  titulo: string;
  conteudo: React.ReactNode;
  textoCancelar?: string;
  textoConfirmar: string;
  corConfirmar?: ButtonProps['color'];
  carregando?: boolean;
  onCancelar: () => void;
  onConfirmar: () => void;
}

export const DialogoConfirmacao: React.FC<DialogoConfirmacaoProps> = ({
  open,
  titulo,
  conteudo,
  textoCancelar = LABEL_CANCELAR,
  textoConfirmar,
  corConfirmar = 'primary',
  carregando = false,
  onCancelar,
  onConfirmar,
}) => {
  let conteudoBotaoConfirmar: React.ReactNode = textoConfirmar;
  if (carregando) {
    conteudoBotaoConfirmar = <CircularProgress size={24} color="inherit" />;
  }

  return (
    <Dialog open={open} onClose={onCancelar}>
      <DialogTitle sx={{ fontWeight: 700 }}>
        {titulo}
      </DialogTitle>
      <DialogContent>
        {conteudo}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onCancelar} disabled={carregando}>
          {textoCancelar}
        </Button>
        <Button
          variant="contained"
          color={corConfirmar}
          disabled={carregando}
          onClick={onConfirmar}
        >
          {conteudoBotaoConfirmar}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DialogoConfirmacao;
