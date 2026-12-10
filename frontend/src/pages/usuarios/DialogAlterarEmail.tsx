import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  Typography,
  Box,
} from '@mui/material';
import { CampoTexto } from '../../components/form';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { alterarEmailUsuario } from '../../services/sistemaService';
import { obterMensagemErroApi } from '../../utils/formatadores';
import { LABEL_CANCELAR } from '../../constants/textos';
import { LIMITES_CAMPOS, mascaraEmail } from '../../utils/mascaras';

export interface DialogAlterarEmailProps {
  open: boolean;
  usuarioId: number | string | null;
  usuarioNome?: string;
  usuarioEmailAtual?: string;
  onClose: () => void;
  onSuccess: (mensagem: string, novoEmail: string) => void;
}

export const DialogAlterarEmail: React.FC<DialogAlterarEmailProps> = ({
  open,
  usuarioId,
  usuarioNome,
  usuarioEmailAtual,
  onClose,
  onSuccess,
}) => {
  const [novoEmail, setNovoEmail] = useState('');
  const [confirmarNovoEmail, setConfirmarNovoEmail] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setNovoEmail('');
      setConfirmarNovoEmail('');
      setErro(null);
    }
  }, [open, usuarioId]);

  const novoLimpo = novoEmail.trim().toLowerCase();
  const confirmarLimpo = confirmarNovoEmail.trim().toLowerCase();
  const atualLimpo = (usuarioEmailAtual || '').trim().toLowerCase();

  const formatoInvalido = novoLimpo.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(novoLimpo);
  const igualAoAtual = novoLimpo.length > 0 && novoLimpo === atualLimpo;
  const emailsDivergem = confirmarLimpo.length > 0 && novoLimpo !== confirmarLimpo;

  const formularioValido =
    novoLimpo.length > 0
    && !formatoInvalido
    && !igualAoAtual
    && novoLimpo === confirmarLimpo;

  const handleConfirmar = async () => {
    if (!usuarioId || !formularioValido) {
      return;
    }

    setErro(null);
    setSalvando(true);
    try {
      const mensagem = await alterarEmailUsuario(usuarioId, novoLimpo);
      onSuccess(mensagem, novoLimpo);
      onClose();
    } catch (err: any) {
      setErro(obterMensagemErroApi(err, 'Erro ao solicitar alteração de e-mail do usuário.'));
    } finally {
      setSalvando(false);
    }
  };

  let helperNovoEmail: string | undefined;
  if (formatoInvalido) {
    helperNovoEmail = 'Informe um endereço de e-mail válido.';
  } else if (igualAoAtual) {
    helperNovoEmail = 'O novo e-mail deve ser diferente do e-mail atual.';
  }

  let helperConfirmarEmail: string | undefined;
  if (emailsDivergem) {
    helperConfirmarEmail = 'A confirmação não confere com o novo e-mail informado.';
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ fontWeight: 700 }}>
        Alterar E-mail do Usuário
      </DialogTitle>
      <DialogContent>
        <Render podeExibir={usuarioNome}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            Solicite a alteração de e-mail de acesso para <strong>{usuarioNome}</strong>.
          </Typography>
        </Render>

        <Alerta severity={SeveridadeAlertaEnum.INFO} sx={{ mb: 2 }}>
          Será enviado um e-mail de confirmação para o e-mail atual/antigo{' '}
          <strong>{usuarioEmailAtual || '-'}</strong>. Para que a troca para o novo e-mail seja de
          fato efetivada, ela deverá ser confirmada pelo link enviado no e-mail antigo.
        </Alerta>

        <Render podeExibir={erro}>
          <Alerta severity={SeveridadeAlertaEnum.ERROR} sx={{ mb: 2 }} onClose={() => setErro(null)}>
            {erro}
          </Alerta>
        </Render>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 0.5 }}>
          <CampoTexto
            disabled
            size="small"
            label="E-mail Atual"
            valor={usuarioEmailAtual || ''}
          />
          <CampoTexto
            required
            size="small"
            label="Novo E-mail"
            valor={novoEmail}
            formatador={mascaraEmail}
            maxLength={LIMITES_CAMPOS.EMAIL}
            error={formatoInvalido || igualAoAtual}
            helperText={helperNovoEmail}
            helperTextErro={formatoInvalido || igualAoAtual}
            onChange={(val) => setNovoEmail(val)}
          />
          <CampoTexto
            required
            size="small"
            label="Confirmar Novo E-mail"
            valor={confirmarNovoEmail}
            formatador={mascaraEmail}
            maxLength={LIMITES_CAMPOS.EMAIL}
            error={emailsDivergem}
            helperText={helperConfirmarEmail}
            helperTextErro={emailsDivergem}
            onChange={(val) => setConfirmarNovoEmail(val)}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={salvando}>
          {LABEL_CANCELAR}
        </Button>
        <Button
          variant="contained"
          color="primary"
          disabled={salvando || !formularioValido}
          onClick={handleConfirmar}
        >
          {salvando ? <CircularProgress size={22} color="inherit" /> : 'Enviar Confirmação'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DialogAlterarEmail;
