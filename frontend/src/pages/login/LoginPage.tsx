import React, { useState } from 'react';
import {
  Container,
  Paper,
  Box,
  Typography,
  Button,
  CircularProgress,
  Avatar,
  Link,
} from '@mui/material';
import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { CampoTexto } from '../../components/form';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { LABEL_EMAIL } from '../../constants/textos';
import { LIMITES_CAMPOS, mascaraEmail } from '../../utils/mascaras';
import { api } from '../../services/api';
import { obterPrimeiraRotaPermitida } from '../../enums/PermissaoEnum';
import { obterMensagemErroApi } from '../../utils/formatadores';
import logoDelta from '../../imagens/logo/logo_delta.png';

const PREFIXO_ERRO_CONFIRMACAO_PENDENTE = 'Cadastro pendente de confirmação de e-mail.';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [reenviandoConfirmacao, setReenviandoConfirmacao] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [podeReenviarConfirmacao, setPodeReenviarConfirmacao] = useState(false);
  const [feedbackReenvio, setFeedbackReenvio] = useState<{
    mensagem: string;
    severidade: SeveridadeAlertaEnum;
  } | null>(null);

  let rotaOrigem = '/inicio';
  const estadoRota = location.state as any;
  if (estadoRota && estadoRota.from && estadoRota.from.pathname) {
    rotaOrigem = estadoRota.from.pathname;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    setPodeReenviarConfirmacao(false);
    setFeedbackReenvio(null);

    if (!email || !senha) {
      setErro('Informe o e-mail e a senha.');
      return;
    }

    setLoading(true);
    try {
      const dadosLogin = await login(email, senha);
      const destino = estadoRota?.from?.pathname
        ? rotaOrigem
        : obterPrimeiraRotaPermitida(dadosLogin?.usuario);
      navigate(destino, { replace: true });
    } catch (err: any) {
      const mensagemApi: string | undefined = err.response?.data?.mensagem;
      if (mensagemApi) {
        setErro(mensagemApi);
        const pendenteComReenvio =
          mensagemApi.startsWith(PREFIXO_ERRO_CONFIRMACAO_PENDENTE) &&
          !mensagemApi.includes('Limite máximo');
        setPodeReenviarConfirmacao(pendenteComReenvio);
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

  const handleReenviarConfirmacao = async () => {
    if (!email || reenviandoConfirmacao) {
      return;
    }

    setReenviandoConfirmacao(true);
    setFeedbackReenvio(null);

    try {
      const res = await api.post('/auth/reenviar-confirmacao', { email });
      const dados = res.data?.dados as
        | { reenviosRealizados?: number; limiteReenvios?: number; reenviosRestantes?: number }
        | undefined;
      const restantes = dados?.reenviosRestantes ?? 0;

      if (restantes > 0) {
        setErro(null);
        setFeedbackReenvio({
          mensagem: `${res.data?.mensagem || 'E-mail de confirmação reenviado com sucesso.'} (Restam ${restantes} tentativa(s)).`,
          severidade: SeveridadeAlertaEnum.SUCCESS,
        });
      } else {
        setErro(null);
        setPodeReenviarConfirmacao(false);
        setFeedbackReenvio({
          mensagem: `${res.data?.mensagem || 'E-mail de confirmação reenviado com sucesso.'} Limite máximo de 3 reenvios atingido. Caso não receba, procure suporte com o administrador.`,
          severidade: SeveridadeAlertaEnum.WARNING,
        });
      }
    } catch (err: any) {
      const msgErro = obterMensagemErroApi(err, 'Não foi possível reenviar o e-mail de confirmação.');
      setFeedbackReenvio(null);
      setErro(msgErro);
      if (msgErro.includes('Limite máximo') || msgErro.includes('administrador')) {
        setPodeReenviarConfirmacao(false);
      }
    } finally {
      setReenviandoConfirmacao(false);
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
              <Box>
                <Typography variant="body2" component="span">
                  {erro}
                </Typography>
                {podeReenviarConfirmacao && (
                  <Box sx={{ mt: 0.75 }}>
                    <Link
                      component="button"
                      type="button"
                      underline="hover"
                      disabled={reenviandoConfirmacao}
                      onClick={handleReenviarConfirmacao}
                      sx={{
                        fontWeight: 700,
                        fontSize: '0.875rem',
                        textAlign: 'left',
                        cursor: reenviandoConfirmacao ? 'wait' : 'pointer',
                      }}
                    >
                      {reenviandoConfirmacao
                        ? 'Enviando novo e-mail de confirmação...'
                        : 'Não recebeu? Deseja enviar o e-mail novamente?'}
                    </Link>
                  </Box>
                )}
              </Box>
            </Alerta>
          </Render>

          <Render podeExibir={feedbackReenvio}>
            <Alerta
              severity={feedbackReenvio?.severidade || SeveridadeAlertaEnum.SUCCESS}
              sx={{ width: '100%', mb: 2 }}
            >
              <Box>
                <Typography variant="body2" component="span">
                  {feedbackReenvio?.mensagem}
                </Typography>
                {podeReenviarConfirmacao && (
                  <Box sx={{ mt: 0.75 }}>
                    <Link
                      component="button"
                      type="button"
                      underline="hover"
                      disabled={reenviandoConfirmacao}
                      onClick={handleReenviarConfirmacao}
                      sx={{
                        fontWeight: 700,
                        fontSize: '0.875rem',
                        textAlign: 'left',
                        cursor: reenviandoConfirmacao ? 'wait' : 'pointer',
                      }}
                    >
                      {reenviandoConfirmacao
                        ? 'Enviando novo e-mail de confirmação...'
                        : 'Não recebeu? Enviar o e-mail novamente'}
                    </Link>
                  </Box>
                )}
              </Box>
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
              disabled={loading || reenviandoConfirmacao}
              onChange={(val) => {
                setEmail(val);
                setPodeReenviarConfirmacao(false);
                setFeedbackReenvio(null);
              }}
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
              disabled={loading || reenviandoConfirmacao}
              onChange={(val) => setSenha(val)}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading || reenviandoConfirmacao}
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
