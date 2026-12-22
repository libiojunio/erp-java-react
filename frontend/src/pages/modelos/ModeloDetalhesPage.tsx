import React, { useState, useEffect, useMemo } from 'react';
import { Box, Paper, Typography, CircularProgress } from '@mui/material';
import Grid from '@mui/material/Grid2';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { limparCacheModelos } from '../../services/modeloService';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { DialogoConfirmacao } from '../../components/common/DialogoConfirmacao';
import { NotificacaoSnackbar } from '../../components/common/NotificacaoSnackbar';
import { BotoesFormularioDetalhes } from '../../components/common/BotoesFormularioDetalhes';
import { DetalhesHeader } from '../../components/layout/DetalhesHeader';
import { CampoMarca, CampoTexto } from '../../components/form';
import { SituacaoEnum } from '../../enums/SituacaoEnum';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { usePermissao } from '../../hooks/usePermissao';
import { obterMensagemErroApi, clonarObjeto } from '../../utils/formatadores';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

interface ModeloFormState {
  marcaId: string;
  nome: string;
  versao?: number;
}

const formVazio: ModeloFormState = {
  marcaId: '',
  nome: '',
};

export const ModeloDetalhesPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { podeEscrever } = usePermissao(PermissaoEnum.MODELOS_LEITURA, PermissaoEnum.MODELOS_ESCRITA);

  const isNovo = location.pathname.includes('/modelos/novo');
  const isEdicao = location.pathname.includes('/modelos/editar/');
  const isVisualizacao = !isNovo && !isEdicao;

  const [carregando, setCarregando] = useState(false);
  const [situacaoAtual, setSituacaoAtual] = useState<string>(SituacaoEnum.ATIVO);
  const [formData, setFormData] = useState<ModeloFormState>(formVazio);
  const [initialFormData, setInitialFormData] = useState<ModeloFormState | null>(null);
  const [nomeMarcaInicial, setNomeMarcaInicial] = useState<string | undefined>(undefined);
  const [formErro, setFormErro] = useState<string | null>(null);
  const [confirmInativarOpen, setConfirmInativarOpen] = useState(false);

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: SeveridadeAlertaEnum;
  }>({
    open: false,
    message: '',
    severity: SeveridadeAlertaEnum.SUCCESS,
  });

  const { data: modeloCarregado, isLoading: carregandoQuery, error: erroQuery } = useQuery({
    queryKey: ['modelo', id],
    queryFn: async () => {
      if (!id || isNovo) {
        return null;
      }
      const res = await api.get(`/modelos/${id}`);
      return res.data?.dados;
    },
    enabled: !isNovo && Boolean(id),
  });

  useEffect(() => {
    if (isNovo) {
      setFormData(clonarObjeto(formVazio));
      setInitialFormData(null);
      setNomeMarcaInicial(undefined);
      setSituacaoAtual(SituacaoEnum.ATIVO);
      return;
    }

    if (modeloCarregado) {
      const carregado: ModeloFormState = {
        marcaId: modeloCarregado.marcaId ? String(modeloCarregado.marcaId) : '',
        nome: modeloCarregado.nome || '',
        versao: modeloCarregado.versao,
      };
      setFormData(carregado);
      setInitialFormData(clonarObjeto(carregado));
      setNomeMarcaInicial(modeloCarregado.marcaNome);
      setSituacaoAtual(modeloCarregado.situacao || SituacaoEnum.ATIVO);
    }
  }, [isNovo, modeloCarregado]);

  useEffect(() => {
    setCarregando(carregandoQuery);
  }, [carregandoQuery]);

  useEffect(() => {
    if (erroQuery) {
      setFormErro(obterMensagemErroApi(erroQuery, 'Erro ao carregar os dados do modelo.'));
    }
  }, [erroQuery]);

  const isModified = useMemo(() => {
    if (!initialFormData) {
      return false;
    }
    return JSON.stringify(formData) !== JSON.stringify(initialFormData);
  }, [formData, initialFormData]);

  const formularioValido = Boolean(formData.marcaId && formData.nome.trim().length > 0);

  const salvarMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        marcaId: Number(formData.marcaId),
        nome: formData.nome.trim(),
        versao: formData.versao,
      };

      if (!isNovo && id) {
        const res = await api.put(`/modelos/${id}`, payload);
        return res.data;
      }
      const res = await api.post('/modelos', payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['modelo'] });
      queryClient.invalidateQueries({ queryKey: ['/modelos'] });
      limparCacheModelos();
      const salvoId = data.dados?.id || id;

      let mensagemPadrao = 'Modelo atualizado com sucesso!';
      if (isNovo) {
        mensagemPadrao = 'Modelo cadastrado com sucesso!';
      }

      setSnackbar({
        open: true,
        message: data.mensagem || mensagemPadrao,
        severity: SeveridadeAlertaEnum.SUCCESS,
      });

      navigate(`/modelos/visualizar/${salvoId}`, { replace: true });
    },
    onError: (err: any) => {
      setFormErro(obterMensagemErroApi(err, 'Erro ao salvar o modelo.'));
    },
  });

  const situacaoMutation = useMutation({
    mutationFn: async ({ novoStatus }: { novoStatus: string }) => {
      const res = await api.patch(`/modelos/${id}/situacao`, { situacao: novoStatus });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['modelo'] });
      queryClient.invalidateQueries({ queryKey: ['/modelos'] });
      limparCacheModelos();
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
      setSnackbar({
        open: true,
        message: obterMensagemErroApi(err, 'Erro ao alterar situação do modelo.'),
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

  let tituloPagina = 'Novo Cadastro de Modelo';
  let subtituloPagina = 'Preencha os campos para cadastrar um novo modelo vinculado à marca';
  if (isVisualizacao) {
    tituloPagina = `Visualizando: ${formData.nome || `Modelo #${id}`}`;
    subtituloPagina = 'Ficha cadastral do modelo de veículo';
  } else if (isEdicao) {
    tituloPagina = `Alterando: ${formData.nome || `Modelo #${id}`}`;
    subtituloPagina = 'Atualização dos dados do modelo de veículo';
  }

  let desabilitarSalvar = salvarMutation.isPending || !formularioValido;
  if (isEdicao && !isModified) {
    desabilitarSalvar = true;
  }

  const handleCancelar = () => {
    if (isEdicao) {
      if (initialFormData) {
        setFormData(clonarObjeto(initialFormData));
      }
      navigate(`/modelos/visualizar/${id}`, { replace: true });
      return;
    }
    navigate('/modelos');
  };

  let tituloDialogoSituacao = 'Reativar Modelo';
  let textoConfirmarDialogo = 'Confirmar Reativação';
  let corConfirmarDialogo: 'error' | 'success' = 'success';
  let conteudoDialogoSituacao: React.ReactNode = (
    <Typography variant="body1">
      Deseja reativar o modelo <strong>{formData.nome}</strong>?
    </Typography>
  );

  if (situacaoAtual === SituacaoEnum.ATIVO) {
    tituloDialogoSituacao = 'Inativar Modelo';
    textoConfirmarDialogo = 'Confirmar Inativação';
    corConfirmarDialogo = 'error';
    conteudoDialogoSituacao = (
      <Typography variant="body1">
        Deseja inativar o modelo <strong>{formData.nome}</strong>?
      </Typography>
    );
  }

  const handleConfirmarAlteracaoSituacao = () => {
    let novoStatus = SituacaoEnum.ATIVO;
    if (situacaoAtual === SituacaoEnum.ATIVO) {
      novoStatus = SituacaoEnum.INATIVO;
    }
    situacaoMutation.mutate({ novoStatus });
  };

  const botoesAcao = (
    <BotoesFormularioDetalhes
      podeEscrever={podeEscrever}
      isVisualizacao={isVisualizacao}
      isEdicao={isEdicao}
      isNovo={isNovo}
      situacao={situacaoAtual}
      textoInativar="Inativar modelo"
      textoReativar="Reativar modelo"
      textoSalvar="Salvar Modelo"
      corBotaoInativar="error"
      salvando={salvarMutation.isPending}
      desabilitarSalvar={desabilitarSalvar}
      onAbrirDialogoSituacao={() => setConfirmInativarOpen(true)}
      toIrParaEdicao={`/modelos/editar/${id}`}
      onIrParaEdicao={() => navigate(`/modelos/editar/${id}`, { replace: true })}
      onCancelar={handleCancelar}
      onSalvar={() => salvarMutation.mutate()}
    />
  );

  return (
    <Box>
      <DetalhesHeader
        titulo={tituloPagina}
        subtitulo={subtituloPagina}
        situacao={situacaoAtual}
        exibirSituacao={!isNovo}
        corInativo="error"
        voltarPara="/modelos"
        onVoltar={() => navigate(-1)}
        acoes={botoesAcao}
      />

      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3 }} elevation={1}>
        <Render podeExibir={formErro}>
          <Box sx={{ mb: 2 }}>
            <Alerta severity={SeveridadeAlertaEnum.ERROR} onClose={() => setFormErro(null)}>
              {formErro}
            </Alerta>
          </Box>
        </Render>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoMarca
              visualizando={isVisualizacao}
              required
              label="Marca"
              nomeInicial={nomeMarcaInicial}
              valor={formData.marcaId}
              disabled={salvarMutation.isPending}
              onChange={(val) => setFormData({ ...formData, marcaId: val })}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              visualizando={isVisualizacao}
              required
              label="Nome do Modelo"
              valor={formData.nome}
              maxLength={LIMITES_CAMPOS.NOME_MODELO}
              disabled={salvarMutation.isPending}
              onChange={(val) => setFormData({ ...formData, nome: val })}
            />
          </Grid>
        </Grid>
      </Paper>

      <DialogoConfirmacao
        open={confirmInativarOpen}
        titulo={tituloDialogoSituacao}
        conteudo={conteudoDialogoSituacao}
        textoConfirmar={textoConfirmarDialogo}
        corConfirmar={corConfirmarDialogo}
        carregando={situacaoMutation.isPending}
        onCancelar={() => setConfirmInativarOpen(false)}
        onConfirmar={handleConfirmarAlteracaoSituacao}
      />

      <NotificacaoSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      />
    </Box>
  );
};

export default ModeloDetalhesPage;
