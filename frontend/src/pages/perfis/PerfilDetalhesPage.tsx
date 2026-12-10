import React, { useState, useEffect, useMemo } from 'react';
import { Box, Paper, Typography, CircularProgress, Button } from '@mui/material';
import Grid from '@mui/material/Grid2';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { excluirPerfil } from '../../services/sistemaService';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { DialogoConfirmacao } from '../../components/common/DialogoConfirmacao';
import { NotificacaoSnackbar } from '../../components/common/NotificacaoSnackbar';
import { BotoesFormularioDetalhes } from '../../components/common/BotoesFormularioDetalhes';
import { DetalhesHeader } from '../../components/layout/DetalhesHeader';
import { CampoTexto } from '../../components/form';
import { SituacaoEnum } from '../../enums/SituacaoEnum';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { obterMensagemErroApi, clonarObjeto } from '../../utils/formatadores';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

interface PerfilFormState {
  nome: string;
  descricao: string;
  versao?: number;
}

const formVazio: PerfilFormState = {
  nome: '',
  descricao: '',
};

export const PerfilDetalhesPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const isNovo = location.pathname.includes('/sistema/perfis/novo');
  const isEdicao = location.pathname.includes('/sistema/perfis/editar/');
  const isVisualizacao = !isNovo && !isEdicao;

  const [carregando, setCarregando] = useState(false);
  const [situacaoAtual, setSituacaoAtual] = useState<string>(SituacaoEnum.ATIVO);
  const [formData, setFormData] = useState<PerfilFormState>(formVazio);
  const [initialFormData, setInitialFormData] = useState<PerfilFormState | null>(null);
  const [formErro, setFormErro] = useState<string | null>(null);
  const [confirmInativarOpen, setConfirmInativarOpen] = useState(false);
  const [confirmExcluirOpen, setConfirmExcluirOpen] = useState(false);

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: SeveridadeAlertaEnum;
  }>({
    open: false,
    message: '',
    severity: SeveridadeAlertaEnum.SUCCESS,
  });

  const { data: perfilCarregado, isLoading: carregandoQuery } = useQuery({
    queryKey: ['perfil', id],
    queryFn: async () => {
      if (!id || isNovo) {
        return null;
      }
      const res = await api.get(`/perfis/${id}`);
      return res.data?.dados;
    },
    enabled: !isNovo && Boolean(id),
  });

  useEffect(() => {
    if (isNovo) {
      setFormData(clonarObjeto(formVazio));
      setInitialFormData(null);
      setSituacaoAtual(SituacaoEnum.ATIVO);
      return;
    }

    if (perfilCarregado) {
      const carregado: PerfilFormState = {
        nome: perfilCarregado.nome || '',
        descricao: perfilCarregado.descricao || '',
        versao: perfilCarregado.versao,
      };
      setFormData(carregado);
      setInitialFormData(clonarObjeto(carregado));
      setSituacaoAtual(perfilCarregado.situacao || SituacaoEnum.ATIVO);
    }
  }, [isNovo, perfilCarregado]);

  useEffect(() => {
    setCarregando(carregandoQuery);
  }, [carregandoQuery]);

  const isModified = useMemo(() => {
    if (!initialFormData) {
      return false;
    }
    return JSON.stringify(formData) !== JSON.stringify(initialFormData);
  }, [formData, initialFormData]);

  const formularioValido = Boolean(formData.nome.trim().length > 0 && formData.descricao.trim().length > 0);
  const ehPerfilAdmin = formData.nome.trim().toUpperCase() === 'ROLE_ADMIN';

  const salvarMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        nome: formData.nome.trim(),
        descricao: formData.descricao.trim(),
        versao: formData.versao,
      };

      if (!isNovo && id) {
        const res = await api.put(`/perfis/${id}`, payload);
        return res.data;
      }
      const res = await api.post('/perfis', payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['perfil'] });
      queryClient.invalidateQueries({ queryKey: ['/perfis'] });
      const salvoId = data.dados?.id || id;

      let mensagemPadrao = 'Perfil atualizado com sucesso!';
      if (isNovo) {
        mensagemPadrao = 'Perfil cadastrado com sucesso!';
      }

      setSnackbar({
        open: true,
        message: data.mensagem || mensagemPadrao,
        severity: SeveridadeAlertaEnum.SUCCESS,
      });

      navigate(`/sistema/perfis/visualizar/${salvoId}`, { replace: true });
    },
    onError: (err: any) => {
      setFormErro(obterMensagemErroApi(err, 'Erro ao salvar o perfil.'));
    },
  });

  const situacaoMutation = useMutation({
    mutationFn: async ({ novoStatus }: { novoStatus: string }) => {
      const res = await api.patch(`/perfis/${id}/situacao`, { situacao: novoStatus });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['perfil'] });
      queryClient.invalidateQueries({ queryKey: ['/perfis'] });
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
    },
    onError: (err: any) => {
      setConfirmInativarOpen(false);
      setSnackbar({
        open: true,
        message: obterMensagemErroApi(err, 'Erro ao alterar situação do perfil.'),
        severity: SeveridadeAlertaEnum.ERROR,
      });
    },
  });

  const excluirMutation = useMutation({
    mutationFn: async () => {
      if (!id) {
        return;
      }
      await excluirPerfil(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['perfil'] });
      queryClient.invalidateQueries({ queryKey: ['/perfis'] });
      setConfirmExcluirOpen(false);
      navigate('/sistema/perfis', { replace: true });
    },
    onError: (err: any) => {
      setConfirmExcluirOpen(false);
      setSnackbar({
        open: true,
        message: obterMensagemErroApi(err, 'Erro ao excluir o perfil.'),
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

  let tituloPagina = 'Novo Cadastro de Perfil';
  let subtituloPagina = 'Preencha os campos para cadastrar um novo perfil de acesso';
  if (isVisualizacao) {
    tituloPagina = `Visualizando: ${formData.descricao || formData.nome || `Perfil #${id}`}`;
    subtituloPagina = 'Ficha cadastral do perfil de acesso';
  } else if (isEdicao) {
    tituloPagina = `Alterando: ${formData.descricao || formData.nome || `Perfil #${id}`}`;
    subtituloPagina = 'Atualização dos dados do perfil de acesso';
  }

  let desabilitarSalvar = salvarMutation.isPending || !formularioValido;
  if (isEdicao && !isModified) {
    desabilitarSalvar = true;
  }

  const handleCancelar = () => {
    if (isEdicao && id) {
      navigate(`/sistema/perfis/visualizar/${id}`, { replace: true });
      return;
    }
    navigate('/sistema/perfis');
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

  return (
    <Box>
      <DetalhesHeader
        titulo={tituloPagina}
        subtitulo={subtituloPagina}
        situacao={situacaoAtual}
        exibirSituacao={!isNovo}
        voltarPara="/sistema/perfis"
        onVoltar={() => navigate('/sistema/perfis')}
        acoes={
          <>
            <Render podeExibir={isVisualizacao && !ehPerfilAdmin}>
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
              textoSalvar="Salvar Perfil"
              salvando={salvarMutation.isPending}
              desabilitarSalvar={desabilitarSalvar}
              onAbrirDialogoSituacao={() => setConfirmInativarOpen(true)}
              toIrParaEdicao={`/sistema/perfis/editar/${id}`}
              onIrParaEdicao={() => navigate(`/sistema/perfis/editar/${id}`, { replace: true })}
              onCancelar={handleCancelar}
              onSalvar={() => {
                setFormErro(null);
                salvarMutation.mutate();
              }}
            />
          </>
        }
      />

      <Render podeExibir={formErro}>
        <Alerta severity={SeveridadeAlertaEnum.ERROR} sx={{ mb: 3 }} onClose={() => setFormErro(null)}>
          {formErro}
        </Alerta>
      </Render>

      <Paper elevation={1} sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: 'primary.main' }}>
          Dados do Perfil
        </Typography>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 5 }}>
            <CampoTexto
              required
              visualizando={isVisualizacao}
              disabled={isEdicao && ehPerfilAdmin}
              label="Código do Perfil"
              valor={formData.nome}
              maxLength={LIMITES_CAMPOS.NOME_PERFIL}
              placeholder="Ex: ROLE_GERENTE"
              helperText={isNovo ? 'Prefixo ROLE_ é aplicado automaticamente se omitido.' : undefined}
              onChange={(val) => setFormData((prev) => ({ ...prev, nome: val }))}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 7 }}>
            <CampoTexto
              required
              visualizando={isVisualizacao}
              label="Descrição"
              valor={formData.descricao}
              maxLength={LIMITES_CAMPOS.DESCRICAO_PERFIL}
              placeholder="Ex: Gerente Administrativo"
              onChange={(val) => setFormData((prev) => ({ ...prev, descricao: val }))}
            />
          </Grid>
        </Grid>
      </Paper>

      <DialogoConfirmacao
        open={confirmInativarOpen}
        titulo={situacaoAtual === SituacaoEnum.ATIVO ? 'Inativar Perfil' : 'Reativar Perfil'}
        conteudo={
          <>
            Deseja realmente <strong>{acaoDialogoSituacao}</strong> o perfil{' '}
            <strong>{formData.descricao || formData.nome}</strong>?
          </>
        }
        textoConfirmar={textoConfirmarSituacao}
        corConfirmar={corBotaoDialogoSituacao}
        carregando={situacaoMutation.isPending}
        onCancelar={() => setConfirmInativarOpen(false)}
        onConfirmar={() => situacaoMutation.mutate({ novoStatus: novoStatusDialogo })}
      />

      <DialogoConfirmacao
        open={confirmExcluirOpen}
        titulo="Excluir Perfil"
        conteudo={
          <>
            Deseja realmente excluir permanentemente o perfil{' '}
            <strong>{formData.descricao || formData.nome}</strong>? Esta ação não poderá ser desfeita.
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

export default PerfilDetalhesPage;
