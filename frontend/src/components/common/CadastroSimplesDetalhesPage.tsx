import React, { useState, useEffect, useMemo } from 'react';
import { Box, Paper, Typography, CircularProgress } from '@mui/material';
import Grid from '@mui/material/Grid2';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { Alerta } from './Alerta';
import { Render } from './Render';
import { DialogoConfirmacao } from './DialogoConfirmacao';
import { NotificacaoSnackbar } from './NotificacaoSnackbar';
import { BotoesFormularioDetalhes } from './BotoesFormularioDetalhes';
import { DetalhesHeader } from '../layout/DetalhesHeader';
import { CampoTexto } from '../form';
import { SituacaoEnum } from '../../enums/SituacaoEnum';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { useAuth } from '../../context/AuthContext';
import { obterMensagemErroApi, clonarObjeto } from '../../utils/formatadores';

export interface CadastroSimplesDetalhesProps {
  nomeEntidade: string;
  artigoDefinido: 'a' | 'o';
  rotaBase: string;
  endpointBase: string;
  queryKeyBase: string;
  labelCampoNome?: string;
  maxLengthNome?: number;
  permissaoEscrita?: PermissaoEnum;
  onCacheInvalidar?: () => void;
}

interface FormState {
  nome: string;
  versao?: number;
}

const formVazio: FormState = {
  nome: '',
};

export const CadastroSimplesDetalhesPage: React.FC<CadastroSimplesDetalhesProps> = ({
  nomeEntidade,
  artigoDefinido,
  rotaBase,
  endpointBase,
  queryKeyBase,
  labelCampoNome = 'Nome',
  maxLengthNome = 100,
  permissaoEscrita,
  onCacheInvalidar,
}) => {
  const { temPermissao } = useAuth();
  const podeEscrever = permissaoEscrita ? temPermissao(permissaoEscrita) : true;
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const isNovo = location.pathname.includes(`${rotaBase}/novo`);
  const isEdicao = location.pathname.includes(`${rotaBase}/editar/`);
  const isVisualizacao = !isNovo && !isEdicao;

  const [carregando, setCarregando] = useState(false);
  const [situacaoAtual, setSituacaoAtual] = useState<string>(SituacaoEnum.ATIVO);
  const [formData, setFormData] = useState<FormState>(formVazio);
  const [initialFormData, setInitialFormData] = useState<FormState | null>(null);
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

  const { data: registroCarregado, isLoading: carregandoQuery, error: erroQuery } = useQuery({
    queryKey: [queryKeyBase, id],
    queryFn: async () => {
      if (!id || isNovo) {
        return null;
      }
      const res = await api.get(`${endpointBase}/${id}`);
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

    if (registroCarregado) {
      const carregado: FormState = {
        nome: registroCarregado.nome || '',
        versao: registroCarregado.versao,
      };
      setFormData(carregado);
      setInitialFormData(clonarObjeto(carregado));
      setSituacaoAtual(registroCarregado.situacao || SituacaoEnum.ATIVO);
    }
  }, [isNovo, registroCarregado]);

  useEffect(() => {
    if (erroQuery) {
      setFormErro(obterMensagemErroApi(erroQuery, 'Erro ao carregar os dados do registro.'));
    }
  }, [erroQuery]);

  useEffect(() => {
    setCarregando(carregandoQuery);
  }, [carregandoQuery]);

  const isModified = useMemo(() => {
    if (!initialFormData) {
      return false;
    }
    return JSON.stringify(formData) !== JSON.stringify(initialFormData);
  }, [formData, initialFormData]);

  const formularioValido = formData.nome.trim().length > 0;

  const salvarMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        nome: formData.nome.trim(),
        versao: formData.versao,
      };

      if (!isNovo && id) {
        const res = await api.put(`${endpointBase}/${id}`, payload);
        return res.data;
      }
      const res = await api.post(endpointBase, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [queryKeyBase] });
      queryClient.invalidateQueries({ queryKey: [endpointBase] });
      if (onCacheInvalidar) {
        onCacheInvalidar();
      }
      const salvoId = data.dados?.id || id;

      let mensagemPadrao = `${nomeEntidade} atualizado com sucesso!`;
      if (artigoDefinido === 'a') {
        mensagemPadrao = `${nomeEntidade} atualizada com sucesso!`;
      }
      if (isNovo) {
        mensagemPadrao = `${nomeEntidade} cadastrado com sucesso!`;
        if (artigoDefinido === 'a') {
          mensagemPadrao = `${nomeEntidade} cadastrada com sucesso!`;
        }
      }

      setSnackbar({
        open: true,
        message: data.mensagem || mensagemPadrao,
        severity: SeveridadeAlertaEnum.SUCCESS,
      });

      navigate(`${rotaBase}/visualizar/${salvoId}`, { replace: true });
    },
    onError: (err: any) => {
      setFormErro(obterMensagemErroApi(err, `Erro ao salvar ${artigoDefinido} ${nomeEntidade.toLowerCase()}.`));
    },
  });

  const situacaoMutation = useMutation({
    mutationFn: async ({ novoStatus }: { novoStatus: string }) => {
      const res = await api.patch(`${endpointBase}/${id}/situacao`, { situacao: novoStatus });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [queryKeyBase] });
      queryClient.invalidateQueries({ queryKey: [endpointBase] });
      if (onCacheInvalidar) {
        onCacheInvalidar();
      }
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
        message: obterMensagemErroApi(err, 'Erro ao alterar situação.'),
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

  let preposicao = 'de';
  let tituloPagina = `Novo Cadastro de ${nomeEntidade}`;
  let subtituloPagina = `Preencha os campos para cadastrar um nov${artigoDefinido} ${nomeEntidade.toLowerCase()}`;
  if (isVisualizacao) {
    tituloPagina = `Visualizando: ${formData.nome || `${nomeEntidade} #${id}`}`;
    subtituloPagina = `Ficha cadastral ${preposicao} ${nomeEntidade.toLowerCase()}`;
  } else if (isEdicao) {
    tituloPagina = `Alterando: ${formData.nome || `${nomeEntidade} #${id}`}`;
    subtituloPagina = `Atualização dos dados ${preposicao} ${nomeEntidade.toLowerCase()}`;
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
      navigate(`${rotaBase}/visualizar/${id}`, { replace: true });
      return;
    }
    navigate(rotaBase);
  };

  let tituloDialogoSituacao = `Reativar ${nomeEntidade}`;
  let textoConfirmarDialogo = 'Confirmar Reativação';
  let corConfirmarDialogo: 'error' | 'success' = 'success';
  let conteudoDialogoSituacao: React.ReactNode = (
    <Typography variant="body1">
      Deseja reativar {artigoDefinido} {nomeEntidade.toLowerCase()} <strong>{formData.nome}</strong>?
    </Typography>
  );

  if (situacaoAtual === SituacaoEnum.ATIVO) {
    tituloDialogoSituacao = `Inativar ${nomeEntidade}`;
    textoConfirmarDialogo = 'Confirmar Inativação';
    corConfirmarDialogo = 'error';
    conteudoDialogoSituacao = (
      <Typography variant="body1">
        Deseja inativar {artigoDefinido} {nomeEntidade.toLowerCase()} <strong>{formData.nome}</strong>?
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
      textoInativar={`Inativar ${nomeEntidade.toLowerCase()}`}
      textoReativar={`Reativar ${nomeEntidade.toLowerCase()}`}
      textoSalvar={`Salvar ${nomeEntidade}`}
      corBotaoInativar="error"
      salvando={salvarMutation.isPending}
      desabilitarSalvar={desabilitarSalvar}
      onAbrirDialogoSituacao={() => setConfirmInativarOpen(true)}
      toIrParaEdicao={`${rotaBase}/editar/${id}`}
      onIrParaEdicao={() => navigate(`${rotaBase}/editar/${id}`, { replace: true })}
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
        voltarPara={rotaBase}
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
          <Grid size={{ xs: 12 }}>
            <CampoTexto
              visualizando={isVisualizacao}
              required
              label={labelCampoNome}
              valor={formData.nome}
              maxLength={maxLengthNome}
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

export default CadastroSimplesDetalhesPage;
