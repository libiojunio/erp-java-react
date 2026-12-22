import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  FormControlLabel,
  Switch,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { DialogoConfirmacao } from '../../components/common/DialogoConfirmacao';
import { NotificacaoSnackbar } from '../../components/common/NotificacaoSnackbar';
import { BotoesFormularioDetalhes } from '../../components/common/BotoesFormularioDetalhes';
import { CampoVisualizacao } from '../../components/common/CampoVisualizacao';
import { DetalhesHeader } from '../../components/layout/DetalhesHeader';
import { CampoTexto, CampoSelect } from '../../components/form';
import { SituacaoEnum } from '../../enums/SituacaoEnum';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { usePermissao } from '../../hooks/usePermissao';
import { obterMensagemErroApi, clonarObjeto } from '../../utils/formatadores';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

interface FormaPagamentoFormState {
  nome: string;
  permiteParcelamento: boolean;
  maximoParcelas: string;
  versao?: number;
}

const formVazio: FormaPagamentoFormState = {
  nome: '',
  permiteParcelamento: false,
  maximoParcelas: '24',
};

const opcoesMaxParcelas = Array.from({ length: 24 }, (_, idx) => ({
  valor: String(idx + 1),
  descricao: `Até ${idx + 1}x`,
}));

export const FormaPagamentoDetalhesPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { podeEscrever } = usePermissao(
    PermissaoEnum.FORMAS_PAGAMENTO_LEITURA,
    PermissaoEnum.FORMAS_PAGAMENTO_ESCRITA,
  );

  const isNovo = location.pathname.includes('/formas-pagamento/novo');
  const isEdicao = location.pathname.includes('/formas-pagamento/editar/');
  const isVisualizacao = !isNovo && !isEdicao;

  const [carregando, setCarregando] = useState(false);
  const [situacaoAtual, setSituacaoAtual] = useState<string>(SituacaoEnum.ATIVO);
  const [formData, setFormData] = useState<FormaPagamentoFormState>(formVazio);
  const [initialFormData, setInitialFormData] = useState<FormaPagamentoFormState | null>(null);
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
    queryKey: ['forma-pagamento', id],
    queryFn: async () => {
      if (!id || isNovo) {
        return null;
      }
      const res = await api.get(`/formas-pagamento/${id}`);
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
      const carregado: FormaPagamentoFormState = {
        nome: registroCarregado.nome || '',
        permiteParcelamento: Boolean(registroCarregado.permiteParcelamento),
        maximoParcelas: registroCarregado.permiteParcelamento
          ? String(registroCarregado.maximoParcelas || 24)
          : '24',
        versao: registroCarregado.versao,
      };
      setFormData(carregado);
      setInitialFormData(clonarObjeto(carregado));
      setSituacaoAtual(registroCarregado.situacao || SituacaoEnum.ATIVO);
    }
  }, [isNovo, registroCarregado]);

  useEffect(() => {
    setCarregando(carregandoQuery);
  }, [carregandoQuery]);

  useEffect(() => {
    if (erroQuery) {
      setFormErro(obterMensagemErroApi(erroQuery, 'Erro ao carregar os dados da forma de pagamento.'));
    }
  }, [erroQuery]);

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
        permiteParcelamento: formData.permiteParcelamento,
        maximoParcelas: formData.permiteParcelamento ? Number(formData.maximoParcelas || 24) : 1,
        versao: formData.versao,
      };

      if (!isNovo && id) {
        const res = await api.put(`/formas-pagamento/${id}`, payload);
        return res.data;
      }
      const res = await api.post('/formas-pagamento', payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['forma-pagamento'] });
      queryClient.invalidateQueries({ queryKey: ['/formas-pagamento'] });
      queryClient.invalidateQueries({ queryKey: ['vendas-dados-iniciais'] });
      const salvoId = data.dados?.id || id;

      setSnackbar({
        open: true,
        message: data.mensagem || (isNovo ? 'Forma de pagamento cadastrada com sucesso!' : 'Forma de pagamento atualizada com sucesso!'),
        severity: SeveridadeAlertaEnum.SUCCESS,
      });

      navigate(`/formas-pagamento/visualizar/${salvoId}`, { replace: true });
    },
    onError: (err: any) => {
      setFormErro(obterMensagemErroApi(err, 'Erro ao salvar a forma de pagamento.'));
    },
  });

  const situacaoMutation = useMutation({
    mutationFn: async ({ novoStatus }: { novoStatus: string }) => {
      const res = await api.patch(`/formas-pagamento/${id}/situacao`, { situacao: novoStatus });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['forma-pagamento'] });
      queryClient.invalidateQueries({ queryKey: ['/formas-pagamento'] });
      queryClient.invalidateQueries({ queryKey: ['vendas-dados-iniciais'] });
      setConfirmInativarOpen(false);

      const novoStatus = situacaoAtual === SituacaoEnum.ATIVO ? SituacaoEnum.INATIVO : SituacaoEnum.ATIVO;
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

  let tituloPagina = 'Novo Cadastro de Forma de Pagamento';
  let subtituloPagina = 'Configure o nome e se a forma permite parcelamento';
  if (isVisualizacao) {
    tituloPagina = `Visualizando: ${formData.nome || `Forma de Pagamento #${id}`}`;
    subtituloPagina = 'Ficha cadastral da forma de pagamento';
  } else if (isEdicao) {
    tituloPagina = `Alterando: ${formData.nome || `Forma de Pagamento #${id}`}`;
    subtituloPagina = 'Atualização dos dados da forma de pagamento';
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
      navigate(`/formas-pagamento/visualizar/${id}`, { replace: true });
      return;
    }
    navigate('/formas-pagamento');
  };

  const botoesAcao = (
    <BotoesFormularioDetalhes
      podeEscrever={podeEscrever}
      isVisualizacao={isVisualizacao}
      isEdicao={isEdicao}
      isNovo={isNovo}
      situacao={situacaoAtual}
      textoInativar="Inativar forma de pagamento"
      textoReativar="Reativar forma de pagamento"
      textoSalvar="Salvar Forma de Pagamento"
      salvando={salvarMutation.isPending}
      desabilitarSalvar={desabilitarSalvar}
      onAbrirDialogoSituacao={() => setConfirmInativarOpen(true)}
      toIrParaEdicao={`/formas-pagamento/editar/${id}`}
      onIrParaEdicao={() => navigate(`/formas-pagamento/editar/${id}`, { replace: true })}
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
        voltarPara="/formas-pagamento"
        onVoltar={() => navigate(-1)}
        acoes={botoesAcao}
      />

      <Render podeExibir={formErro}>
        <Alerta severity={SeveridadeAlertaEnum.ERROR} onClose={() => setFormErro(null)}>
          {formErro}
        </Alerta>
      </Render>

      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3 }} elevation={1}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              autoFocus={!isVisualizacao}
              required
              visualizando={isVisualizacao}
              label="Nome da Forma de Pagamento"
              valor={formData.nome}
              maxLength={LIMITES_CAMPOS.FORMA_PAGAMENTO}
              disabled={salvarMutation.isPending}
              onChange={(val) => setFormData((prev) => ({ ...prev, nome: val }))}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 3 }}>
            {isVisualizacao ? (
              <CampoVisualizacao
                label="Permite Parcelamento"
                valor={formData.permiteParcelamento ? 'Sim' : 'Não (somente à vista)'}
              />
            ) : (
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.permiteParcelamento}
                    disabled={salvarMutation.isPending}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, permiteParcelamento: e.target.checked }))
                    }
                  />
                }
                label="Permite parcelamento (1x a 24x)"
              />
            )}
          </Grid>

          <Render podeExibir={formData.permiteParcelamento}>
            <Grid size={{ xs: 12, sm: 3 }}>
              <CampoSelect
                required
                visualizando={isVisualizacao}
                label="Máximo de Parcelas"
                valor={formData.maximoParcelas}
                opcoes={opcoesMaxParcelas}
                disabled={salvarMutation.isPending}
                exibirDescricaoNaVisualizacao
                limpavel={false}
                onChange={(val) => setFormData((prev) => ({ ...prev, maximoParcelas: val }))}
              />
            </Grid>
          </Render>
        </Grid>
      </Paper>

      <DialogoConfirmacao
        open={confirmInativarOpen}
        titulo={situacaoAtual === SituacaoEnum.ATIVO ? 'Inativar Forma de Pagamento' : 'Reativar Forma de Pagamento'}
        conteudo={
          <Typography variant="body1">
            Deseja {situacaoAtual === SituacaoEnum.ATIVO ? 'inativar' : 'reativar'} a forma de pagamento{' '}
            <strong>{formData.nome}</strong>?
          </Typography>
        }
        textoConfirmar={situacaoAtual === SituacaoEnum.ATIVO ? 'Confirmar Inativação' : 'Confirmar Reativação'}
        corConfirmar={situacaoAtual === SituacaoEnum.ATIVO ? 'error' : 'success'}
        carregando={situacaoMutation.isPending}
        onCancelar={() => setConfirmInativarOpen(false)}
        onConfirmar={() => {
          const novoStatus = situacaoAtual === SituacaoEnum.ATIVO ? SituacaoEnum.INATIVO : SituacaoEnum.ATIVO;
          situacaoMutation.mutate({ novoStatus });
        }}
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

export default FormaPagamentoDetalhesPage;
