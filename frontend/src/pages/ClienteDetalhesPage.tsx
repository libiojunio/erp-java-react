import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  CircularProgress,
  Tabs,
  Tab,
  Card,
  CardContent,
  CardHeader,
  ToggleButtonGroup,
  ToggleButton,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AddIcon from '@mui/icons-material/Add';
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
import { BotaoTooltip } from '../components/common/BotaoTooltip';
import { DialogoConfirmacao } from '../components/common/DialogoConfirmacao';
import { NotificacaoSnackbar } from '../components/common/NotificacaoSnackbar';
import { BotoesFormularioDetalhes } from '../components/common/BotoesFormularioDetalhes';
import { DetalhesHeader } from '../components/layout/DetalhesHeader';
import {
  CampoTexto,
  CampoData,
  CampoTelefone,
  CampoAnexo,
  CamposEndereco,
} from '../components/form';
import { ClienteForm, EnderecoForm, ContatoForm, ClienteDadosIniciais } from '../types/cliente';
import { SituacaoEnum } from '../enums/SituacaoEnum';
import { TipoPessoaEnum } from '../enums/TipoPessoaEnum';
import { TipoEnderecoEnum } from '../enums/TipoEnderecoEnum';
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
  formatarCep,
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
  enderecos: [
    {
      tipo: TipoEnderecoEnum.PRINCIPAL,
      cep: '',
      logradouro: '',
      numero: '',
      complemento: '',
      bairro: '',
      cidade: '',
      uf: '',
    },
  ],
  contatos: [],
};

export const ClienteDetalhesPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const isNovo = location.pathname.includes('/clientes/novo');
  const isEdicao = location.pathname.includes('/clientes/editar/');
  const isVisualizacao = !isNovo && !isEdicao;

  const [abaAtiva, setAbaAtiva] = useState(0);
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
      setFormData(formVazio);
      setInitialFormData(clonarObjeto(formVazio));
      setSituacaoCliente(SituacaoEnum.ATIVO);
      setDataNascimentoErro(false);
      setFormErro(null);
      return;
    }

    if (clienteCarregado) {
      setSituacaoCliente(clienteCarregado.situacao || SituacaoEnum.ATIVO);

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
        enderecos: (clienteCarregado.enderecos || []).map((end: any) => ({
          id: end.id,
          tipo: end.tipo || TipoEnderecoEnum.PRINCIPAL,
          cep: formatarCep(end.cep || ''),
          logradouro: end.logradouro || '',
          numero: end.numero || '',
          complemento: end.complemento || '',
          bairro: end.bairro || '',
          cidade: end.cidade || '',
          uf: end.uf || '',
        })),
        contatos: (clienteCarregado.contatos || []).map((cto: any) => ({
          id: cto.id,
          nome: cto.nome || '',
          cargo: cto.cargo || '',
          email: cto.email || '',
          telefone: formatarTelefone(cto.telefone || ''),
        })),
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

  const handleAdicionarEndereco = () => {
    let novoTipo = TipoEnderecoEnum.PRINCIPAL;
    if (formData.enderecos.some((e) => e.tipo === TipoEnderecoEnum.PRINCIPAL)) {
      novoTipo = TipoEnderecoEnum.COBRANCA;
    }

    setFormData((prev) => ({
      ...prev,
      enderecos: [
        ...prev.enderecos,
        {
          tipo: novoTipo,
          cep: '',
          logradouro: '',
          numero: '',
          complemento: '',
          bairro: '',
          cidade: '',
          uf: '',
        },
      ],
    }));
  };

  const handleRemoverEndereco = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      enderecos: prev.enderecos.filter((_, i) => i !== index),
    }));
  };

  const handleSubstituirEndereco = (index: number, enderecoAtualizado: EnderecoForm) => {
    setFormData((prev) => {
      const novos = [...prev.enderecos];
      novos[index] = enderecoAtualizado;
      return { ...prev, enderecos: novos };
    });
  };

  const handleAdicionarContato = () => {
    setFormData((prev) => ({
      ...prev,
      contatos: [
        ...prev.contatos,
        {
          nome: '',
          cargo: '',
          email: '',
          telefone: '',
        },
      ],
    }));
  };

  const handleRemoverContato = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      contatos: prev.contatos.filter((_, i) => i !== index),
    }));
  };

  const handleAtualizarContato = (index: number, campo: keyof ContatoForm, valor: string) => {
    setFormData((prev) => {
      const novos = [...prev.contatos];
      novos[index] = { ...novos[index], [campo]: valor };
      return { ...prev, contatos: novos };
    });
  };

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

    if (formData.enderecos.length > 0) {
      const temPrincipal = formData.enderecos.some((e) => e.tipo === TipoEnderecoEnum.PRINCIPAL);
      if (!temPrincipal) {
        return false;
      }

      for (const end of formData.enderecos) {
        if (
          !end.cep.trim() ||
          !end.logradouro.trim() ||
          !end.bairro.trim() ||
          !end.cidade.trim() ||
          !end.uf.trim()
        ) {
          return false;
        }
      }
    }

    if (!telefoneValido(formData.telefone)) {
      return false;
    }

    for (const cto of formData.contatos) {
      if (!cto.nome.trim() || !telefoneValido(cto.telefone)) {
        return false;
      }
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
        enderecos: formData.enderecos.map((end) => ({
          ...end,
          cep: limparDigitos(end.cep),
        })),
        contatos: formData.contatos.map((cto) => ({
          ...cto,
          telefone: limparDigitos(cto.telefone),
        })),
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
      navigate(`/clientes/visualizar/${id}`, { replace: true });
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
      toIrParaEdicao={`/clientes/editar/${id}`}
      onIrParaEdicao={() => navigate(`/clientes/editar/${id}`, { replace: true })}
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

  let conteudoEnderecos: React.ReactNode = (
    <Alerta severity={SeveridadeAlertaEnum.INFO}>
      Nenhum endereço adicionado. Clique em &quot;Adicionar Endereço&quot; acima para registrar endereços de entrega, faturamento ou principal.
    </Alerta>
  );

  if (formData.enderecos.length > 0) {
    conteudoEnderecos = (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {formData.enderecos.map((end, idx) => {
          let botaoRemoverEndereco: React.ReactNode = undefined;
          if (!isVisualizacao) {
            botaoRemoverEndereco = (
              <BotaoTooltip
                titulo="Remover endereço"
                icone={<DeleteOutlineIcon fontSize="small" />}
                size="small"
                color="error"
                onClick={() => handleRemoverEndereco(idx)}
              />
            );
          }

          return (
            <Card key={idx} variant="outlined">
              <CardHeader
                title={`Endereço ${idx + 1}`}
                slotProps={{ title: { variant: 'subtitle2', fontWeight: 700 } }}
                action={botaoRemoverEndereco}
                sx={{
                  bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'grey.50'),
                  py: 1,
                }}
              />
              <CardContent sx={{ pt: 2 }}>
                <CamposEndereco
                  visualizando={isVisualizacao}
                  endereco={end}
                  exibirTipo
                  obrigatorio
                  size="small"
                  tiposEndereco={dadosIniciais?.tiposEndereco || []}
                  disabled={salvarMutation.isPending}
                  onChange={(enderecoAtualizado) => handleSubstituirEndereco(idx, enderecoAtualizado)}
                />
              </CardContent>
            </Card>
          );
        })}
      </Box>
    );
  }

  let conteudoContatos: React.ReactNode = (
    <Alerta severity={SeveridadeAlertaEnum.INFO}>
      Nenhum contato específico cadastrado. Clique no botão acima para adicionar contatos comerciais, financeiros ou de suporte.
    </Alerta>
  );

  if (formData.contatos.length > 0) {
    conteudoContatos = (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {formData.contatos.map((cto, idx) => {
          let botaoRemoverContato: React.ReactNode = undefined;
          if (!isVisualizacao) {
            botaoRemoverContato = (
              <BotaoTooltip
                titulo="Remover contato"
                icone={<DeleteOutlineIcon fontSize="small" />}
                size="small"
                color="error"
                onClick={() => handleRemoverContato(idx)}
              />
            );
          }

          return (
            <Card key={idx} variant="outlined">
              <CardHeader
                title={`Contato ${idx + 1}`}
                slotProps={{ title: { variant: 'subtitle2', fontWeight: 700 } }}
                action={botaoRemoverContato}
                sx={{
                  bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'grey.50'),
                  py: 1,
                }}
              />
              <CardContent sx={{ pt: 2 }}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <CampoTexto
                      visualizando={isVisualizacao}
                      required
                      size="small"
                      label="Nome do Contato"
                      valor={cto.nome}
                      maxLength={LIMITES_CAMPOS.NOME_CONTATO}
                      disabled={salvarMutation.isPending}
                      onChange={(val) => handleAtualizarContato(idx, 'nome', val)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <CampoTexto
                      visualizando={isVisualizacao}
                      size="small"
                      label="Cargo / Função"
                      valor={cto.cargo}
                      maxLength={LIMITES_CAMPOS.CARGO}
                      disabled={salvarMutation.isPending}
                      onChange={(val) => handleAtualizarContato(idx, 'cargo', val)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <CampoTexto
                      visualizando={isVisualizacao}
                      size="small"
                      type="email"
                      label={LABEL_EMAIL}
                      valor={cto.email}
                      formatador={mascaraEmail}
                      maxLength={LIMITES_CAMPOS.EMAIL}
                      disabled={salvarMutation.isPending}
                      onChange={(val) => handleAtualizarContato(idx, 'email', val)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <CampoTelefone
                      visualizando={isVisualizacao}
                      size="small"
                      valor={cto.telefone}
                      disabled={salvarMutation.isPending}
                      onChange={(val) => handleAtualizarContato(idx, 'telefone', val)}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          );
        })}
      </Box>
    );
  }

  return (
    <Box>
      <DetalhesHeader
        titulo={tituloPagina}
        subtitulo={subtituloPagina}
        situacao={situacaoCliente}
        exibirSituacao={!isNovo}
        corInativo="error"
        voltarPara="/clientes"
        onVoltar={() => navigate(-1)}
        acoes={botoesAcao}
      />

      <Paper sx={{ mb: 3 }} elevation={1}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: { xs: 1, sm: 3 }, pt: 1 }}>
          <Tabs
            value={abaAtiva}
            onChange={(_, val) => setAbaAtiva(val)}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
          >
            <Tab icon={<PersonIcon />} iconPosition="start" label="Dados Gerais" />
            <Tab icon={<HomeIcon />} iconPosition="start" label={`Endereços (${formData.enderecos.length})`} />
            <Tab icon={<ContactPhoneIcon />} iconPosition="start" label={`Contatos (${formData.contatos.length})`} />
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

          <Render podeExibir={abaAtiva === 1}>
            {() => (
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    Endereços Cadastrados
                  </Typography>
                  <Render podeExibir={!isVisualizacao}>
                    <Button startIcon={<AddIcon />} variant="outlined" size="small" onClick={handleAdicionarEndereco}>
                      Adicionar Endereço
                    </Button>
                  </Render>
                </Box>

                <Render podeExibir={formData.enderecos.length > 0 && !formData.enderecos.some((e) => e.tipo === TipoEnderecoEnum.PRINCIPAL)}>
                  <Alerta severity={SeveridadeAlertaEnum.ERROR} sx={{ mb: 2 }}>
                    Atenção: É obrigatório que pelo menos um dos endereços seja definido como <strong>{TipoEnderecoEnum.PRINCIPAL}</strong>.
                  </Alerta>
                </Render>

                {conteudoEnderecos}
              </Box>
            )}
          </Render>

          <Render podeExibir={abaAtiva === 2}>
            {() => (
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    Contatos Adicionais
                  </Typography>
                  <Render podeExibir={!isVisualizacao}>
                    <Button startIcon={<AddIcon />} variant="outlined" size="small" onClick={handleAdicionarContato}>
                      Adicionar Contato
                    </Button>
                  </Render>
                </Box>

                {conteudoContatos}
              </Box>
            )}
          </Render>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 1.5, p: { xs: 2, sm: 2.5 }, borderTop: 1, borderColor: 'divider' }}>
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

export default ClienteDetalhesPage;
