import React, { useState, useEffect, useMemo } from 'react';
import { Box } from '@mui/material';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import {
  obterUsuarioDadosIniciais,
  desbloquearAcessoUsuario,
  reenviarConfirmacaoUsuario,
  reenviarConfirmacaoAlteracaoSenhaUsuario,
  cancelarAlteracaoSenhaUsuario,
  reenviarConfirmacaoAlteracaoEmailUsuario,
  cancelarAlteracaoEmailUsuario,
  excluirUsuario,
} from '../../services/sistemaService';
import { useAuth } from '../../context/AuthContext';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { CarregandoCentralizado } from '../../components/common/CarregandoCentralizado';
import { DialogoSituacao } from '../../components/common/DialogoSituacao';
import { DialogoConfirmacao } from '../../components/common/DialogoConfirmacao';
import { NotificacaoSnackbar } from '../../components/common/NotificacaoSnackbar';
import { DialogAlterarSenha } from './DialogAlterarSenha';
import { DialogAlterarEmail } from './DialogAlterarEmail';
import { FormDadosUsuario } from './FormDadosUsuario';
import { CardVinculosUsuario } from './CardVinculosUsuario';
import { AcoesDetalhesUsuario } from './AcoesDetalhesUsuario';
import { DetalhesHeader } from '../../components/layout/DetalhesHeader';
import { useSnackbar } from '../../hooks/useSnackbar';
import { UsuarioFormState } from '../../types/sistema';
import { SituacaoEnum } from '../../enums/SituacaoEnum';
import { SituacaoUsuarioEnum } from '../../enums/SituacaoUsuarioEnum';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { usePermissao } from '../../hooks/usePermissao';
import { obterMensagemErroApi, clonarObjeto } from '../../utils/formatadores';
import { validarSenhaForte } from '../../utils/validacoes';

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
  const { podeEscrever } = usePermissao(PermissaoEnum.USUARIOS_LEITURA, PermissaoEnum.USUARIOS_ESCRITA);
  const { snackbar, mostrarSnackbar, fecharSnackbar } = useSnackbar();

  const isNovo = location.pathname.includes('/sistema/usuarios/novo');
  const isEdicao = location.pathname.includes('/sistema/usuarios/editar/');
  const isVisualizacao = !isNovo && !isEdicao;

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

  const { data: dadosIniciais } = useQuery({
    queryKey: ['usuarios', 'dadosIniciais'],
    queryFn: obterUsuarioDadosIniciais,
  });

  const { data: usuarioCarregado, isLoading: carregandoQuery, error: erroQuery } = useQuery({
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
    if (erroQuery) {
      setFormErro(obterMensagemErroApi(erroQuery, 'Erro ao carregar os dados do usuário.'));
    }
  }, [erroQuery]);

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
    formData.nome.trim().length > 0 &&
      formData.email.trim().length > 0 &&
      formData.perfisIds.length > 0 &&
      formData.empresasIds.length > 0,
  );
  const formularioValido =
    camposBasicosValidos && (!isNovo || (senhaForteValida && formData.senha === formData.confirmarSenha));

  const voltarParaVisualizacaoSeEditando = () => {
    if (id && !isVisualizacao) {
      navigate(`/sistema/usuarios/visualizar/${id}`, { replace: true });
    }
  };

  const tratarErroEnvioEmail = (err: any, fallback: string) => {
    const mensagem = obterMensagemErroApi(err, fallback);
    setFormErro(mensagem);
    mostrarSnackbar(mensagem, SeveridadeAlertaEnum.ERROR);
  };

  const salvarMutation = useMutation({
    mutationFn: async () => {
      const empresasIdsNum = formData.empresasIds.map((val) => Number(val));
      const empresaPadraoIdNum =
        formData.empresaPadraoId && formData.empresasIds.includes(formData.empresaPadraoId)
          ? Number(formData.empresaPadraoId)
          : empresasIdsNum[0];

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
      mostrarSnackbar(data.mensagem || (isNovo ? 'Usuário cadastrado com sucesso!' : 'Usuário atualizado com sucesso!'));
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
      setSituacaoAtual((prev) => (prev === SituacaoEnum.ATIVO ? SituacaoEnum.INATIVO : SituacaoEnum.ATIVO));
      mostrarSnackbar(data.mensagem || 'Situação alterada com sucesso!');
      voltarParaVisualizacaoSeEditando();
    },
    onError: (err: any) => {
      setConfirmInativarOpen(false);
      mostrarSnackbar(obterMensagemErroApi(err, 'Erro ao alterar situação do usuário.'), SeveridadeAlertaEnum.ERROR);
    },
  });

  const reenviarConfirmacaoMutation = useMutation({
    mutationFn: async () => {
      if (id) {
        await reenviarConfirmacaoUsuario(id);
      }
    },
    onSuccess: () => {
      setFormErro(null);
      mostrarSnackbar('E-mail de confirmação reenviado com sucesso!');
      voltarParaVisualizacaoSeEditando();
    },
    onError: (err: any) => tratarErroEnvioEmail(err, 'Erro ao reenviar e-mail de confirmação.'),
  });

  const reenviarAlteracaoSenhaMutation = useMutation({
    mutationFn: async () => (id ? reenviarConfirmacaoAlteracaoSenhaUsuario(id) : ''),
    onSuccess: (mensagem) => {
      setFormErro(null);
      if (mensagem) {
        setAvisoAlteracaoSenha(mensagem);
      }
      mostrarSnackbar(
        mensagem || 'E-mail de confirmação de alteração de senha reenviado!',
        SeveridadeAlertaEnum.INFO,
      );
      voltarParaVisualizacaoSeEditando();
    },
    onError: (err: any) => tratarErroEnvioEmail(err, 'Erro ao reenviar e-mail de alteração de senha.'),
  });

  const reenviarAlteracaoEmailMutation = useMutation({
    mutationFn: async () => (id ? reenviarConfirmacaoAlteracaoEmailUsuario(id) : ''),
    onSuccess: (mensagem) => {
      setFormErro(null);
      if (mensagem) {
        setAvisoAlteracaoEmail(mensagem);
      }
      mostrarSnackbar(
        mensagem || 'E-mail de confirmação de alteração de e-mail reenviado!',
        SeveridadeAlertaEnum.INFO,
      );
      voltarParaVisualizacaoSeEditando();
    },
    onError: (err: any) => tratarErroEnvioEmail(err, 'Erro ao reenviar e-mail de alteração de e-mail.'),
  });

  const cancelarSolicitacaoMutation = useMutation({
    mutationFn: async (tipo: 'SENHA' | 'EMAIL') => {
      if (!id) {
        return '';
      }
      return tipo === 'SENHA' ? cancelarAlteracaoSenhaUsuario(id) : cancelarAlteracaoEmailUsuario(id);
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
      mostrarSnackbar(mensagem || 'Solicitação cancelada com sucesso.');
      voltarParaVisualizacaoSeEditando();
    },
    onError: (err: any) => {
      setCancelarSolicitacaoTipo(null);
      tratarErroEnvioEmail(err, 'Erro ao cancelar a solicitação pendente.');
    },
  });

  const desbloquearMutation = useMutation({
    mutationFn: async () => (id ? desbloquearAcessoUsuario(id) : ''),
    onSuccess: (mensagem) => {
      setConfirmDesbloquearOpen(false);
      setFormErro(null);
      setSituacaoAtual(SituacaoUsuarioEnum.ATIVO);
      queryClient.invalidateQueries({ queryKey: ['usuario', id] });
      queryClient.invalidateQueries({ queryKey: ['/usuarios'] });
      mostrarSnackbar(mensagem || 'Acesso do usuário desbloqueado com sucesso!');
      voltarParaVisualizacaoSeEditando();
    },
    onError: (err: any) => {
      setConfirmDesbloquearOpen(false);
      tratarErroEnvioEmail(err, 'Erro ao desbloquear acesso do usuário.');
    },
  });

  const excluirMutation = useMutation({
    mutationFn: async () => {
      if (id) {
        await excluirUsuario(id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usuario'] });
      queryClient.invalidateQueries({ queryKey: ['/usuarios'] });
      setConfirmExcluirOpen(false);
      navigate('/sistema/usuarios', { replace: true });
    },
    onError: (err: any) => {
      setConfirmExcluirOpen(false);
      mostrarSnackbar(obterMensagemErroApi(err, 'Erro ao excluir o usuário.'), SeveridadeAlertaEnum.ERROR);
    },
  });

  if (carregandoQuery) {
    return <CarregandoCentralizado />;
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

  const desabilitarSalvar = salvarMutation.isPending || !formularioValido || (isEdicao && !isModified);

  const handleCancelar = () => {
    if (isEdicao && id) {
      navigate(`/sistema/usuarios/visualizar/${id}`, { replace: true });
      return;
    }
    navigate('/sistema/usuarios');
  };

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
          <AcoesDetalhesUsuario
            podeEscrever={podeEscrever}
            id={id}
            isNovo={isNovo}
            isEdicao={isEdicao}
            isVisualizacao={isVisualizacao}
            situacaoAtual={situacaoAtual}
            emailConfirmado={emailConfirmado}
            alteracaoSenhaPendente={alteracaoSenhaPendente}
            alteracaoEmailPendente={alteracaoEmailPendente}
            ehProprioUsuario={ehProprioUsuario}
            salvando={salvarMutation.isPending}
            desabilitarSalvar={desabilitarSalvar}
            reenviandoConfirmacao={reenviarConfirmacaoMutation.isPending}
            reenviandoSenha={reenviarAlteracaoSenhaMutation.isPending}
            reenviandoEmail={reenviarAlteracaoEmailMutation.isPending}
            cancelandoSolicitacao={cancelarSolicitacaoMutation.isPending}
            desbloqueando={desbloquearMutation.isPending}
            onReenviarConfirmacao={() => {
              setFormErro(null);
              reenviarConfirmacaoMutation.mutate();
            }}
            onReenviarSenha={() => {
              setFormErro(null);
              reenviarAlteracaoSenhaMutation.mutate();
            }}
            onCancelarSenha={() => setCancelarSolicitacaoTipo('SENHA')}
            onReenviarEmail={() => {
              setFormErro(null);
              reenviarAlteracaoEmailMutation.mutate();
            }}
            onCancelarEmail={() => setCancelarSolicitacaoTipo('EMAIL')}
            onAbrirAlterarEmail={() => setAlterarEmailOpen(true)}
            onAbrirAlterarSenha={() => setAlterarSenhaOpen(true)}
            onAbrirDesbloquear={() => setConfirmDesbloquearOpen(true)}
            onAbrirExcluir={() => setConfirmExcluirOpen(true)}
            onAbrirSituacao={() => setConfirmInativarOpen(true)}
            onIrParaEdicao={() => navigate(`/sistema/usuarios/editar/${id}`, { replace: true })}
            onCancelar={handleCancelar}
            onSalvar={() => {
              setFormErro(null);
              salvarMutation.mutate();
            }}
          />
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

      <FormDadosUsuario
        formData={formData}
        isNovo={isNovo}
        isEdicao={isEdicao}
        isVisualizacao={isVisualizacao}
        emailConfirmado={emailConfirmado}
        alteracaoEmailPendente={alteracaoEmailPendente}
        emailPendente={emailPendente}
        erroSenhaForte={erroSenhaForte}
        senhasDivergem={senhasDivergem}
        onChange={setFormData}
      />

      <CardVinculosUsuario
        formData={formData}
        isVisualizacao={isVisualizacao}
        opcoesPerfis={opcoesPerfis}
        opcoesTodasEmpresas={opcoesTodasEmpresas}
        opcoesEmpresasSelecionadas={opcoesEmpresasSelecionadas}
        onChange={setFormData}
      />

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
          mostrarSnackbar(mensagem, SeveridadeAlertaEnum.INFO);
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
          mostrarSnackbar(mensagem, SeveridadeAlertaEnum.INFO);
          voltarParaVisualizacaoSeEditando();
        }}
      />

      <DialogoSituacao
        open={confirmInativarOpen}
        entidade="Usuário"
        artigo="o"
        nomeRegistro={formData.nome}
        situacaoAtual={situacaoAtual}
        carregando={situacaoMutation.isPending}
        onCancelar={() => setConfirmInativarOpen(false)}
        onConfirmar={(novoStatus) => situacaoMutation.mutate({ novoStatus })}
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
        titulo={cancelarSolicitacaoTipo === 'SENHA' ? 'Cancelar Troca de Senha' : 'Cancelar Troca de E-mail'}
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
        onClose={fecharSnackbar}
      />
    </Box>
  );
};

export default UsuarioDetalhesPage;
