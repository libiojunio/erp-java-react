import React, { useState, useEffect, useMemo } from 'react';
import { Box, Paper, Tabs, Tab } from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import HomeIcon from '@mui/icons-material/Home';
import ContactPhoneIcon from '@mui/icons-material/ContactPhone';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { CarregandoCentralizado } from '../../components/common/CarregandoCentralizado';
import { CabecalhoEmbutido } from '../../components/common/CabecalhoEmbutido';
import { DialogoSituacao } from '../../components/common/DialogoSituacao';
import { NotificacaoSnackbar } from '../../components/common/NotificacaoSnackbar';
import { BotoesFormularioDetalhes } from '../../components/common/BotoesFormularioDetalhes';
import { DetalhesHeader } from '../../components/layout/DetalhesHeader';
import { FormDadosCliente } from './FormDadosCliente';
import { TabEnderecosCliente } from './TabEnderecosCliente';
import { TabContatosCliente } from './TabContatosCliente';
import { useSnackbar } from '../../hooks/useSnackbar';
import { ClienteForm, ClienteDadosIniciais } from '../../types/cliente';
import { SituacaoEnum } from '../../enums/SituacaoEnum';
import { TipoPessoaEnum } from '../../enums/TipoPessoaEnum';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { useAuth } from '../../context/AuthContext';
import {
  formatarCpf,
  formatarCnpj,
  formatarTelefone,
  validarCpf,
  validarCnpj,
  limparDigitos,
} from '../../utils/documentos';
import { limparCnpjAlfanumerico, telefoneValido } from '../../utils/mascaras';
import { clonarObjeto, obterMensagemErroApi } from '../../utils/formatadores';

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
  const { temPermissao } = useAuth();
  const { snackbar, mostrarSnackbar, fecharSnackbar } = useSnackbar();

  const ehEmbutido = Boolean(embutido);
  const podeEscrever = temPermissao(
    ehEmbutido ? PermissaoEnum.ATENDIMENTO_RAPIDO_ESCRITA : PermissaoEnum.CLIENTES_ESCRITA,
  );
  const id = ehEmbutido ? (embutido?.clienteId ? String(embutido.clienteId) : undefined) : routeId;
  const isNovo = ehEmbutido ? embutido?.modo === 'novo' : location.pathname.includes('/clientes/novo');
  const isEdicao = ehEmbutido ? embutido?.modo === 'editar' : location.pathname.includes('/clientes/editar/');
  const isVisualizacao = !isNovo && !isEdicao;

  const [abaAtiva, setAbaAtiva] = useState(0);
  const [totalEnderecos, setTotalEnderecos] = useState(0);
  const [totalContatos, setTotalContatos] = useState(0);
  const [editandoEnderecos, setEditandoEnderecos] = useState(false);
  const [editandoContatos, setEditandoContatos] = useState(false);
  const [situacaoCliente, setSituacaoCliente] = useState<string>(SituacaoEnum.ATIVO);
  const [formData, setFormData] = useState<ClienteForm>(formVazio);
  const [initialFormData, setInitialFormData] = useState<ClienteForm | null>(null);
  const [formErro, setFormErro] = useState<string | null>(null);
  const [dataNascimentoErro, setDataNascimentoErro] = useState(false);
  const [confirmInativarOpen, setConfirmInativarOpen] = useState(false);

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
    error: erroQuery,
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
    if (erroQuery) {
      setFormErro(obterMensagemErroApi(erroQuery, 'Erro ao carregar os dados do cliente.'));
    }
  }, [erroQuery]);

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

      const tipo = clienteCarregado.tipoPessoa === TipoPessoaEnum.PF ? TipoPessoaEnum.PF : TipoPessoaEnum.PJ;
      const docFormatado =
        tipo === TipoPessoaEnum.PF
          ? formatarCpf(clienteCarregado.documento || '')
          : formatarCnpj(clienteCarregado.documento || '');
      const dataNasc = clienteCarregado.dataNascimento
        ? clienteCarregado.dataNascimento.substring(0, 10)
        : '';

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
      return Boolean(docLimpo && docLimpo.length === 11 && !validarCpf(docLimpo));
    }
    const cnpjLimpo = limparCnpjAlfanumerico(formData.documento);
    return Boolean(cnpjLimpo && cnpjLimpo.length === 14 && !validarCnpj(cnpjLimpo));
  }, [formData.documento, formData.tipoPessoa, dataNascimentoErro]);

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
    return telefoneValido(formData.telefone);
  }, [formData, dataNascimentoErro]);

  const salvarMutation = useMutation({
    mutationFn: async () => {
      const documentoLimpo =
        formData.tipoPessoa === TipoPessoaEnum.PF
          ? limparDigitos(formData.documento)
          : limparCnpjAlfanumerico(formData.documento);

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
      mostrarSnackbar(data.mensagem || (isNovo ? 'Cliente cadastrado com sucesso!' : 'Cliente atualizado com sucesso!'));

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
      setSituacaoCliente((prev) => (prev === SituacaoEnum.ATIVO ? SituacaoEnum.INATIVO : SituacaoEnum.ATIVO));
      mostrarSnackbar(data.mensagem || 'Situação do cliente alterada com sucesso!');
    },
    onError: (err: any) => {
      mostrarSnackbar(obterMensagemErroApi(err, 'Erro ao alterar situação do cliente.'), SeveridadeAlertaEnum.ERROR);
    },
  });

  if (carregandoQuery) {
    return <CarregandoCentralizado />;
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

  const desabilitarSalvar = salvarMutation.isPending || !formularioValido || (isEdicao && !isModified);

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
      podeEscrever={podeEscrever}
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
        <CabecalhoEmbutido
          titulo={tituloPagina}
          situacao={situacaoCliente}
          exibirSituacao={!isNovo}
          acoes={abaAtiva === 0 ? botoesAcao : undefined}
        />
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
            <Tab icon={<PersonIcon />} iconPosition="start" label="Dados Gerais" disabled={editandoEnderecos || editandoContatos} />
            <Tab icon={<HomeIcon />} iconPosition="start" label={`Endereços (${totalEnderecos})`} disabled={isNovo || editandoDadosGerais || editandoContatos} />
            <Tab icon={<ContactPhoneIcon />} iconPosition="start" label={`Contatos (${totalContatos})`} disabled={isNovo || editandoDadosGerais || editandoEnderecos} />
          </Tabs>
        </Box>

        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          <Render podeExibir={formErro}>
            <Alerta severity={SeveridadeAlertaEnum.ERROR} onClose={() => setFormErro(null)}>
              {formErro}
            </Alerta>
          </Render>

          <Render podeExibir={abaAtiva === 0}>
            <FormDadosCliente
              formData={formData}
              isVisualizacao={isVisualizacao}
              salvando={salvarMutation.isPending}
              documentoInvalido={documentoInvalido}
              onChange={setFormData}
              onDataNascimentoErroChange={setDataNascimentoErro}
            />
          </Render>

          <Render podeExibir={abaAtiva === 1 && !isNovo && Boolean(id)}>
            <TabEnderecosCliente
              clienteId={id!}
              tiposEndereco={dadosIniciais?.tiposEndereco || []}
              podeEscrever={podeEscrever}
              onTotalChange={setTotalEnderecos}
              onEditandoChange={setEditandoEnderecos}
              onNotificar={(message, severity) => mostrarSnackbar(message, severity)}
            />
          </Render>

          <Render podeExibir={abaAtiva === 2 && !isNovo && Boolean(id)}>
            <TabContatosCliente
              clienteId={id!}
              podeEscrever={podeEscrever}
              dadosGeraisContato={{
                nome: formData.nomeRazaoSocial,
                email: formData.email,
                telefone: formData.telefone,
              }}
              onTotalChange={setTotalContatos}
              onEditandoChange={setEditandoContatos}
              onNotificar={(message, severity) => mostrarSnackbar(message, severity)}
            />
          </Render>
        </Box>

        <Render podeExibir={abaAtiva === 0}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 1.5, p: { xs: 2, sm: 2.5 }, borderTop: 1, borderColor: 'divider' }}>
            {botoesAcao}
          </Box>
        </Render>
      </Paper>

      <DialogoSituacao
        open={confirmInativarOpen}
        entidade="Cliente"
        artigo="o"
        nomeRegistro={formData.nomeRazaoSocial}
        situacaoAtual={situacaoCliente}
        carregando={situacaoMutation.isPending}
        descricaoExtraInativar={
          <>
            <br />
            <br />
            O cliente não poderá ser selecionado em novos pedidos ou transações, mas todos os registros e histórico serão preservados no banco de dados (exclusão lógica).
          </>
        }
        onCancelar={() => setConfirmInativarOpen(false)}
        onConfirmar={(novoStatus) => situacaoMutation.mutate({ novoStatus })}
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

export default ClienteDetalhesPage;
