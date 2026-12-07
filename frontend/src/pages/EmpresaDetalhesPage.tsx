import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  CircularProgress,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { ArquivoInfo } from '../components/common/FileUploadDropzone';
import { Alerta } from '../components/common/Alerta';
import { Render } from '../components/common/Render';
import { DialogoConfirmacao } from '../components/common/DialogoConfirmacao';
import { NotificacaoSnackbar } from '../components/common/NotificacaoSnackbar';
import { BotoesFormularioDetalhes } from '../components/common/BotoesFormularioDetalhes';
import { DetalhesHeader } from '../components/layout/DetalhesHeader';
import {
  CampoTexto,
  CampoAnexo,
  CamposEndereco,
} from '../components/form';
import { EmpresaForm } from '../types/empresa';
import { SituacaoEnum } from '../enums/SituacaoEnum';
import { SeveridadeAlertaEnum } from '../enums/SeveridadeAlertaEnum';
import {
  LABEL_CNPJ,
  LABEL_NOME_FANTASIA,
} from '../constants/textos';
import { formatarCep, formatarCnpj, limparDigitos, validarCnpj } from '../utils/documentos';
import { LIMITES_CAMPOS, limparCnpjAlfanumerico } from '../utils/mascaras';
import { clonarObjeto, obterMensagemErroApi } from '../utils/formatadores';

const formVazio: EmpresaForm = {
  razaoSocial: '',
  nomeFantasia: '',
  cnpj: '',
  inscricaoEstadual: '',
  cep: '',
  logradouro: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  uf: '',
  arquivoId: null as number | null,
  arquivo: null as ArquivoInfo | null,
};

export const EmpresaDetalhesPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const isNovo = location.pathname.includes('/empresas/novo');
  const isEdicao = location.pathname.includes('/empresas/editar/');
  const isVisualizacao = !isNovo && !isEdicao;

  const [carregando, setCarregando] = useState(false);
  const [situacaoEmpresa, setSituacaoEmpresa] = useState<string>(SituacaoEnum.ATIVO);
  const [formData, setFormData] = useState<EmpresaForm>(formVazio);
  const [initialFormData, setInitialFormData] = useState<EmpresaForm | null>(null);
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

  const {
    data: empresaCarregada,
    isLoading: carregandoQuery,
    refetch: refetchEmpresa,
  } = useQuery({
    queryKey: ['empresa', id],
    queryFn: async () => {
      if (!id || isNovo) {
        return null;
      }
      const res = await api.get(`/empresas/${id}`);
      return res.data?.dados;
    },
    enabled: Boolean(id && !isNovo),
    staleTime: 0,
  });

  useEffect(() => {
    if (id && !isNovo) {
      refetchEmpresa();
    }
  }, [location.pathname, id, isNovo, refetchEmpresa]);

  useEffect(() => {
    if (isNovo) {
      setFormData(formVazio);
      setInitialFormData(clonarObjeto(formVazio));
      setSituacaoEmpresa(SituacaoEnum.ATIVO);
      setFormErro(null);
      return;
    }

    if (empresaCarregada) {
      setSituacaoEmpresa(empresaCarregada.situacao || SituacaoEnum.ATIVO);
      const loaded: EmpresaForm = {
        razaoSocial: empresaCarregada.razaoSocial || '',
        nomeFantasia: empresaCarregada.nomeFantasia || '',
        cnpj: formatarCnpj(empresaCarregada.cnpj || ''),
        inscricaoEstadual: empresaCarregada.inscricaoEstadual || '',
        cep: formatarCep(empresaCarregada.cep || ''),
        logradouro: empresaCarregada.logradouro || '',
        numero: empresaCarregada.numero || '',
        complemento: empresaCarregada.complemento || '',
        bairro: empresaCarregada.bairro || '',
        cidade: empresaCarregada.cidade || '',
        uf: empresaCarregada.uf || '',
        versao: empresaCarregada.versao,
        arquivoId: empresaCarregada.arquivoId || null,
        arquivo: empresaCarregada.arquivo || null,
      };
      setFormData(loaded);
      setInitialFormData(clonarObjeto(loaded));
      setFormErro(null);
    }
  }, [empresaCarregada, isNovo]);

  useEffect(() => {
    setCarregando(carregandoQuery);
  }, [carregandoQuery]);

  const isModified = useMemo(() => {
    if (!initialFormData) {
      return false;
    }
    return JSON.stringify(formData) !== JSON.stringify(initialFormData);
  }, [formData, initialFormData]);

  const cnpjInvalido = useMemo(() => {
    const cnpjLimpo = limparCnpjAlfanumerico(formData.cnpj);
    if (!cnpjLimpo) {
      return false;
    }
    return cnpjLimpo.length === 14 && !validarCnpj(cnpjLimpo);
  }, [formData.cnpj]);

  const salvarMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        ...formData,
        cnpj: limparCnpjAlfanumerico(formData.cnpj) || null,
        cep: limparDigitos(formData.cep),
      };

      if (!isNovo && id) {
        const res = await api.put(`/empresas/${id}`, payload);
        return res.data;
      }
      const res = await api.post('/empresas', payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['empresas'] });
      queryClient.invalidateQueries({ queryKey: ['/empresas'] });
      const empresaSalvaId = data.dados?.id || id;

      let mensagemPadrao = 'Empresa atualizada com sucesso!';
      if (isNovo) {
        mensagemPadrao = 'Empresa cadastrada com sucesso!';
      }

      setSnackbar({
        open: true,
        message: data.mensagem || mensagemPadrao,
        severity: SeveridadeAlertaEnum.SUCCESS,
      });

      navigate(`/empresas/visualizar/${empresaSalvaId}`, { replace: true });
    },
    onError: (err: any) => {
      setFormErro(obterMensagemErroApi(err, 'Erro ao salvar a empresa. Verifique os dados informados.'));
    },
  });

  const situacaoMutation = useMutation({
    mutationFn: async ({ novoStatus }: { novoStatus: string }) => {
      const res = await api.patch(`/empresas/${id}/situacao`, { situacao: novoStatus });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['empresas'] });
      queryClient.invalidateQueries({ queryKey: ['/empresas'] });
      setConfirmInativarOpen(false);

      let novoStatus = SituacaoEnum.ATIVO;
      if (situacaoEmpresa === SituacaoEnum.ATIVO) {
        novoStatus = SituacaoEnum.INATIVO;
      }
      setSituacaoEmpresa(novoStatus);

      setSnackbar({
        open: true,
        message: data.mensagem || 'Situação da empresa alterada com sucesso!',
        severity: SeveridadeAlertaEnum.SUCCESS,
      });
    },
    onError: (err: any) => {
      setSnackbar({
        open: true,
        message: obterMensagemErroApi(err, 'Erro ao alterar situação da empresa.'),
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

  let tituloPagina = 'Cadastrar Nova Empresa';
  let subtituloPagina = 'Preencha os dados abaixo para cadastrar uma nova unidade empresarial';
  if (isVisualizacao) {
    const nomeExibicao = formData.nomeFantasia || formData.razaoSocial || `Empresa #${id}`;
    tituloPagina = `Visualizando: ${nomeExibicao}`;
    subtituloPagina = 'Ficha cadastral da empresa';
  } else if (isEdicao) {
    const nomeExibicao = formData.nomeFantasia || formData.razaoSocial || `Empresa #${id}`;
    tituloPagina = `Alterando: ${nomeExibicao}`;
    subtituloPagina = 'Atualização dos dados da empresa filial/matriz';
  }

  let helperCnpj: string | undefined = undefined;
  if (cnpjInvalido) {
    helperCnpj = 'CNPJ inválido';
  }

  const cnpjLimpo = limparCnpjAlfanumerico(formData.cnpj);
  const cnpjPreenchidoInvalido = cnpjLimpo.length > 0 && (cnpjLimpo.length !== 14 || !validarCnpj(cnpjLimpo));

  let desabilitarSalvar = salvarMutation.isPending || !formData.razaoSocial.trim() || cnpjPreenchidoInvalido;
  if (isEdicao && !isModified) {
    desabilitarSalvar = true;
  }

  const handleCancelar = () => {
    if (isEdicao) {
      if (initialFormData) {
        setFormData(clonarObjeto(initialFormData));
      }
      navigate(`/empresas/visualizar/${id}`, { replace: true });
      return;
    }
    navigate('/empresas');
  };

  const botoesAcao = (
    <BotoesFormularioDetalhes
      isVisualizacao={isVisualizacao}
      isEdicao={isEdicao}
      isNovo={isNovo}
      situacao={situacaoEmpresa}
      textoInativar="Inativar empresa"
      textoReativar="Reativar empresa"
      textoSalvar="Salvar Empresa"
      corBotaoInativar="error"
      salvando={salvarMutation.isPending}
      desabilitarSalvar={desabilitarSalvar}
      onAbrirDialogoSituacao={() => setConfirmInativarOpen(true)}
      toIrParaEdicao={`/empresas/editar/${id}`}
      onIrParaEdicao={() => navigate(`/empresas/editar/${id}`, { replace: true })}
      onCancelar={handleCancelar}
      onSalvar={() => salvarMutation.mutate()}
    />
  );

  let tituloDialogoSituacao = 'Reativar Empresa';
  let textoConfirmarDialogo = 'Confirmar Reativação';
  let corConfirmarDialogo: 'error' | 'success' = 'success';
  let conteudoDialogoSituacao: React.ReactNode = (
    <Typography variant="body1">
      Deseja reativar a empresa <strong>{formData.razaoSocial}</strong>? Ela voltará a ficar disponível para novas operações.
    </Typography>
  );

  if (situacaoEmpresa === SituacaoEnum.ATIVO) {
    tituloDialogoSituacao = 'Inativar Empresa';
    textoConfirmarDialogo = 'Confirmar Inativação';
    corConfirmarDialogo = 'error';
    conteudoDialogoSituacao = (
      <Typography variant="body1">
        Deseja inativar a empresa <strong>{formData.razaoSocial}</strong>?
        <br />
        <br />
        A empresa não poderá ser selecionada para novas operações, mas todos os registros e histórico serão preservados no banco de dados (exclusão lógica).
      </Typography>
    );
  }

  const handleConfirmarAlteracaoSituacao = () => {
    let novoStatus = SituacaoEnum.ATIVO;
    if (situacaoEmpresa === SituacaoEnum.ATIVO) {
      novoStatus = SituacaoEnum.INATIVO;
    }
    situacaoMutation.mutate({ novoStatus });
  };

  return (
    <Box>
      <DetalhesHeader
        titulo={tituloPagina}
        subtitulo={subtituloPagina}
        situacao={situacaoEmpresa}
        exibirSituacao={!isNovo}
        corInativo="error"
        voltarPara="/empresas"
        onVoltar={() => navigate(-1)}
        acoes={botoesAcao}
      />

      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3 }} elevation={1}>
        <Render podeExibir={formErro}>
          <Alerta
            severity={SeveridadeAlertaEnum.ERROR}
            onClose={() => setFormErro(null)}
          >
            {formErro}
          </Alerta>
        </Render>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              visualizando={isVisualizacao}
              label={LABEL_CNPJ}
              placeholder="00.000.000/0000-00"
              valor={formData.cnpj}
              formatador={formatarCnpj}
              maxLength={LIMITES_CAMPOS.CNPJ}
              error={cnpjInvalido}
              helperText={helperCnpj}
              disabled={salvarMutation.isPending}
              onChange={(val) => setFormData({ ...formData, cnpj: val })}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              visualizando={isVisualizacao}
              label="Inscrição Estadual"
              valor={formData.inscricaoEstadual}
              maxLength={LIMITES_CAMPOS.INSCRICAO_ESTADUAL}
              disabled={salvarMutation.isPending}
              onChange={(val) => setFormData({ ...formData, inscricaoEstadual: val })}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <CampoTexto
              visualizando={isVisualizacao}
              required
              label="Razão Social"
              valor={formData.razaoSocial}
              maxLength={LIMITES_CAMPOS.RAZAO_SOCIAL}
              disabled={salvarMutation.isPending}
              onChange={(val) => setFormData({ ...formData, razaoSocial: val })}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <CampoTexto
              visualizando={isVisualizacao}
              label={LABEL_NOME_FANTASIA}
              valor={formData.nomeFantasia}
              maxLength={LIMITES_CAMPOS.NOME_FANTASIA}
              disabled={salvarMutation.isPending}
              onChange={(val) => setFormData({ ...formData, nomeFantasia: val })}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <CamposEndereco
              visualizando={isVisualizacao}
              endereco={formData}
              disabled={salvarMutation.isPending}
              onChange={(enderecoAtualizado) => setFormData(enderecoAtualizado)}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <CampoAnexo
              visualizando={isVisualizacao}
              labelVisualizacao="Documento / Anexo da Empresa"
              labelUpload="Documento / Anexo da Empresa"
              arquivoId={formData.arquivoId}
              arquivo={formData.arquivo}
              disabled={salvarMutation.isPending}
              onArquivoAlterado={(arq) => {
                if (arq) {
                  setFormData((prev) => ({ ...prev, arquivoId: arq.id, arquivo: arq }));
                } else {
                  setFormData((prev) => ({ ...prev, arquivoId: null, arquivo: null }));
                }
              }}
            />
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 1.5, mt: 4, pt: 2, borderTop: 1, borderColor: 'divider' }}>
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

export default EmpresaDetalhesPage;
