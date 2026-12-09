import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Box,
  Typography,
  Paper,
  CircularProgress,
  ToggleButtonGroup,
  ToggleButton,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import PersonIcon from '@mui/icons-material/Person';
import BusinessIcon from '@mui/icons-material/Business';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { Alerta } from '../components/common/Alerta';
import { Render } from '../components/common/Render';
import { DialogoConfirmacao } from '../components/common/DialogoConfirmacao';
import { NotificacaoSnackbar } from '../components/common/NotificacaoSnackbar';
import { BotoesFormularioDetalhes } from '../components/common/BotoesFormularioDetalhes';
import { DetalhesHeader } from '../components/layout/DetalhesHeader';
import {
  CampoTexto,
  CampoTelefone,
  CampoTextoMultilinha,
} from '../components/form';
import { FornecedorForm } from '../types/fornecedor';
import { SituacaoEnum } from '../enums/SituacaoEnum';
import { TipoPessoaEnum } from '../enums/TipoPessoaEnum';
import { SeveridadeAlertaEnum } from '../enums/SeveridadeAlertaEnum';
import {
  LABEL_CNPJ,
  LABEL_CPF,
  LABEL_EMAIL,
  LABEL_NOME_FANTASIA,
} from '../constants/textos';
import {
  formatarCpf,
  formatarCnpj,
  formatarTelefone,
  validarCpf,
  validarCnpj,
  limparDigitos,
} from '../utils/documentos';
import {
  LIMITES_CAMPOS,
  limparCnpjAlfanumerico,
  mascaraEmail,
  telefoneValido,
} from '../utils/mascaras';
import { clonarObjeto, obterMensagemErroApi } from '../utils/formatadores';

const formVazio: FornecedorForm = {
  tipoPessoa: TipoPessoaEnum.PJ,
  documento: '',
  nomeRazaoSocial: '',
  nomeFantasia: '',
  email: '',
  telefone: '',
  observacoes: '',
};

export const FornecedorDetalhesPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const isNovo = location.pathname.includes('/fornecedores/novo');
  const isEdicao = location.pathname.includes('/fornecedores/editar/');
  const isVisualizacao = !isNovo && !isEdicao;

  const [carregando, setCarregando] = useState(false);
  const [situacaoFornecedor, setSituacaoFornecedor] = useState<string>(SituacaoEnum.ATIVO);
  const [formData, setFormData] = useState<FornecedorForm>(formVazio);
  const [initialFormData, setInitialFormData] = useState<FornecedorForm | null>(null);
  const [formErro, setFormErro] = useState<string | null>(null);
  const [confirmInativarOpen, setConfirmInativarOpen] = useState(false);
  const nomeInputRef = useRef<HTMLInputElement | null>(null);

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: SeveridadeAlertaEnum;
  }>({
    open: false,
    message: '',
    severity: SeveridadeAlertaEnum.SUCCESS,
  });

  const {
    data: fornecedorCarregado,
    isLoading: carregandoQuery,
    refetch: refetchFornecedor,
  } = useQuery({
    queryKey: ['fornecedor', id],
    queryFn: async () => {
      if (!id || isNovo) {
        return null;
      }
      const res = await api.get(`/fornecedores/${id}`);
      return res.data?.dados;
    },
    enabled: Boolean(id && !isNovo),
    staleTime: 0,
  });

  useEffect(() => {
    if (id && !isNovo) {
      refetchFornecedor();
    }
  }, [location.pathname, id, isNovo, refetchFornecedor]);

  useEffect(() => {
    if (isNovo) {
      setFormData(formVazio);
      setInitialFormData(clonarObjeto(formVazio));
      setSituacaoFornecedor(SituacaoEnum.ATIVO);
      setFormErro(null);
      return;
    }

    if (fornecedorCarregado) {
      setSituacaoFornecedor(fornecedorCarregado.situacao || SituacaoEnum.ATIVO);

      let tipo = TipoPessoaEnum.PJ;
      let docFormatado = formatarCnpj(fornecedorCarregado.documento || '');
      if (fornecedorCarregado.tipoPessoa === TipoPessoaEnum.PF) {
        tipo = TipoPessoaEnum.PF;
        docFormatado = formatarCpf(fornecedorCarregado.documento || '');
      }

      const loadedForm: FornecedorForm = {
        tipoPessoa: tipo,
        documento: docFormatado,
        nomeRazaoSocial: fornecedorCarregado.nomeRazaoSocial || '',
        nomeFantasia: fornecedorCarregado.nomeFantasia || '',
        email: fornecedorCarregado.email || '',
        telefone: formatarTelefone(fornecedorCarregado.telefone || ''),
        observacoes: fornecedorCarregado.observacoes || '',
        versao: fornecedorCarregado.versao,
      };

      setFormData(loadedForm);
      setInitialFormData(clonarObjeto(loadedForm));
      setFormErro(null);
    }
  }, [fornecedorCarregado, isNovo]);

  useEffect(() => {
    setCarregando(carregandoQuery);
  }, [carregandoQuery]);

  const isModified = useMemo(() => {
    if (!initialFormData) {
      return false;
    }
    return JSON.stringify(formData) !== JSON.stringify(initialFormData);
  }, [formData, initialFormData]);

  const documentoInvalido = useMemo(() => {
    if (formData.tipoPessoa === TipoPessoaEnum.PF) {
      const docLimpo = limparDigitos(formData.documento);
      if (!docLimpo) {
        return false;
      }
      return docLimpo.length === 11 && !validarCpf(docLimpo);
    }
    const cnpjLimpo = limparCnpjAlfanumerico(formData.documento);
    if (!cnpjLimpo) {
      return false;
    }
    return cnpjLimpo.length === 14 && !validarCnpj(cnpjLimpo);
  }, [formData.documento, formData.tipoPessoa]);

  const formularioValido = useMemo(() => {
    if (!formData.nomeRazaoSocial.trim()) {
      return false;
    }
    if (formData.tipoPessoa === TipoPessoaEnum.PF) {
      const docLimpo = limparDigitos(formData.documento);
      if (docLimpo.length > 0 && (docLimpo.length !== 11 || !validarCpf(docLimpo))) {
        return false;
      }
    } else {
      const cnpjLimpo = limparCnpjAlfanumerico(formData.documento);
      if (cnpjLimpo.length > 0 && (cnpjLimpo.length !== 14 || !validarCnpj(cnpjLimpo))) {
        return false;
      }
    }

    if (!telefoneValido(formData.telefone)) {
      return false;
    }

    return true;
  }, [formData]);

  const salvarMutation = useMutation({
    mutationFn: async () => {
      let documentoLimpo = limparCnpjAlfanumerico(formData.documento);
      if (formData.tipoPessoa === TipoPessoaEnum.PF) {
        documentoLimpo = limparDigitos(formData.documento);
      }

      const payload = {
        tipoPessoa: formData.tipoPessoa,
        documento: documentoLimpo || null,
        nomeRazaoSocial: formData.nomeRazaoSocial.trim(),
        nomeFantasia: formData.nomeFantasia.trim() || null,
        email: formData.email.trim() || null,
        telefone: limparDigitos(formData.telefone) || null,
        observacoes: formData.observacoes.trim() || null,
        versao: formData.versao,
      };

      if (!isNovo && id) {
        const res = await api.put(`/fornecedores/${id}`, payload);
        return res.data;
      }
      const res = await api.post('/fornecedores', payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['fornecedores'] });
      queryClient.invalidateQueries({ queryKey: ['/fornecedores'] });
      const fornecedorSalvoId = data.dados?.id || id;

      let mensagemPadrao = 'Fornecedor atualizado com sucesso!';
      if (isNovo) {
        mensagemPadrao = 'Fornecedor cadastrado com sucesso!';
      }

      setSnackbar({
        open: true,
        message: data.mensagem || mensagemPadrao,
        severity: SeveridadeAlertaEnum.SUCCESS,
      });

      navigate(`/fornecedores/visualizar/${fornecedorSalvoId}`, { replace: true });
    },
    onError: (err: any) => {
      setFormErro(obterMensagemErroApi(err, 'Erro ao salvar o fornecedor. Verifique os dados informados.'));
    },
  });

  const situacaoMutation = useMutation({
    mutationFn: async ({ novoStatus }: { novoStatus: SituacaoEnum }) => {
      const res = await api.patch(`/fornecedores/${id}/situacao`, { situacao: novoStatus });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['fornecedores'] });
      queryClient.invalidateQueries({ queryKey: ['/fornecedores'] });
      setConfirmInativarOpen(false);

      const novoStatus = situacaoFornecedor === SituacaoEnum.ATIVO
        ? SituacaoEnum.INATIVO
        : SituacaoEnum.ATIVO;
      setSituacaoFornecedor(novoStatus);

      setSnackbar({
        open: true,
        message: data.mensagem || 'Situação do fornecedor alterada com sucesso!',
        severity: SeveridadeAlertaEnum.SUCCESS,
      });
    },
    onError: (err: any) => {
      setSnackbar({
        open: true,
        message: obterMensagemErroApi(err, 'Erro ao alterar situação do fornecedor.'),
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

  let tituloPagina = 'Novo Cadastro de Fornecedor';
  let subtituloPagina = 'Preencha os campos para cadastrar um novo fornecedor';
  if (isVisualizacao) {
    const nomeExibicao = formData.nomeFantasia || formData.nomeRazaoSocial || `Fornecedor #${id}`;
    tituloPagina = `Visualizando: ${nomeExibicao}`;
    subtituloPagina = 'Ficha cadastral completa do fornecedor';
  } else if (isEdicao) {
    const nomeExibicao = formData.nomeFantasia || formData.nomeRazaoSocial || `Fornecedor #${id}`;
    tituloPagina = `Alterando: ${nomeExibicao}`;
    subtituloPagina = 'Atualização dos dados cadastrais do fornecedor';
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
      navigate(`/fornecedores/visualizar/${id}`, { replace: true });
      return;
    }
    navigate('/fornecedores');
  };

  const botoesAcao = (
    <BotoesFormularioDetalhes
      isVisualizacao={isVisualizacao}
      isEdicao={isEdicao}
      isNovo={isNovo}
      situacao={situacaoFornecedor}
      textoInativar="Inativar fornecedor"
      textoReativar="Reativar fornecedor"
      textoSalvar="Salvar Fornecedor"
      corBotaoInativar="error"
      salvando={salvarMutation.isPending}
      desabilitarSalvar={desabilitarSalvar}
      onAbrirDialogoSituacao={() => setConfirmInativarOpen(true)}
      toIrParaEdicao={`/fornecedores/editar/${id}`}
      onIrParaEdicao={() => navigate(`/fornecedores/editar/${id}`, { replace: true })}
      onCancelar={handleCancelar}
      onSalvar={() => salvarMutation.mutate()}
    />
  );

  const isPessoaFisica = formData.tipoPessoa === TipoPessoaEnum.PF;
  const isPessoaJuridica = formData.tipoPessoa === TipoPessoaEnum.PJ;

  const labelDocumento = isPessoaFisica ? LABEL_CPF : LABEL_CNPJ;
  const labelNomeRazaoSocial = isPessoaFisica ? 'Nome Completo' : 'Razão Social';
  const formatadorDocumento = isPessoaFisica ? formatarCpf : formatarCnpj;
  const limiteDocumento = isPessoaFisica ? LIMITES_CAMPOS.CPF : LIMITES_CAMPOS.CNPJ;
  const descricaoTipoPessoa = isPessoaFisica ? 'Pessoa Física (PF)' : 'Pessoa Jurídica (PJ)';
  const helperDocumento = documentoInvalido
    ? `${labelDocumento} inválido`
    : 'Apenas números ou formato padrão (opcional)';

  let tituloDialogoSituacao = 'Reativar Fornecedor';
  let textoConfirmarDialogo = 'Confirmar Reativação';
  let corConfirmarDialogo: 'error' | 'success' = 'success';
  let conteudoDialogoSituacao: React.ReactNode = (
    <Typography variant="body1">
      Deseja reativar o fornecedor <strong>{formData.nomeRazaoSocial}</strong>? Ele voltará a ficar disponível para seleção no estoque.
    </Typography>
  );

  if (situacaoFornecedor === SituacaoEnum.ATIVO) {
    tituloDialogoSituacao = 'Inativar Fornecedor';
    textoConfirmarDialogo = 'Confirmar Inativação';
    corConfirmarDialogo = 'error';
    conteudoDialogoSituacao = (
      <Typography variant="body1">
        Deseja inativar o fornecedor <strong>{formData.nomeRazaoSocial}</strong>?
        <br />
        <br />
        Ele não poderá ser selecionado em novas entradas de estoque, mas todo o histórico será preservado.
      </Typography>
    );
  }

  return (
    <Box>
      <DetalhesHeader
        titulo={tituloPagina}
        subtitulo={subtituloPagina}
        situacao={situacaoFornecedor}
        exibirSituacao={!isNovo}
        corInativo="error"
        voltarPara="/fornecedores"
        onVoltar={() => navigate(-1)}
        acoes={botoesAcao}
      />

      <Paper sx={{ mb: 3 }} elevation={1}>
        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          <Render podeExibir={formErro}>
            <Alerta
              severity={SeveridadeAlertaEnum.ERROR}
              onClose={() => setFormErro(null)}
            >
              {formErro}
            </Alerta>
          </Render>

          <Grid container spacing={2}>
            <Grid
              size={{ xs: 12 }}
              sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1, sm: 2 }, mb: 1 }}
            >
              {isVisualizacao ? (
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                  Tipo de Pessoa: {descricaoTipoPessoa}
                </Typography>
              ) : (
                <>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    Tipo de Pessoa:
                  </Typography>
                  <ToggleButtonGroup
                    value={formData.tipoPessoa}
                    exclusive
                    size="small"
                    disabled={salvarMutation.isPending}
                    onChange={(_, val) => {
                      if (val) {
                        setFormData((prev) => ({
                          ...prev,
                          tipoPessoa: val,
                          documento: '',
                        }));
                        requestAnimationFrame(() => {
                          nomeInputRef.current?.focus();
                        });
                      }
                    }}
                  >
                    <ToggleButton value={TipoPessoaEnum.PF}>
                      <PersonIcon sx={{ mr: 0.5, fontSize: 18 }} /> Pessoa Física (PF)
                    </ToggleButton>
                    <ToggleButton value={TipoPessoaEnum.PJ}>
                      <BusinessIcon sx={{ mr: 0.5, fontSize: 18 }} /> Pessoa Jurídica (PJ)
                    </ToggleButton>
                  </ToggleButtonGroup>
                </>
              )}
            </Grid>

            <Grid size={{ xs: 12 }}>
              <CampoTexto
                visualizando={isVisualizacao}
                autoFocus={!isVisualizacao}
                required
                label={labelNomeRazaoSocial}
                valor={formData.nomeRazaoSocial}
                maxLength={LIMITES_CAMPOS.RAZAO_SOCIAL}
                disabled={salvarMutation.isPending}
                slotProps={{
                  htmlInput: {
                    ref: nomeInputRef,
                  },
                }}
                onChange={(val) => setFormData({ ...formData, nomeRazaoSocial: val })}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <CampoTexto
                visualizando={isVisualizacao}
                label={labelDocumento}
                valor={formData.documento}
                formatador={formatadorDocumento}
                maxLength={limiteDocumento}
                error={documentoInvalido}
                disabled={salvarMutation.isPending}
                helperText={helperDocumento}
                onChange={(val) => setFormData({ ...formData, documento: val })}
              />
            </Grid>

            <Render podeExibir={isPessoaJuridica}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <CampoTexto
                  visualizando={isVisualizacao}
                  label={LABEL_NOME_FANTASIA}
                  valor={formData.nomeFantasia}
                  maxLength={LIMITES_CAMPOS.NOME_FANTASIA}
                  disabled={salvarMutation.isPending}
                  onChange={(val) => setFormData({ ...formData, nomeFantasia: val })}
                />
              </Grid>
            </Render>

            <Grid size={{ xs: 12, sm: 6 }}>
              <CampoTexto
                visualizando={isVisualizacao}
                type="email"
                label={LABEL_EMAIL}
                valor={formData.email}
                formatador={mascaraEmail}
                maxLength={LIMITES_CAMPOS.EMAIL}
                disabled={salvarMutation.isPending}
                onChange={(val) => setFormData({ ...formData, email: val })}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <CampoTelefone
                visualizando={isVisualizacao}
                label="Telefone"
                valor={formData.telefone}
                disabled={salvarMutation.isPending}
                onChange={(val) => setFormData({ ...formData, telefone: val })}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <CampoTextoMultilinha
                visualizando={isVisualizacao}
                label="Observações"
                valor={formData.observacoes}
                maxLength={500}
                rows={3}
                disabled={salvarMutation.isPending}
                onChange={(val) => setFormData({ ...formData, observacoes: val })}
              />
            </Grid>
          </Grid>
        </Box>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            flexWrap: 'wrap',
            gap: 1.5,
            p: { xs: 2, sm: 2.5 },
            borderTop: 1,
            borderColor: 'divider',
          }}
        >
          {botoesAcao}
        </Box>
      </Paper>

      <DialogoConfirmacao
        open={confirmInativarOpen}
        titulo={tituloDialogoSituacao}
        conteudo={conteudoDialogoSituacao}
        textoConfirmar={textoConfirmarDialogo}
        corConfirmar={corConfirmarDialogo}
        carregando={situacaoMutation.isPending}
        onCancelar={() => setConfirmInativarOpen(false)}
        onConfirmar={() => {
          const novoStatus = situacaoFornecedor === SituacaoEnum.ATIVO
            ? SituacaoEnum.INATIVO
            : SituacaoEnum.ATIVO;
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

export default FornecedorDetalhesPage;
