import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Box,
  Typography,
  Paper,
  CircularProgress,
  Tabs,
  Tab,
  ToggleButtonGroup,
  ToggleButton,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import PersonIcon from '@mui/icons-material/Person';
import BusinessIcon from '@mui/icons-material/Business';
import HomeIcon from '@mui/icons-material/Home';
import ContactPhoneIcon from '@mui/icons-material/ContactPhone';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { CampoVisualizacao } from '../components/common/CampoVisualizacao';
import { Alerta } from '../components/common/Alerta';
import { Render } from '../components/common/Render';
import { SituacaoChip } from '../components/common/SituacaoChip';
import { DialogoConfirmacao } from '../components/common/DialogoConfirmacao';
import { NotificacaoSnackbar } from '../components/common/NotificacaoSnackbar';
import { BotoesFormularioDetalhes } from '../components/common/BotoesFormularioDetalhes';
import { DetalhesHeader } from '../components/layout/DetalhesHeader';
import { TabEnderecosCliente } from '../components/cliente/TabEnderecosCliente';
import { TabContatosCliente } from '../components/cliente/TabContatosCliente';
import {
  CampoTexto,
  CampoData,
  CampoTelefone,
  CampoAnexo,
} from '../components/form';
import { ClienteForm, ClienteDadosIniciais } from '../types/cliente';
import { SituacaoEnum } from '../enums/SituacaoEnum';
import { TipoPessoaEnum } from '../enums/TipoPessoaEnum';
import { SeveridadeAlertaEnum } from '../enums/SeveridadeAlertaEnum';
import {
  LABEL_CNPJ,
  LABEL_CPF,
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

const formVazio: ClienteForm = {
  tipoPessoa: TipoPessoaEnum.PF,
  documento: '',
  nomeRazaoSocial: '',
  nomeFantasia: '',
  inscricaoEstadual: '',
  dataNascimento: '',
  email: '',
  telefone: '',
  arquivoId: null,
  arquivo: null,
};

export interface ClienteDetalhesEmbutidoProps {
  modo: 'novo' | 'visualizar' | 'editar';
  clienteId?: number | null;
  onAlterarModo?: (modo: 'visualizar' | 'editar') => void;
  onSalvo?: (cliente: any) => void;
  onCancelarNovo?: () => void;
}

export interface ClienteDetalhesPageProps {
  embutido?: ClienteDetalhesEmbutidoProps;
}

export const ClienteDetalhesPage: React.FC<ClienteDetalhesPageProps> = ({ embutido }) => {
  const { id: routeId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const ehEmbutido = Boolean(embutido);
  const id = ehEmbutido ? (embutido?.clienteId ? String(embutido.clienteId) : undefined) : routeId;
  const isNovo = ehEmbutido ? embutido?.modo === 'novo' : location.pathname.includes('/clientes/novo');
  const isEdicao = ehEmbutido ? embutido?.modo === 'editar' : location.pathname.includes('/clientes/editar/');
  const isVisualizacao = !isNovo && !isEdicao;

  const [abaAtiva, setAbaAtiva] = useState(0);
  const [totalEnderecos, setTotalEnderecos] = useState(0);
  const [totalContatos, setTotalContatos] = useState(0);
  const [editandoEnderecos, setEditandoEnderecos] = useState(false);
  const [editandoContatos, setEditandoContatos] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [situacaoCliente, setSituacaoCliente] = useState<string>(SituacaoEnum.ATIVO);
  const [formData, setFormData] = useState<ClienteForm>(formVazio);
  const [initialFormData, setInitialFormData] = useState<ClienteForm | null>(null);
  const [formErro, setFormErro] = useState<string | null>(null);
  const [dataNascimentoErro, setDataNascimentoErro] = useState(false);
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

  const { data: dadosIniciais } = useQuery<ClienteDadosIniciais>({
    queryKey: ['clientes-dados-iniciais'],
    queryFn: async () => {
      const res = await api.get('/clientes/dadosIniciais');
      return res.data?.dados;
    },
  });

  const {
    data: clienteCarregado,
    isLoading: carregandoQuery,
    refetch: refetchCliente,
  } = useQuery({
    queryKey: ['cliente', id],
    queryFn: async () => {
      if (!id || isNovo) {
        return null;
      }
      const res = await api.get(`/clientes/${id}`);
      return res.data?.dados;
    },
    enabled: Boolean(id && !isNovo),
    staleTime: 0,
  });

  useEffect(() => {
    if (id && !isNovo) {
      refetchCliente();
    }
  }, [location.pathname, id, isNovo, refetchCliente]);

  useEffect(() => {
    if (isNovo) {
      setAbaAtiva(0);
      setTotalEnderecos(0);
      setTotalContatos(0);
      setFormData(formVazio);
      setInitialFormData(clonarObjeto(formVazio));
      setSituacaoCliente(SituacaoEnum.ATIVO);
      setDataNascimentoErro(false);
      setFormErro(null);
      return;
    }

    if (clienteCarregado) {
      setSituacaoCliente(clienteCarregado.situacao || SituacaoEnum.ATIVO);
      setTotalEnderecos(Array.isArray(clienteCarregado.enderecos) ? clienteCarregado.enderecos.length : 0);
      setTotalContatos(Array.isArray(clienteCarregado.contatos) ? clienteCarregado.contatos.length : 0);

      let tipo = TipoPessoaEnum.PJ;
      let docFormatado = formatarCnpj(clienteCarregado.documento || '');
      if (clienteCarregado.tipoPessoa === TipoPessoaEnum.PF) {
        tipo = TipoPessoaEnum.PF;
        docFormatado = formatarCpf(clienteCarregado.documento || '');
      }

      let dataNasc = '';
      if (clienteCarregado.dataNascimento) {
        dataNasc = clienteCarregado.dataNascimento.substring(0, 10);
      }

      const loadedForm: ClienteForm = {
        tipoPessoa: tipo,
        documento: docFormatado,
        nomeRazaoSocial: clienteCarregado.nomeRazaoSocial || '',
        nomeFantasia: clienteCarregado.nomeFantasia || '',
        inscricaoEstadual: clienteCarregado.inscricaoEstadual || '',
        dataNascimento: dataNasc,
        email: clienteCarregado.email || '',
        telefone: formatarTelefone(clienteCarregado.telefone || ''),
        versao: clienteCarregado.versao,
        arquivoId: clienteCarregado.arquivoId || null,
        arquivo: clienteCarregado.arquivo || null,
      };

      setFormData(loadedForm);
      setInitialFormData(clonarObjeto(loadedForm));
      setDataNascimentoErro(false);
      setFormErro(null);
    }
  }, [clienteCarregado, isNovo]);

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
      if (dataNascimentoErro) {
        return false;
      }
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
      if (dataNascimentoErro) {
        return false;
      }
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
  }, [formData, dataNascimentoErro]);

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
        inscricaoEstadual: formData.inscricaoEstadual.trim() || null,
        dataNascimento: formData.dataNascimento || null,
        email: formData.email.trim() || null,
        telefone: limparDigitos(formData.telefone) || null,
        versao: formData.versao,
        arquivoId: formData.arquivoId,
      };

      if (!isNovo && id) {
        const res = await api.put(`/clientes/${id}`, payload);
        return res.data;
      }
      const res = await api.post('/clientes', payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['clientes'] });
      queryClient.invalidateQueries({ queryKey: ['/clientes'] });
      const clienteSalvoId = data.dados?.id || id;

      let mensagemPadrao = 'Cliente atualizado com sucesso!';
      if (isNovo) {
        mensagemPadrao = 'Cliente cadastrado com sucesso!';
      }

      setSnackbar({
        open: true,
        message: data.mensagem || mensagemPadrao,
        severity: SeveridadeAlertaEnum.SUCCESS,
      });

      if (ehEmbutido) {
        embutido?.onSalvo?.(data.dados);
        return;
      }

      navigate(`/clientes/visualizar/${clienteSalvoId}`, { replace: true });
    },
    onError: (err: any) => {
      setFormErro(obterMensagemErroApi(err, 'Erro ao salvar o cliente. Verifique os dados informados.'));
    },
  });

  const situacaoMutation = useMutation({
    mutationFn: async ({ novoStatus }: { novoStatus: SituacaoEnum }) => {
      const res = await api.patch(`/clientes/${id}/situacao`, { situacao: novoStatus });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['clientes'] });
      queryClient.invalidateQueries({ queryKey: ['/clientes'] });
      setConfirmInativarOpen(false);

      let novoStatus = SituacaoEnum.ATIVO;
      if (situacaoCliente === SituacaoEnum.ATIVO) {
        novoStatus = SituacaoEnum.INATIVO;
      }
      setSituacaoCliente(novoStatus);

      setSnackbar({
        open: true,
        message: data.mensagem || 'Situação do cliente alterada com sucesso!',
        severity: SeveridadeAlertaEnum.SUCCESS,
      });
    },
    onError: (err: any) => {
      setSnackbar({
        open: true,
        message: obterMensagemErroApi(err, 'Erro ao alterar situação do cliente.'),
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

  let tituloPagina = 'Novo Cadastro de Cliente';
  let subtituloPagina = 'Preencha os campos para cadastrar um novo cliente';
  if (isVisualizacao) {
    const nomeExibicao = formData.nomeFantasia || formData.nomeRazaoSocial || `Cliente #${id}`;
    tituloPagina = `Visualizando: ${nomeExibicao}`;
    subtituloPagina = 'Ficha cadastral completa do cliente';
  } else if (isEdicao) {
    const nomeExibicao = formData.nomeFantasia || formData.nomeRazaoSocial || `Cliente #${id}`;
    tituloPagina = `Alterando: ${nomeExibicao}`;
    subtituloPagina = 'Atualização dos dados cadastrais do cliente';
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
      if (ehEmbutido) {
        embutido?.onAlterarModo?.('visualizar');
        return;
      }
      navigate(`/clientes/visualizar/${id}`, { replace: true });
      return;
    }
    if (ehEmbutido) {
      embutido?.onCancelarNovo?.();
      return;
    }
    navigate('/clientes');
  };

  const botoesAcao = (
    <BotoesFormularioDetalhes
      isVisualizacao={isVisualizacao}
      isEdicao={isEdicao}
      isNovo={isNovo}
      situacao={situacaoCliente}
      textoInativar="Inativar cliente"
      textoReativar="Reativar cliente"
      textoSalvar="Salvar Cliente"
      corBotaoInativar="error"
      salvando={salvarMutation.isPending}
      desabilitarSalvar={desabilitarSalvar}
      onAbrirDialogoSituacao={() => setConfirmInativarOpen(true)}
      toIrParaEdicao={ehEmbutido ? undefined : `/clientes/editar/${id}`}
      onIrParaEdicao={() => {
        if (ehEmbutido) {
          embutido?.onAlterarModo?.('editar');
          return;
        }
        navigate(`/clientes/editar/${id}`, { replace: true });
      }}
      onCancelar={handleCancelar}
      onSalvar={() => salvarMutation.mutate()}
    />
  );

  const isPessoaFisica = formData.tipoPessoa === TipoPessoaEnum.PF;
  const isPessoaJuridica = formData.tipoPessoa === TipoPessoaEnum.PJ;

  let descricaoTipoPessoa = 'Pessoa Jurídica (PJ)';
  let labelDocumento = LABEL_CNPJ;
  let labelNomeRazaoSocial = 'Razão Social';
  let formatadorDocumento = formatarCnpj;
  let limiteDocumento: number = LIMITES_CAMPOS.CNPJ;

  if (isPessoaFisica) {
    descricaoTipoPessoa = 'Pessoa Física (PF)';
    labelDocumento = LABEL_CPF;
    labelNomeRazaoSocial = 'Nome Completo';
    formatadorDocumento = formatarCpf;
    limiteDocumento = LIMITES_CAMPOS.CPF;
  }

  let helperDocumento = 'Apenas números ou formato padrão';
  if (documentoInvalido) {
    helperDocumento = `${labelDocumento} inválido`;
  }

  let campoTipoPessoa: React.ReactNode = (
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
            setDataNascimentoErro(false);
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
  );

  if (isVisualizacao) {
    campoTipoPessoa = (
      <CampoVisualizacao
        label="Tipo de Pessoa"
        valor={descricaoTipoPessoa}
      />
    );
  }

  let campoSecundarioDocumento: React.ReactNode = (
    <CampoTexto
      visualizando={isVisualizacao}
      label="Inscrição Estadual (IE)"
      valor={formData.inscricaoEstadual}
      maxLength={LIMITES_CAMPOS.INSCRICAO_ESTADUAL}
      disabled={salvarMutation.isPending}
      onChange={(val) => setFormData({ ...formData, inscricaoEstadual: val })}
    />
  );

  if (isPessoaFisica) {
    campoSecundarioDocumento = (
      <CampoData
        visualizando={isVisualizacao}
        label="Data de Nascimento"
        valor={formData.dataNascimento}
        disabled={salvarMutation.isPending}
        onErroChange={setDataNascimentoErro}
        onChange={(val) => setFormData({ ...formData, dataNascimento: val })}
      />
    );
  }

  let tituloDialogoSituacao = 'Reativar Cliente';
  let textoConfirmarDialogo = 'Confirmar Reativação';
  let corConfirmarDialogo: 'error' | 'success' = 'success';
  let conteudoDialogoSituacao: React.ReactNode = (
    <Typography variant="body1">
      Deseja reativar o cliente <strong>{formData.nomeRazaoSocial}</strong>? Ele voltará a ficar disponível para novas operações.
    </Typography>
  );

  if (situacaoCliente === SituacaoEnum.ATIVO) {
    tituloDialogoSituacao = 'Inativar Cliente';
    textoConfirmarDialogo = 'Confirmar Inativação';
    corConfirmarDialogo = 'error';
    conteudoDialogoSituacao = (
      <Typography variant="body1">
        Deseja inativar o cliente <strong>{formData.nomeRazaoSocial}</strong>?
        <br />
        <br />
        O cliente não poderá ser selecionado em novos pedidos ou transações, mas todos os registros e histórico serão preservados no banco de dados (exclusão lógica).
      </Typography>
    );
  }

  const handleConfirmarAlteracaoSituacao = () => {
    let novoStatus = SituacaoEnum.ATIVO;
    if (situacaoCliente === SituacaoEnum.ATIVO) {
      novoStatus = SituacaoEnum.INATIVO;
    }
    situacaoMutation.mutate({ novoStatus });
  };

  const editandoDadosGerais = isNovo || isEdicao;
  const algumaAbaEditando = editandoDadosGerais || editandoEnderecos || editandoContatos;

  return (
    <Box>
      <Render podeExibir={!ehEmbutido}>
        <DetalhesHeader
          titulo={tituloPagina}
          subtitulo={subtituloPagina}
          situacao={situacaoCliente}
          exibirSituacao={!isNovo}
          corInativo="error"
          voltarPara="/clientes"
          onVoltar={() => navigate(-1)}
          acoes={abaAtiva === 0 ? botoesAcao : undefined}
        />
      </Render>

      <Render podeExibir={ehEmbutido}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 1.5,
            mb: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {tituloPagina}
            </Typography>
            <Render podeExibir={!isNovo}>
              <SituacaoChip situacao={situacaoCliente} corInativo="error" />
            </Render>
          </Box>
          <Render podeExibir={abaAtiva === 0}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {botoesAcao}
            </Box>
          </Render>
        </Box>
      </Render>

      <Paper sx={{ mb: 3 }} elevation={1}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: { xs: 1, sm: 3 }, pt: 1 }}>
          <Tabs
            value={abaAtiva}
            onChange={(_, val) => {
              if (algumaAbaEditando && val !== abaAtiva) {
                return;
              }
              setAbaAtiva(val);
            }}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
          >
            <Tab
              icon={<PersonIcon />}
              iconPosition="start"
              label="Dados Gerais"
              disabled={editandoEnderecos || editandoContatos}
            />
            <Tab
              icon={<HomeIcon />}
              iconPosition="start"
              label={`Endereços (${totalEnderecos})`}
              disabled={isNovo || editandoDadosGerais || editandoContatos}
            />
            <Tab
              icon={<ContactPhoneIcon />}
              iconPosition="start"
              label={`Contatos (${totalContatos})`}
              disabled={isNovo || editandoDadosGerais || editandoEnderecos}
            />
          </Tabs>
        </Box>

        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          <Render podeExibir={formErro}>
            <Alerta
              severity={SeveridadeAlertaEnum.ERROR}
              onClose={() => setFormErro(null)}
            >
              {formErro}
            </Alerta>
          </Render>

          <Render podeExibir={abaAtiva === 0}>
            {() => (
              <Grid container spacing={2}>
              <Grid size={{ xs: 12 }} sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1, sm: 2 }, mb: 1 }}>
                {campoTipoPessoa}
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

              <Grid size={{ xs: 12, sm: 6 }}>
                {campoSecundarioDocumento}
              </Grid>

              <Render podeExibir={isPessoaJuridica}>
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
              </Render>

              <Grid size={{ xs: 12, sm: 6 }}>
                <CampoTexto
                  visualizando={isVisualizacao}
                  type="email"
                  label="E-mail Principal"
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
                  valor={formData.telefone}
                  disabled={salvarMutation.isPending}
                  onChange={(val) => setFormData({ ...formData, telefone: val })}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <CampoAnexo
                  visualizando={isVisualizacao}
                  labelVisualizacao="Documento / Anexo do Cliente"
                  labelUpload="Documento / Anexo do Cliente"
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
            )}
          </Render>

          <Render podeExibir={abaAtiva === 1 && !isNovo && Boolean(id)}>
            <TabEnderecosCliente
              clienteId={id!}
              tiposEndereco={dadosIniciais?.tiposEndereco || []}
              onTotalChange={setTotalEnderecos}
              onEditandoChange={setEditandoEnderecos}
              onNotificar={(message, severity) => setSnackbar({ open: true, message, severity })}
            />
          </Render>

          <Render podeExibir={abaAtiva === 2 && !isNovo && Boolean(id)}>
            <TabContatosCliente
              clienteId={id!}
              onTotalChange={setTotalContatos}
              onEditandoChange={setEditandoContatos}
              onNotificar={(message, severity) => setSnackbar({ open: true, message, severity })}
            />
          </Render>
        </Box>

        <Render podeExibir={abaAtiva === 0}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 1.5, p: { xs: 2, sm: 2.5 }, borderTop: 1, borderColor: 'divider' }}>
            {botoesAcao}
          </Box>
        </Render>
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

export default ClienteDetalhesPage;
