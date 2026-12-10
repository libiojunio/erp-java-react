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
import { alterarSenhaUsuario } from '../../services/sistemaService';
import { obterMensagemErroApi } from '../../utils/formatadores';
import { LABEL_CANCELAR } from '../../constants/textos';
import { REQUISITOS_SENHA_FORTE, validarSenhaForte } from '../../utils/validacoes';

export interface DialogAlterarSenhaProps {
  open: boolean;
  usuarioId: number | string | null;
  usuarioNome?: string;
  usuarioEmail?: string;
  onClose: () => void;
  onSuccess: (mensagem: string) => void;
}

export const DialogAlterarSenha: React.FC<DialogAlterarSenhaProps> = ({
  open,
  usuarioId,
  usuarioNome,
  usuarioEmail,
  onClose,
  onSuccess,
}) => {
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarNovaSenha, setConfirmarNovaSenha] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setNovaSenha('');
      setConfirmarNovaSenha('');
      setErro(null);
    }
  }, [open, usuarioId]);

  const erroSenhaForte = novaSenha.length > 0 ? validarSenhaForte(novaSenha) : null;
  const senhaValida = validarSenhaForte(novaSenha) === null;
  const senhasDivergem = confirmarNovaSenha.length > 0 && novaSenha !== confirmarNovaSenha;
  const formularioValido = senhaValida && novaSenha === confirmarNovaSenha;

  const handleConfirmar = async () => {
    if (!usuarioId || !formularioValido) {
      return;
    }

    setErro(null);
    setSalvando(true);
    try {
      const mensagem = await alterarSenhaUsuario(usuarioId, novaSenha, confirmarNovaSenha);
      onSuccess(mensagem);
      onClose();
    } catch (err: any) {
      setErro(obterMensagemErroApi(err, 'Erro ao solicitar alteração de senha do usuário.'));
    } finally {
      setSalvando(false);
    }
  };

  let textoHelperNovaSenha: string = REQUISITOS_SENHA_FORTE;
  if (erroSenhaForte) {
    textoHelperNovaSenha = erroSenhaForte;
  }

  let textoHelperConfirmacao: string | undefined;
  if (senhasDivergem) {
    textoHelperConfirmacao = 'A confirmação não confere com a nova senha.';
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ fontWeight: 700 }}>
        Alterar Senha do Usuário
      </DialogTitle>
      <DialogContent>
        <Render podeExibir={usuarioNome}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            Defina uma nova senha de acesso para <strong>{usuarioNome}</strong>.
          </Typography>
        </Render>

        <Alerta severity={SeveridadeAlertaEnum.INFO} sx={{ mb: 2 }}>
          Será enviado um e-mail de confirmação para{' '}
          <strong>{usuarioEmail || 'o e-mail cadastrado'}</strong>. Para que a senha seja de fato
          alterada, o e-mail deverá ser confirmado.
        </Alerta>

        <Render podeExibir={erro}>
          <Alerta severity={SeveridadeAlertaEnum.ERROR} sx={{ mb: 2 }} onClose={() => setErro(null)}>
            {erro}
          </Alerta>
        </Render>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 0.5 }}>
          <CampoTexto
            required
            type="password"
            size="small"
            label="Nova Senha"
            valor={novaSenha}
            maxLength={100}
            error={Boolean(erroSenhaForte)}
            helperText={textoHelperNovaSenha}
            helperTextErro={Boolean(erroSenhaForte)}
            onChange={(val) => setNovaSenha(val)}
          />
          <CampoTexto
            required
            type="password"
            size="small"
            label="Confirmar Nova Senha"
            valor={confirmarNovaSenha}
            maxLength={100}
            error={senhasDivergem}
            helperText={textoHelperConfirmacao}
            helperTextErro={senhasDivergem}
            onChange={(val) => setConfirmarNovaSenha(val)}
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

export default DialogAlterarSenha;
