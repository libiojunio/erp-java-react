import React, { useState } from 'react';
import {
  Container,
  Paper,
  Box,
  Typography,
  Button,
  CircularProgress,
  Avatar,
} from '@mui/material';
import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { CampoTexto } from '../../components/form';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { LABEL_EMAIL } from '../../constants/textos';
import { LIMITES_CAMPOS, mascaraEmail } from '../../utils/mascaras';
import logoDelta from '../../imagens/logo/logo_delta.png';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  let rotaOrigem = '/inicio';
  const estadoRota = location.state as any;
  if (estadoRota && estadoRota.from && estadoRota.from.pathname) {
    rotaOrigem = estadoRota.from.pathname;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (!email || !senha) {
      setErro('Informe o e-mail e a senha.');
      return;
    }

    setLoading(true);
    try {
      await login(email, senha);
      navigate(rotaOrigem, { replace: true });
    } catch (err: any) {
      if (err.response?.data?.mensagem) {
        setErro(err.response.data.mensagem);
      } else if (err.response?.status === 401) {
        setErro('E-mail ou senha inválidos.');
      } else if (err.code === 'ERR_NETWORK') {
        setErro('Não foi possível conectar ao backend. Verifique se a API está em execução.');
      } else {
        setErro('Ocorreu um erro ao realizar login. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  let conteudoBotaoEntrar: React.ReactNode = 'Entrar no Sistema';
  if (loading) {
    conteudoBotaoEntrar = <CircularProgress size={24} color="inherit" />;
  }

  return (
    <Container component="main" maxWidth="xs" sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', py: 2 }}>
      <Paper elevation={3} sx={{ p: { xs: 2.5, sm: 4 }, width: '100%', borderRadius: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Avatar
            src={logoDelta}
            alt="Delta Lubrificantes"
            sx={{
              m: 1,
              width: 64,
              height: 64,
              bgcolor: '#313297',
              '& img': {
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: 'scale(0.84)',
              },
            }}
          />
          <Typography component="h1" variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
            Delta Lubrificantes
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Acesse o sistema com suas credenciais
          </Typography>

          <Render podeExibir={erro}>
            <Alerta severity={SeveridadeAlertaEnum.ERROR} sx={{ width: '100%', mb: 2 }}>
              {erro}
            </Alerta>
          </Render>

          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
            <CampoTexto
              margin="normal"
              required
              id="email"
              label={LABEL_EMAIL}
              name="email"
              autoComplete="email"
              autoFocus
              valor={email}
              formatador={mascaraEmail}
              maxLength={LIMITES_CAMPOS.EMAIL}
              disabled={loading}
              onChange={(val) => setEmail(val)}
            />
            <CampoTexto
              margin="normal"
              required
              name="senha"
              label="Senha"
              type="password"
              id="senha"
              autoComplete="current-password"
              valor={senha}
              disabled={loading}
              onChange={(val) => setSenha(val)}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ mt: 3, mb: 1.5, py: 1.2 }}
            >
              {conteudoBotaoEntrar}
            </Button>
            <Button
              component={RouterLink}
              to="/"
              fullWidth
              variant="text"
              size="small"
              sx={{ textTransform: 'none' }}
            >
              Voltar para o site da Delta Lubrificantes
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};
