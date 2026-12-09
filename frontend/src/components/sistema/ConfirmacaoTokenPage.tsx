import React, { useEffect, useState } from 'react';
import {
  Container,
  Paper,
  Box,
  Typography,
  Button,
  CircularProgress,
} from '@mui/material';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { useSearchParams, Link as RouterLink } from 'react-router-dom';
import { ConfirmacaoCadastroResultado } from '../../types/sistema';
import { obterMensagemErroApi } from '../../utils/formatadores';

export interface ConfirmacaoTokenPageProps {
  mensagemCarregando: string;
  tituloSucesso: string;
  gerarMensagemSucesso: (dados: ConfirmacaoCadastroResultado) => React.ReactNode;
  mensagemErroPadrao: string;
  onConfirmarToken: (token: string) => Promise<ConfirmacaoCadastroResultado>;
}

export const ConfirmacaoTokenPage: React.FC<ConfirmacaoTokenPageProps> = ({
  mensagemCarregando,
  tituloSucesso,
  gerarMensagemSucesso,
  mensagemErroPadrao,
  onConfirmarToken,
}) => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [carregando, setCarregando] = useState(true);
  const [resultado, setResultado] = useState<ConfirmacaoCadastroResultado | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    if (!token.trim()) {
      setErro('Token de confirmação não informado na URL.');
      setCarregando(false);
      return;
    }

    setCarregando(true);
    setErro(null);

    onConfirmarToken(token.trim())
      .then((dados) => {
        if (ativo) {
          setResultado(dados);
        }
      })
      .catch((err: any) => {
        if (ativo) {
          setErro(obterMensagemErroApi(err, mensagemErroPadrao));
        }
      })
      .finally(() => {
        if (ativo) {
          setCarregando(false);
        }
      });

    return () => {
      ativo = false;
    };
  }, [token, onConfirmarToken, mensagemErroPadrao]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        p: 2,
      }}
    >
      <Container maxWidth="sm">
        <Paper elevation={3} sx={{ p: { xs: 3, sm: 4 }, borderRadius: 2, textAlign: 'center' }}>
          {carregando ? (
            <Box sx={{ py: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <CircularProgress size={44} />
              <Typography variant="body1" color="text.secondary">
                {mensagemCarregando}
              </Typography>
            </Box>
          ) : resultado ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <Box
                sx={{
                  bgcolor: 'success.main',
                  color: '#ffffff',
                  p: 1.5,
                  borderRadius: '50%',
                  display: 'flex',
                }}
              >
                <MarkEmailReadOutlinedIcon fontSize="large" />
              </Box>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {tituloSucesso}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {gerarMensagemSucesso(resultado)}
              </Typography>
              <Button
                component={RouterLink}
                to="/login"
                variant="contained"
                size="large"
                sx={{ mt: 1, fontWeight: 600 }}
              >
                Ir para o Login
              </Button>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <Box
                sx={{
                  bgcolor: 'error.main',
                  color: '#ffffff',
                  p: 1.5,
                  borderRadius: '50%',
                  display: 'flex',
                }}
              >
                <ErrorOutlineIcon fontSize="large" />
              </Box>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                Não foi possível confirmar
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {erro}
              </Typography>
              <Button
                component={RouterLink}
                to="/login"
                variant="outlined"
                size="large"
                sx={{ mt: 1 }}
              >
                Voltar para o Login
              </Button>
            </Box>
          )}
        </Paper>
      </Container>
    </Box>
  );
};

export default ConfirmacaoTokenPage;
