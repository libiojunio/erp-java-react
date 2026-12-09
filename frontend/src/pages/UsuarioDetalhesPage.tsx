import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  Button,
  Chip,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOpenOutlinedIcon from '@mui/icons-material/LockOpenOutlined';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import ForwardToInboxOutlinedIcon from '@mui/icons-material/ForwardToInboxOutlined';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import {
  obterUsuarioDadosIniciais,
  desbloquearAcessoUsuario,
  reenviarConfirmacaoUsuario,
  reenviarConfirmacaoAlteracaoSenhaUsuario,
  cancelarAlteracaoSenhaUsuario,
  reenviarConfirmacaoAlteracaoEmailUsuario,
  cancelarAlteracaoEmailUsuario,
  excluirUsuario,
} from '../services/sistemaService';
import { useAuth } from '../context/AuthContext';
import { Alerta } from '../components/common/Alerta';
import { Render } from '../components/common/Render';
import { DialogoConfirmacao } from '../components/common/DialogoConfirmacao';
import { NotificacaoSnackbar } from '../components/common/NotificacaoSnackbar';
import { BotoesFormularioDetalhes } from '../components/common/BotoesFormularioDetalhes';
import { DialogAlterarSenha } from '../components/sistema/DialogAlterarSenha';
import { DialogAlterarEmail } from '../components/sistema/DialogAlterarEmail';
import { DetalhesHeader } from '../components/layout/DetalhesHeader';
import { CampoSelect, CampoSelectMultiplo, CampoTexto } from '../components/form';
import { CampoVisualizacao } from '../components/common/CampoVisualizacao';
import { SituacaoEnum } from '../enums/SituacaoEnum';
import { SituacaoUsuarioEnum } from '../enums/SituacaoUsuarioEnum';
import { SeveridadeAlertaEnum } from '../enums/SeveridadeAlertaEnum';
import { obterMensagemErroApi, clonarObjeto } from '../utils/formatadores';
import { LIMITES_CAMPOS, mascaraEmail } from '../utils/mascaras';
import { REQUISITOS_SENHA_FORTE, validarSenhaForte } from '../utils/validacoes';

interface UsuarioFormState {
  nome: string;
  email: string;
  senha: string;
  confirmarSenha: string;
  perfisIds: string[];
  empresasIds: string[];
  empresaPadraoId: string;
  enviarEmailConfirmacao: boolean;
  versao?: number;
}

const formVazio: UsuarioFormState = {
  nome: '',
  email: '',
  senha: '',
  confirmarSenha: '',
  perfisIds: [],
  empresasIds: [],
  empresaPadraoId: '',
  enviarEmailConfirmacao: true,
};

export const UsuarioDetalhesPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { usuario: usuarioLogado } = useAuth();

  const isNovo = location.pathname.includes('/sistema/usuarios/novo');
  const isEdicao = location.pathname.includes('/sistema/usuarios/editar/');
  const isVisualizacao = !isNovo && !isEdicao;

  const [carregando, setCarregando] = useState(false);
  const [situacaoAtual, setSituacaoAtual] = useState<string>(SituacaoEnum.ATIVO);
  const [emailConfirmado, setEmailConfirmado] = useState<boolean>(false);
  const [alteracaoSenhaPendente, setAlteracaoSenhaPendente] = useState<boolean>(false);
  const [alteracaoEmailPendente, setAlteracaoEmailPendente] = useState<boolean>(false);
  const [emailPendente, setEmailPendente] = useState<string>('');
  const [avisoAlteracaoSenha, setAvisoAlteracaoSenha] = useState<string | null>(null);
  const [avisoAlteracaoEmail, setAvisoAlteracaoEmail] = useState<string | null>(null);
  const [formData, setFormData] = useState<UsuarioFormState>(formVazio);
  const [initialFormData, setInitialFormData] = useState<UsuarioFormState | null>(null);
  const [formErro, setFormErro] = useState<string | null>(null);
  const [confirmInativarOpen, setConfirmInativarOpen] = useState(false);
  const [confirmDesbloquearOpen, setConfirmDesbloquearOpen] = useState(false);
  const [confirmExcluirOpen, setConfirmExcluirOpen] = useState(false);
  const [cancelarSolicitacaoTipo, setCancelarSolicitacaoTipo] = useState<'SENHA' | 'EMAIL' | null>(null);
  const [alterarSenhaOpen, setAlterarSenhaOpen] = useState(false);
  const [alterarEmailOpen, setAlterarEmailOpen] = useState(false);

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: SeveridadeAlertaEnum;
  }>({
    open: false,
    message: '',
    severity: SeveridadeAlertaEnum.SUCCESS,
  });

  const { data: dadosIniciais } = useQuery({
    queryKey: ['usuarios', 'dadosIniciais'],
    queryFn: obterUsuarioDadosIniciais,
  });

  const { data: usuarioCarregado, isLoading: carregandoQuery } = useQuery({
    queryKey: ['usuario', id],
    queryFn: async () => {
      if (!id || isNovo) {
        return null;
      }
      const res = await api.get(`/usuarios/${id}`);
      return res.data?.dados;
    },
    enabled: !isNovo && Boolean(id),
  });

  useEffect(() => {
    if (isNovo) {
      setFormData(clonarObjeto(formVazio));
      setInitialFormData(null);
      setSituacaoAtual(SituacaoEnum.ATIVO);
      setEmailConfirmado(false);
      setAlteracaoSenhaPendente(false);
      setAlteracaoEmailPendente(false);
      setEmailPendente('');
      setAvisoAlteracaoSenha(null);
      setAvisoAlteracaoEmail(null);
      return;
    }

    if (usuarioCarregado) {
      const perfisIds = Array.isArray(usuarioCarregado.perfisIds)
        ? usuarioCarregado.perfisIds.map((item: number) => String(item))
        : [];
      const empresasIds = Array.isArray(usuarioCarregado.empresasIds)
        ? usuarioCarregado.empresasIds.map((item: number) => String(item))
        : [];
      const carregado: UsuarioFormState = {
        nome: usuarioCarregado.nome || '',
        email: usuarioCarregado.email || '',
        senha: '',
        confirmarSenha: '',
        perfisIds,
        empresasIds,
        empresaPadraoId: usuarioCarregado.empresaPadraoId ? String(usuarioCarregado.empresaPadraoId) : '',
        enviarEmailConfirmacao: true,
        versao: usuarioCarregado.versao,
      };
      setFormData(carregado);
      setInitialFormData(clonarObjeto(carregado));
      setSituacaoAtual(usuarioCarregado.situacao || SituacaoEnum.ATIVO);
      setEmailConfirmado(Boolean(usuarioCarregado.emailConfirmado));
      setAlteracaoSenhaPendente(Boolean(usuarioCarregado.alteracaoSenhaPendente));
      setAlteracaoEmailPendente(Boolean(usuarioCarregado.alteracaoEmailPendente));
      setEmailPendente(usuarioCarregado.emailPendente || '');
    }
  }, [isNovo, usuarioCarregado]);

  useEffect(() => {
    setCarregando(carregandoQuery);
  }, [carregandoQuery]);

  const opcoesPerfis = dadosIniciais?.perfis || [];
  const opcoesTodasEmpresas = dadosIniciais?.empresas || [];

  const opcoesEmpresasSelecionadas = useMemo(() => {
    return opcoesTodasEmpresas.filter((opt) => formData.empresasIds.includes(String(opt.valor)));
  }, [opcoesTodasEmpresas, formData.empresasIds]);

  const isModified = useMemo(() => {
    if (!initialFormData) {
      return false;
    }
    return JSON.stringify(formData) !== JSON.stringify(initialFormData);
  }, [formData, initialFormData]);

  const ehProprioUsuario = Boolean(
    usuarioLogado?.id && id && String(usuarioLogado.id) === String(id),
  );

  const erroSenhaForte = isNovo && formData.senha.length > 0 ? validarSenhaForte(formData.senha) : null;
  const senhaForteValida = validarSenhaForte(formData.senha) === null;
  const senhasDivergem = isNovo && formData.confirmarSenha.length > 0 && formData.senha !== formData.confirmarSenha;

  const camposBasicosValidos = Boolean(
    formData.nome.trim().length > 0
    && formData.email.trim().length > 0
    && formData.perfisIds.length > 0
    && formData.empresasIds.length > 0,
  );

  const senhaNovaValida = !isNovo || (senhaForteValida && formData.senha === formData.confirmarSenha);
  const formularioValido = camposBasicosValidos && senhaNovaValida;

  const salvarMutation = useMutation({
    mutationFn: async () => {
      const empresasIdsNum = formData.empresasIds.map((val) => Number(val));
      let empresaPadraoIdNum: number | undefined;
      if (formData.empresaPadraoId && formData.empresasIds.includes(formData.empresaPadraoId)) {
        empresaPadraoIdNum = Number(formData.empresaPadraoId);
      } else if (empresasIdsNum.length > 0) {
        empresaPadraoIdNum = empresasIdsNum[0];
      }

      const payload: Record<string, any> = {
        nome: formData.nome.trim(),
        email: formData.email.trim().toLowerCase(),
        perfisIds: formData.perfisIds.map((val) => Number(val)),
        empresasIds: empresasIdsNum,
        empresaPadraoId: empresaPadraoIdNum,
        enviarEmailConfirmacao: formData.enviarEmailConfirmacao,
        versao: formData.versao,
      };

      if (isNovo) {
        payload.senha = formData.senha;
        const res = await api.post('/usuarios', payload);
        return res.data;
      }

      const res = await api.put(`/usuarios/${id}`, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['usuario'] });
      queryClient.invalidateQueries({ queryKey: ['/usuarios'] });
      const salvoId = data.dados?.id || id;

      let mensagemPadrao = 'Usuário atualizado com sucesso!';
      if (isNovo) {
        mensagemPadrao = 'Usuário cadastrado com sucesso!';
      }

      setSnackbar({
        open: true,
        message: data.mensagem || mensagemPadrao,
        severity: SeveridadeAlertaEnum.SUCCESS,
      });

      navigate(`/sistema/usuarios/visualizar/${salvoId}`, { replace: true });
    },
    onError: (err: any) => {
      setFormErro(obterMensagemErroApi(err, 'Erro ao salvar o usuário.'));
    },
  });

  const situacaoMutation = useMutation({
    mutationFn: async ({ novoStatus }: { novoStatus: string }) => {
      const res = await api.patch(`/usuarios/${id}/situacao`, { situacao: novoStatus });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['usuario'] });
      queryClient.invalidateQueries({ queryKey: ['/usuarios'] });
      setConfirmInativarOpen(false);

      let novoStatus = SituacaoEnum.ATIVO;
      if (situacaoAtual === SituacaoEnum.ATIVO) {
        novoStatus = SituacaoEnum.INATIVO;
      }
      setSituacaoAtual(novoStatus);

      setSnackbar({
        open: true,
        message: data.mensagem || 'Situação alterada com sucesso!',
        severity: SeveridadeAlertaEnum.SUCCESS,
      });
      voltarParaVisualizacaoSeEditando();
    },
    onError: (err: any) => {
      setConfirmInativarOpen(false);
      setSnackbar({
        open: true,
        message: obterMensagemErroApi(err, 'Erro ao alterar situação do usuário.'),
        severity: SeveridadeAlertaEnum.ERROR,
      });
    },
  });

  const voltarParaVisualizacaoSeEditando = () => {
    if (id && !isVisualizacao) {
      navigate(`/sistema/usuarios/visualizar/${id}`, { replace: true });
    }
  };

  const tratarErroEnvioEmail = (err: any, fallback: string) => {
    const mensagem = obterMensagemErroApi(err, fallback);
    setFormErro(mensagem);
    setSnackbar({
      open: true,
      message: mensagem,
      severity: SeveridadeAlertaEnum.ERROR,
    });
  };

  const reenviarConfirmacaoMutation = useMutation({
    mutationFn: async () => {
      if (!id) {
        return;
      }
      await reenviarConfirmacaoUsuario(id);
    },
    onSuccess: () => {
      setFormErro(null);
      setSnackbar({
        open: true,
        message: 'E-mail de confirmação reenviado com sucesso!',
        severity: SeveridadeAlertaEnum.SUCCESS,
      });
      voltarParaVisualizacaoSeEditando();
    },
    onError: (err: any) => tratarErroEnvioEmail(err, 'Erro ao reenviar e-mail de confirmação.'),
  });

  const reenviarAlteracaoSenhaMutation = useMutation({
    mutationFn: async () => {
      if (!id) {
        return '';
      }
      return reenviarConfirmacaoAlteracaoSenhaUsuario(id);
    },
    onSuccess: (mensagem) => {
      setFormErro(null);
      if (mensagem) {
        setAvisoAlteracaoSenha(mensagem);
      }
      setSnackbar({
        open: true,
        message: mensagem || 'E-mail de confirmação de alteração de senha reenviado!',
        severity: SeveridadeAlertaEnum.INFO,
      });
      voltarParaVisualizacaoSeEditando();
    },
    onError: (err: any) =>
      tratarErroEnvioEmail(err, 'Erro ao reenviar e-mail de alteração de senha.'),
  });

  const reenviarAlteracaoEmailMutation = useMutation({
    mutationFn: async () => {
      if (!id) {
        return '';
      }
      return reenviarConfirmacaoAlteracaoEmailUsuario(id);
    },
    onSuccess: (mensagem) => {
      setFormErro(null);
      if (mensagem) {
        setAvisoAlteracaoEmail(mensagem);
      }
      setSnackbar({
        open: true,
        message: mensagem || 'E-mail de confirmação de alteração de e-mail reenviado!',
        severity: SeveridadeAlertaEnum.INFO,
      });
      voltarParaVisualizacaoSeEditando();
    },
    onError: (err: any) =>
      tratarErroEnvioEmail(err, 'Erro ao reenviar e-mail de alteração de e-mail.'),
  });

  const cancelarSolicitacaoMutation = useMutation({
    mutationFn: async (tipo: 'SENHA' | 'EMAIL') => {
      if (!id) {
        return '';
      }
      if (tipo === 'SENHA') {
        return cancelarAlteracaoSenhaUsuario(id);
      }
      return cancelarAlteracaoEmailUsuario(id);
    },
    onSuccess: (mensagem, tipo) => {
      setCancelarSolicitacaoTipo(null);
      setFormErro(null);
      if (tipo === 'SENHA') {
        setAlteracaoSenhaPendente(false);
        setAvisoAlteracaoSenha(null);
      } else {
        setAlteracaoEmailPendente(false);
        setEmailPendente('');
        setAvisoAlteracaoEmail(null);
      }
      queryClient.invalidateQueries({ queryKey: ['usuario', id] });
      setSnackbar({
        open: true,
        message: mensagem || 'Solicitação cancelada com sucesso.',
        severity: SeveridadeAlertaEnum.SUCCESS,
      });
      voltarParaVisualizacaoSeEditando();
    },
    onError: (err: any) => {
      setCancelarSolicitacaoTipo(null);
      tratarErroEnvioEmail(err, 'Erro ao cancelar a solicitação pendente.');
    },
  });

  const desbloquearMutation = useMutation({
    mutationFn: async () => {
      if (!id) {
        return '';
      }
      return desbloquearAcessoUsuario(id);
    },
    onSuccess: (mensagem) => {
      setConfirmDesbloquearOpen(false);
      setFormErro(null);
      setSituacaoAtual(SituacaoUsuarioEnum.ATIVO);
      queryClient.invalidateQueries({ queryKey: ['usuario', id] });
      queryClient.invalidateQueries({ queryKey: ['/usuarios'] });
      setSnackbar({
        open: true,
        message: mensagem || 'Acesso do usuário desbloqueado com sucesso!',
        severity: SeveridadeAlertaEnum.SUCCESS,
      });
      voltarParaVisualizacaoSeEditando();
    },
    onError: (err: any) => {
      setConfirmDesbloquearOpen(false);
      tratarErroEnvioEmail(err, 'Erro ao desbloquear acesso do usuário.');
    },
  });

  const excluirMutation = useMutation({
    mutationFn: async () => {
      if (!id) {
        return;
      }
      await excluirUsuario(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usuario'] });
      queryClient.invalidateQueries({ queryKey: ['/usuarios'] });
      setConfirmExcluirOpen(false);
      navigate('/sistema/usuarios', { replace: true });
    },
    onError: (err: any) => {
      setConfirmExcluirOpen(false);
      setSnackbar({
        open: true,
        message: obterMensagemErroApi(err, 'Erro ao excluir o usuário.'),
        severity: SeveridadeAlertaEnum.ERROR,
      });
    },
  });

  if (carregando) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
        <CircularProgress />
      </Box>
    );
  }

  let tituloPagina = 'Novo Cadastro de Usuário';
  let subtituloPagina = 'Preencha os campos para cadastrar um novo usuário e enviar confirmação por e-mail';
  if (isVisualizacao) {
    tituloPagina = `Visualizando: ${formData.nome || `Usuário #${id}`}`;
    subtituloPagina = 'Ficha cadastral do usuário e permissões';
  } else if (isEdicao) {
    tituloPagina = `Alterando: ${formData.nome || `Usuário #${id}`}`;
    subtituloPagina = 'Atualização dos dados, perfis e empresas do usuário';
  }

  let desabilitarSalvar = salvarMutation.isPending || !formularioValido;
  if (isEdicao && !isModified) {
    desabilitarSalvar = true;
  }

  const handleCancelar = () => {
    if (isEdicao && id) {
      navigate(`/sistema/usuarios/visualizar/${id}`, { replace: true });
      return;
    }
    navigate('/sistema/usuarios');
  };

  let acaoDialogoSituacao = 'reativar';
  let novoStatusDialogo: string = SituacaoEnum.ATIVO;
  if (situacaoAtual === SituacaoEnum.ATIVO) {
    acaoDialogoSituacao = 'inativar';
    novoStatusDialogo = SituacaoEnum.INATIVO;
  }

  let textoConfirmarSituacao = 'Confirmar Reativação';
  let corBotaoDialogoSituacao: 'error' | 'success' = 'success';
  if (situacaoAtual === SituacaoEnum.ATIVO) {
    textoConfirmarSituacao = 'Confirmar Inativação';
    corBotaoDialogoSituacao = 'error';
  }

  let helperSenha: string = REQUISITOS_SENHA_FORTE;
  if (erroSenhaForte) {
    helperSenha = erroSenhaForte;
  }

  let helperConfirmarSenha: string | undefined;
  if (senhasDivergem) {
    helperConfirmarSenha = 'A confirmação não confere com a senha informada.';
  }

  return (
    <Box>
      <DetalhesHeader
        titulo={tituloPagina}
        subtitulo={subtituloPagina}
        situacao={situacaoAtual}
        exibirSituacao={!isNovo}
        voltarPara="/sistema/usuarios"
        onVoltar={() => navigate('/sistema/usuarios')}
        acoes={
          <>
            <Render podeExibir={!isNovo && !emailConfirmado}>
              <Button
                variant="outlined"
                color="warning"
                startIcon={<MarkEmailReadOutlinedIcon />}
                disabled={reenviarConfirmacaoMutation.isPending}
                onClick={() => {
                  setFormErro(null);
                  reenviarConfirmacaoMutation.mutate();
                }}
              >
                Reenviar Confirmação
              </Button>
            </Render>
            <Render podeExibir={!isNovo && alteracaoSenhaPendente}>
              <Button
                variant="outlined"
                color="warning"
                startIcon={<ForwardToInboxOutlinedIcon />}
                disabled={reenviarAlteracaoSenhaMutation.isPending}
                onClick={() => {
                  setFormErro(null);
                  reenviarAlteracaoSenhaMutation.mutate();
                }}
              >
                Reenviar Troca de Senha
              </Button>
              <Button
                variant="outlined"
                color="error"
                startIcon={<CancelOutlinedIcon />}
                disabled={cancelarSolicitacaoMutation.isPending}
                onClick={() => setCancelarSolicitacaoTipo('SENHA')}
              >
                Cancelar Troca de Senha
              </Button>
            </Render>
            <Render podeExibir={!isNovo && alteracaoEmailPendente}>
              <Button
                variant="outlined"
                color="warning"
                startIcon={<ForwardToInboxOutlinedIcon />}
                disabled={reenviarAlteracaoEmailMutation.isPending}
                onClick={() => {
                  setFormErro(null);
                  reenviarAlteracaoEmailMutation.mutate();
                }}
              >
                Reenviar Troca de E-mail
              </Button>
              <Button
                variant="outlined"
                color="error"
                startIcon={<CancelOutlinedIcon />}
                disabled={cancelarSolicitacaoMutation.isPending}
                onClick={() => setCancelarSolicitacaoTipo('EMAIL')}
              >
                Cancelar Troca de E-mail
              </Button>
            </Render>
            <Render podeExibir={!isNovo}>
              <Button
                variant="outlined"
                color="primary"
                startIcon={<EmailOutlinedIcon />}
                onClick={() => setAlterarEmailOpen(true)}
              >
                Alterar E-mail
              </Button>
            </Render>
            <Render podeExibir={!isNovo}>
              <Button
                variant="outlined"
                color="primary"
                startIcon={<KeyOutlinedIcon />}
                onClick={() => setAlterarSenhaOpen(true)}
              >
                Alterar Senha
              </Button>
            </Render>
            <Render podeExibir={!isNovo && situacaoAtual === SituacaoUsuarioEnum.BLOQUEADO}>
              <Button
                variant="contained"
                color="success"
                startIcon={<LockOpenOutlinedIcon />}
                disabled={desbloquearMutation.isPending}
                onClick={() => setConfirmDesbloquearOpen(true)}
              >
                Desbloquear Acesso
              </Button>
            </Render>
            <Render podeExibir={isVisualizacao && !ehProprioUsuario}>
              <Button
                variant="outlined"
                color="error"
                startIcon={<DeleteOutlineIcon />}
                onClick={() => setConfirmExcluirOpen(true)}
              >
                Excluir
              </Button>
            </Render>
            <BotoesFormularioDetalhes
              isVisualizacao={isVisualizacao}
              isEdicao={isEdicao}
              isNovo={isNovo}
              situacao={situacaoAtual}
              textoInativar="Inativar"
              textoReativar="Reativar"
              textoSalvar="Salvar Usuário"
              exibirBotaoSituacao={situacaoAtual !== SituacaoUsuarioEnum.BLOQUEADO}
              salvando={salvarMutation.isPending}
              desabilitarSalvar={desabilitarSalvar}
              onAbrirDialogoSituacao={() => setConfirmInativarOpen(true)}
              toIrParaEdicao={`/sistema/usuarios/editar/${id}`}
              onIrParaEdicao={() => navigate(`/sistema/usuarios/editar/${id}`, { replace: true })}
              onCancelar={handleCancelar}
              onSalvar={() => {
                setFormErro(null);
                salvarMutation.mutate();
              }}
            />
          </>
        }
      />

      <Render podeExibir={!isNovo && situacaoAtual === SituacaoUsuarioEnum.BLOQUEADO}>
        <Alerta severity={SeveridadeAlertaEnum.ERROR} sx={{ mb: 3 }}>
          Acesso bloqueado! Este usuário atingiu o limite máximo de 5 tentativas inválidas de senha (ou teve o acesso bloqueado) e somente um administrador pode liberá-lo clicando em <strong>Desbloquear Acesso</strong>.
        </Alerta>
      </Render>

      <Render podeExibir={formErro}>
        <Alerta severity={SeveridadeAlertaEnum.ERROR} sx={{ mb: 3 }} onClose={() => setFormErro(null)}>
          {formErro}
        </Alerta>
      </Render>

      <Render podeExibir={avisoAlteracaoSenha}>
        <Alerta severity={SeveridadeAlertaEnum.INFO} sx={{ mb: 3 }} onClose={() => setAvisoAlteracaoSenha(null)}>
          {avisoAlteracaoSenha}
        </Alerta>
      </Render>

      <Render podeExibir={!isNovo && alteracaoSenhaPendente && !avisoAlteracaoSenha}>
        <Alerta severity={SeveridadeAlertaEnum.WARNING} sx={{ mb: 3 }}>
          Há uma alteração de senha pendente para <strong>{formData.email}</strong>. Para que a nova senha seja efetivada, é necessário confirmar pelo link enviado no e-mail cadastrado.
        </Alerta>
      </Render>

      <Render podeExibir={avisoAlteracaoEmail}>
        <Alerta severity={SeveridadeAlertaEnum.INFO} sx={{ mb: 3 }} onClose={() => setAvisoAlteracaoEmail(null)}>
          {avisoAlteracaoEmail}
        </Alerta>
      </Render>

      <Render podeExibir={!isNovo && alteracaoEmailPendente && !avisoAlteracaoEmail}>
        <Alerta severity={SeveridadeAlertaEnum.WARNING} sx={{ mb: 3 }}>
          Há uma solicitação de alteração de e-mail para <strong>{emailPendente}</strong> aguardando confirmação no e-mail atual (<strong>{formData.email}</strong>).
        </Alerta>
      </Render>

      <Paper elevation={1} sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
            Dados do Usuário
          </Typography>
          <Render podeExibir={!isNovo}>
            <Chip
              size="small"
              label={emailConfirmado ? 'E-mail Confirmado' : 'Confirmação de E-mail Pendente'}
              color={emailConfirmado ? 'success' : 'warning'}
              sx={{ fontWeight: 600 }}
            />
          </Render>
        </Box>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              required
              visualizando={isVisualizacao}
              label="Nome Completo"
              valor={formData.nome}
              maxLength={LIMITES_CAMPOS.NOME_USUARIO}
              onChange={(val) => setFormData((prev) => ({ ...prev, nome: val }))}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              required
              visualizando={isVisualizacao}
              disabled={isEdicao}
              label={!isNovo && alteracaoEmailPendente ? 'E-mail de Acesso (Aguardando Confirmação)' : 'E-mail de Acesso'}
              valor={!isNovo && alteracaoEmailPendente && emailPendente ? emailPendente : formData.email}
              formatador={mascaraEmail}
              maxLength={LIMITES_CAMPOS.EMAIL}
              helperText={
                isEdicao
                  ? (!isNovo && alteracaoEmailPendente
                      ? 'Troca pendente. O e-mail antigo permanecerá ativo até a confirmação.'
                      : 'Para trocar o e-mail, utilize o botão Alterar E-mail.')
                  : undefined
              }
              onChange={(val) => setFormData((prev) => ({ ...prev, email: val }))}
            />
          </Grid>

          <Render podeExibir={!isNovo && alteracaoEmailPendente}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <CampoTexto
                visualizando={isVisualizacao}
                disabled={isEdicao}
                label="E-mail Antigo"
                valor={formData.email}
                helperText={
                  isEdicao
                    ? 'Aguardando confirmação enviada para este endereço. Será removido após confirmar.'
                    : undefined
                }
              />
            </Grid>
          </Render>

          <Render podeExibir={isNovo}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <CampoTexto
                required
                type="password"
                label="Senha Inicial"
                valor={formData.senha}
                maxLength={100}
                error={Boolean(erroSenhaForte)}
                helperText={helperSenha}
                helperTextErro={Boolean(erroSenhaForte)}
                onChange={(val) => setFormData((prev) => ({ ...prev, senha: val }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <CampoTexto
                required
                type="password"
                label="Confirmar Senha"
                valor={formData.confirmarSenha}
                maxLength={100}
                error={senhasDivergem}
                helperText={helperConfirmarSenha}
                helperTextErro={senhasDivergem}
                onChange={(val) => setFormData((prev) => ({ ...prev, confirmarSenha: val }))}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.enviarEmailConfirmacao}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, enviarEmailConfirmacao: e.target.checked }))
                    }
                  />
                }
                label="Enviar e-mail de confirmação de cadastro ao usuário (recomendado)"
              />
            </Grid>
          </Render>
        </Grid>
      </Paper>

      <Paper elevation={1} sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: 'primary.main' }}>
          Perfis de Acesso e Empresas Vinculadas
        </Typography>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoSelectMultiplo
              required
              visualizando={isVisualizacao}
              label="Perfis de Acesso"
              valor={formData.perfisIds}
              opcoes={opcoesPerfis}
              rotaPesquisa="/sistema/perfis"
              textoLinkPesquisa="Abrir tela de perfis"
              tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de perfis"
              onChange={(vals) => setFormData((prev) => ({ ...prev, perfisIds: vals }))}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoSelectMultiplo
              required
              visualizando={isVisualizacao}
              label="Empresas Vinculadas"
              valor={formData.empresasIds}
              opcoes={opcoesTodasEmpresas}
              rotaPesquisa="/empresas"
              textoLinkPesquisa="Abrir tela de empresas"
              tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de empresas"
              onChange={(vals) => {
                setFormData((prev) => {
                  let empresaPadraoAtual = prev.empresaPadraoId;
                  if (!vals.includes(empresaPadraoAtual)) {
                    empresaPadraoAtual = vals.length > 0 ? vals[0] : '';
                  }
                  return {
                    ...prev,
                    empresasIds: vals,
                    empresaPadraoId: empresaPadraoAtual,
                  };
                });
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            {isVisualizacao ? (
              <CampoVisualizacao
                label="Empresa Padrão"
                valor={
                  opcoesEmpresasSelecionadas.find(
                    (opt) => String(opt.valor) === formData.empresaPadraoId,
                  )?.descricao || '-'
                }
              />
            ) : (
              <CampoSelect
                label="Empresa Padrão"
                valor={formData.empresaPadraoId}
                opcoes={opcoesEmpresasSelecionadas}
                disabled={opcoesEmpresasSelecionadas.length === 0}
                helperText={
                  opcoesEmpresasSelecionadas.length === 0
                    ? 'Selecione ao menos uma empresa vinculada acima.'
                    : undefined
                }
                helperTextErro={opcoesEmpresasSelecionadas.length === 0}
                onChange={(val) => setFormData((prev) => ({ ...prev, empresaPadraoId: val }))}
              />
            )}
          </Grid>
        </Grid>
      </Paper>

      <DialogAlterarSenha
        open={alterarSenhaOpen}
        usuarioId={id || null}
        usuarioNome={formData.nome}
        usuarioEmail={formData.email}
        onClose={() => setAlterarSenhaOpen(false)}
        onSuccess={(mensagem) => {
          setAlteracaoSenhaPendente(true);
          setAvisoAlteracaoSenha(mensagem);
          queryClient.invalidateQueries({ queryKey: ['usuario', id] });
          setSnackbar({
            open: true,
            message: mensagem,
            severity: SeveridadeAlertaEnum.INFO,
          });
          voltarParaVisualizacaoSeEditando();
        }}
      />

      <DialogAlterarEmail
        open={alterarEmailOpen}
        usuarioId={id || null}
        usuarioNome={formData.nome}
        usuarioEmailAtual={formData.email}
        onClose={() => setAlterarEmailOpen(false)}
        onSuccess={(mensagem, novoEmailInformado) => {
          setAlteracaoEmailPendente(true);
          setEmailPendente(novoEmailInformado);
          setAvisoAlteracaoEmail(mensagem);
          queryClient.invalidateQueries({ queryKey: ['usuario', id] });
          setSnackbar({
            open: true,
            message: mensagem,
            severity: SeveridadeAlertaEnum.INFO,
          });
          voltarParaVisualizacaoSeEditando();
        }}
      />

      <DialogoConfirmacao
        open={confirmInativarOpen}
        titulo={situacaoAtual === SituacaoEnum.ATIVO ? 'Inativar Usuário' : 'Reativar Usuário'}
        conteudo={
          <>
            Deseja realmente <strong>{acaoDialogoSituacao}</strong> o usuário{' '}
            <strong>{formData.nome}</strong>?
          </>
        }
        textoConfirmar={textoConfirmarSituacao}
        corConfirmar={corBotaoDialogoSituacao}
        carregando={situacaoMutation.isPending}
        onCancelar={() => setConfirmInativarOpen(false)}
        onConfirmar={() => situacaoMutation.mutate({ novoStatus: novoStatusDialogo })}
      />

      <DialogoConfirmacao
        open={confirmDesbloquearOpen}
        titulo="Desbloquear Acesso do Usuário"
        conteudo={
          <>
            Deseja realmente desbloquear o acesso de{' '}
            <strong>{formData.nome}</strong> ({formData.email}) e zerar as tentativas de login inválidas?
          </>
        }
        textoConfirmar="Confirmar Desbloqueio"
        corConfirmar="success"
        carregando={desbloquearMutation.isPending}
        onCancelar={() => setConfirmDesbloquearOpen(false)}
        onConfirmar={() => desbloquearMutation.mutate()}
      />

      <DialogoConfirmacao
        open={cancelarSolicitacaoTipo !== null}
        titulo={
          cancelarSolicitacaoTipo === 'SENHA'
            ? 'Cancelar Troca de Senha'
            : 'Cancelar Troca de E-mail'
        }
        conteudo={
          cancelarSolicitacaoTipo === 'SENHA' ? (
            <>
              Deseja realmente cancelar a solicitação pendente de alteração de senha para{' '}
              <strong>{formData.nome}</strong>? A senha atual continuará valendo e o link anterior será invalidado.
            </>
          ) : (
            <>
              Deseja realmente cancelar a solicitação pendente de troca de e-mail para{' '}
              <strong>{emailPendente}</strong>? O e-mail atual (<strong>{formData.email}</strong>) será mantido e o link anterior será invalidado.
            </>
          )
        }
        textoConfirmar="Confirmar Cancelamento"
        corConfirmar="error"
        carregando={cancelarSolicitacaoMutation.isPending}
        onCancelar={() => setCancelarSolicitacaoTipo(null)}
        onConfirmar={() => {
          if (cancelarSolicitacaoTipo) {
            cancelarSolicitacaoMutation.mutate(cancelarSolicitacaoTipo);
          }
        }}
      />

      <DialogoConfirmacao
        open={confirmExcluirOpen}
        titulo="Excluir Usuário"
        conteudo={
          <>
            Deseja realmente excluir permanentemente o usuário{' '}
            <strong>{formData.nome}</strong> ({formData.email})? Esta ação não poderá ser desfeita.
          </>
        }
        textoConfirmar="Confirmar Exclusão"
        corConfirmar="error"
        carregando={excluirMutation.isPending}
        onCancelar={() => setConfirmExcluirOpen(false)}
        onConfirmar={() => excluirMutation.mutate()}
      />

      <NotificacaoSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
      />
    </Box>
  );
};

export default UsuarioDetalhesPage;
