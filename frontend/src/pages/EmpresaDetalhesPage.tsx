import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  TextField,
  CircularProgress,
  MenuItem,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { FileUploadDropzone, ArquivoInfo } from '../components/common/FileUploadDropzone';
import { CampoVisualizacao } from '../components/common/CampoVisualizacao';
import { Alerta } from '../components/common/Alerta';
import { DialogoConfirmacao } from '../components/common/DialogoConfirmacao';
import { NotificacaoSnackbar } from '../components/common/NotificacaoSnackbar';
import { BotoesFormularioDetalhes } from '../components/common/BotoesFormularioDetalhes';
import { DetalhesHeader } from '../components/layout/DetalhesHeader';
import { EmpresaForm, EmpresaDadosIniciais } from '../types/empresa';
import { SituacaoEnum } from '../enums/SituacaoEnum';
import { SeveridadeAlertaEnum } from '../enums/SeveridadeAlertaEnum';
import {
  DICA_CEP_VIACEP,
  LABEL_CNPJ,
  LABEL_NOME_FANTASIA,
  LABEL_VISUALIZAR_ARQUIVO,
  MENSAGEM_SEM_ANEXO,
  UF_PADRAO,
} from '../constants/textos';
import { formatarCep, formatarCnpj, limparDigitos } from '../utils/documentos';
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
  uf: UF_PADRAO,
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

  const { data: dadosIniciais } = useQuery<EmpresaDadosIniciais>({
    queryKey: ['empresas-dados-iniciais'],
    queryFn: async () => {
      const res = await api.get('/empresas/dadosIniciais');
      return res.data?.dados;
    },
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
        uf: empresaCarregada.uf || UF_PADRAO,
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

  const handleBuscarCep = async (cepDigitado: string) => {
    const cepLimpo = limparDigitos(cepDigitado);
    if (cepLimpo.length !== 8) {
      return;
    }

    try {
      const res = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const dados = await res.json();
      if (!dados.erro) {
        setFormData((prev) => ({
          ...prev,
          logradouro: dados.logradouro || prev.logradouro,
          bairro: dados.bairro || prev.bairro,
          cidade: dados.localidade || prev.cidade,
          uf: dados.uf || prev.uf,
        }));
      }
    } catch (e) {
      console.warn('Erro ao consultar ViaCEP:', e);
    }
  };

  const isModified = useMemo(() => {
    if (!initialFormData) {
      return false;
    }
    return JSON.stringify(formData) !== JSON.stringify(initialFormData);
  }, [formData, initialFormData]);

  const salvarMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        ...formData,
        cnpj: limparDigitos(formData.cnpj),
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

  let previewAnexoEmpresa: React.ReactNode = (
    <Typography variant="body2" color="text.secondary">
      {MENSAGEM_SEM_ANEXO}
    </Typography>
  );
  if (formData.arquivo) {
    previewAnexoEmpresa = (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {formData.arquivo.nome} ({formData.arquivo.extensao.toUpperCase()})
        </Typography>
        <Button
          size="small"
          variant="text"
          onClick={() => window.open('/api/arquivos/' + formData.arquivo!.id + '/conteudo', '_blank')}
        >
          {LABEL_VISUALIZAR_ARQUIVO}
        </Button>
      </Box>
    );
  }

  let desabilitarSalvar = salvarMutation.isPending || !formData.razaoSocial.trim() || !formData.cnpj.trim();
  if (isEdicao && !isModified) {
    desabilitarSalvar = true;
  }

  const handleCancelar = () => {
    if (isEdicao) {
      if (initialFormData) {
        setFormData(clonarObjeto(initialFormData));
      }
      navigate(`/empresas/visualizar/${id}`);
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
      onIrParaEdicao={() => navigate(`/empresas/editar/${id}`)}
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
        onVoltar={() => navigate(-1)}
        acoes={botoesAcao}
      />

      <Paper sx={{ p: 3, mb: 3 }} elevation={1}>
        {formErro && (
          <Alerta
            severity={SeveridadeAlertaEnum.ERROR}
            onClose={() => setFormErro(null)}
          >
            {formErro}
          </Alerta>
        )}

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            {isVisualizacao && <CampoVisualizacao label={LABEL_CNPJ} valor={formData.cnpj} />}
            {!isVisualizacao && (
              <TextField
                required
                fullWidth
                label={LABEL_CNPJ}
                placeholder="00.000.000/0000-00"
                value={formData.cnpj}
                onChange={(e) => setFormData({ ...formData, cnpj: formatarCnpj(e.target.value) })}
                disabled={salvarMutation.isPending}
              />
            )}
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            {isVisualizacao && <CampoVisualizacao label="Inscrição Estadual" valor={formData.inscricaoEstadual} />}
            {!isVisualizacao && (
              <TextField
                fullWidth
                label="Inscrição Estadual"
                value={formData.inscricaoEstadual}
                onChange={(e) => setFormData({ ...formData, inscricaoEstadual: e.target.value })}
                disabled={salvarMutation.isPending}
              />
            )}
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            {isVisualizacao && <CampoVisualizacao label="Razão Social" valor={formData.razaoSocial} />}
            {!isVisualizacao && (
              <TextField
                required
                fullWidth
                label="Razão Social"
                value={formData.razaoSocial}
                onChange={(e) => setFormData({ ...formData, razaoSocial: e.target.value })}
                disabled={salvarMutation.isPending}
              />
            )}
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            {isVisualizacao && <CampoVisualizacao label={LABEL_NOME_FANTASIA} valor={formData.nomeFantasia} />}
            {!isVisualizacao && (
              <TextField
                fullWidth
                label={LABEL_NOME_FANTASIA}
                value={formData.nomeFantasia}
                onChange={(e) => setFormData({ ...formData, nomeFantasia: e.target.value })}
                disabled={salvarMutation.isPending}
              />
            )}
          </Grid>

          <Grid size={{ xs: 12, sm: 4 }}>
            {isVisualizacao && <CampoVisualizacao label="CEP" valor={formData.cep} />}
            {!isVisualizacao && (
              <TextField
                fullWidth
                label="CEP"
                value={formData.cep}
                onChange={(e) => setFormData({ ...formData, cep: formatarCep(e.target.value) })}
                onBlur={(e) => handleBuscarCep(e.target.value)}
                disabled={salvarMutation.isPending}
                helperText={DICA_CEP_VIACEP}
              />
            )}
          </Grid>

          <Grid size={{ xs: 12, sm: 4 }}>
            {isVisualizacao && <CampoVisualizacao label="Estado (UF)" valor={formData.uf} />}
            {!isVisualizacao && (
              <TextField
                select
                fullWidth
                label="Estado (UF)"
                value={formData.uf}
                onChange={(e) => setFormData({ ...formData, uf: e.target.value })}
                disabled={salvarMutation.isPending}
              >
                {(dadosIniciais?.ufs || []).map((u) => (
                  <MenuItem key={u.valor} value={u.valor}>
                    {u.descricao}
                  </MenuItem>
                ))}
              </TextField>
            )}
          </Grid>

          <Grid size={{ xs: 12, sm: 4 }}>
            {isVisualizacao && <CampoVisualizacao label="Cidade" valor={formData.cidade} />}
            {!isVisualizacao && (
              <TextField
                fullWidth
                label="Cidade"
                value={formData.cidade}
                onChange={(e) => setFormData({ ...formData, cidade: e.target.value })}
                disabled={salvarMutation.isPending}
              />
            )}
          </Grid>

          <Grid size={{ xs: 12, sm: 4 }}>
            {isVisualizacao && <CampoVisualizacao label="Bairro" valor={formData.bairro} />}
            {!isVisualizacao && (
              <TextField
                fullWidth
                label="Bairro"
                value={formData.bairro}
                onChange={(e) => setFormData({ ...formData, bairro: e.target.value })}
                disabled={salvarMutation.isPending}
              />
            )}
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            {isVisualizacao && <CampoVisualizacao label="Logradouro" valor={formData.logradouro} />}
            {!isVisualizacao && (
              <TextField
                fullWidth
                label="Logradouro (Rua, Av, etc)"
                value={formData.logradouro}
                onChange={(e) => setFormData({ ...formData, logradouro: e.target.value })}
                disabled={salvarMutation.isPending}
              />
            )}
          </Grid>

          <Grid size={{ xs: 12, sm: 2 }}>
            {isVisualizacao && <CampoVisualizacao label="Número" valor={formData.numero} />}
            {!isVisualizacao && (
              <TextField
                fullWidth
                label="Número"
                value={formData.numero}
                onChange={(e) => setFormData({ ...formData, numero: e.target.value })}
                disabled={salvarMutation.isPending}
              />
            )}
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            {isVisualizacao && <CampoVisualizacao label="Complemento" valor={formData.complemento} />}
            {!isVisualizacao && (
              <TextField
                fullWidth
                label="Complemento"
                value={formData.complemento}
                onChange={(e) => setFormData({ ...formData, complemento: e.target.value })}
                disabled={salvarMutation.isPending}
              />
            )}
          </Grid>

          <Grid size={{ xs: 12 }}>
            {isVisualizacao && (
              <CampoVisualizacao label="Documento / Anexo da Empresa">
                {previewAnexoEmpresa}
              </CampoVisualizacao>
            )}
            {!isVisualizacao && (
              <FileUploadDropzone
                label="Documento / Anexo da Empresa (PDF, Imagem, TXT)"
                arquivoId={formData.arquivoId}
                arquivoInicial={formData.arquivo}
                onArquivoAlterado={(arq) => {
                  if (arq) {
                    setFormData((prev) => ({ ...prev, arquivoId: arq.id, arquivo: arq }));
                  } else {
                    setFormData((prev) => ({ ...prev, arquivoId: null, arquivo: null }));
                  }
                }}
                disabled={salvarMutation.isPending}
              />
            )}
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 4, pt: 2, borderTop: 1, borderColor: 'divider' }}>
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
