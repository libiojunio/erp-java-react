import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  TextField,
  MenuItem,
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
import { FileUploadDropzone } from '../components/common/FileUploadDropzone';
import { CampoVisualizacao } from '../components/common/CampoVisualizacao';
import { Alerta } from '../components/common/Alerta';
import { BotaoTooltip } from '../components/common/BotaoTooltip';
import { DialogoConfirmacao } from '../components/common/DialogoConfirmacao';
import { NotificacaoSnackbar } from '../components/common/NotificacaoSnackbar';
import { BotoesFormularioDetalhes } from '../components/common/BotoesFormularioDetalhes';
import { DetalhesHeader } from '../components/layout/DetalhesHeader';
import { ClienteForm, EnderecoForm, ContatoForm, ClienteDadosIniciais } from '../types/cliente';
import { SituacaoEnum } from '../enums/SituacaoEnum';
import { TipoPessoaEnum } from '../enums/TipoPessoaEnum';
import { TipoEnderecoEnum } from '../enums/TipoEnderecoEnum';
import { SeveridadeAlertaEnum } from '../enums/SeveridadeAlertaEnum';
import {
  DICA_CEP_VIACEP,
  LABEL_CNPJ,
  LABEL_CPF,
  LABEL_EMAIL,
  LABEL_NOME_FANTASIA,
  LABEL_TELEFONE_WHATSAPP,
  LABEL_VISUALIZAR_ARQUIVO,
  MENSAGEM_SEM_ANEXO,
  UF_PADRAO,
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
import { clonarObjeto, obterMensagemErroApi } from '../utils/formatadores';

const formVazio: ClienteForm = {
  tipoPessoa: TipoPessoaEnum.PJ,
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
      uf: UF_PADRAO,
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
          uf: end.uf || UF_PADRAO,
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
          uf: UF_PADRAO,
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

  const handleAtualizarEndereco = (index: number, campo: keyof EnderecoForm, valor: string) => {
    setFormData((prev) => {
      const novos = [...prev.enderecos];
      novos[index] = { ...novos[index], [campo]: valor };
      return { ...prev, enderecos: novos };
    });
  };

  const handleBuscarCep = async (index: number, cepDigitado: string) => {
    const cepLimpo = limparDigitos(cepDigitado);
    if (cepLimpo.length !== 8) {
      return;
    }

    try {
      const res = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const dados = await res.json();
      if (!dados.erro) {
        setFormData((prev) => {
          const novos = [...prev.enderecos];
          novos[index] = {
            ...novos[index],
            logradouro: dados.logradouro || novos[index].logradouro,
            bairro: dados.bairro || novos[index].bairro,
            cidade: dados.localidade || novos[index].cidade,
            uf: dados.uf || novos[index].uf,
          };
          return { ...prev, enderecos: novos };
        });
      }
    } catch (err) {
      console.warn('Não foi possível autocompletar o CEP via ViaCEP:', err);
    }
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
    const docLimpo = limparDigitos(formData.documento);
    if (!docLimpo) {
      return false;
    }
    if (formData.tipoPessoa === TipoPessoaEnum.PF) {
      return docLimpo.length === 11 && !validarCpf(docLimpo);
    }
    return docLimpo.length === 14 && !validarCnpj(docLimpo);
  }, [formData.documento, formData.tipoPessoa]);

  const formularioValido = useMemo(() => {
    if (!formData.nomeRazaoSocial.trim()) {
      return false;
    }
    const docLimpo = limparDigitos(formData.documento);
    if (formData.tipoPessoa === TipoPessoaEnum.PF) {
      if (docLimpo.length !== 11 || !validarCpf(docLimpo)) {
        return false;
      }
    } else {
      if (docLimpo.length !== 14 || !validarCnpj(docLimpo)) {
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
          !end.numero.trim() ||
          !end.bairro.trim() ||
          !end.cidade.trim() ||
          !end.uf.trim()
        ) {
          return false;
        }
      }
    }

    for (const cto of formData.contatos) {
      if (!cto.nome.trim()) {
        return false;
      }
    }

    return true;
  }, [formData]);

  const salvarMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        tipoPessoa: formData.tipoPessoa,
        documento: limparDigitos(formData.documento),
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

  let previewAnexoCliente: React.ReactNode = (
    <Typography variant="body2" color="text.secondary">
      {MENSAGEM_SEM_ANEXO}
    </Typography>
  );
  if (formData.arquivo) {
    previewAnexoCliente = (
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

  let desabilitarSalvar = salvarMutation.isPending || !formularioValido;
  if (isEdicao && !isModified) {
    desabilitarSalvar = true;
  }

  const handleCancelar = () => {
    if (isEdicao) {
      if (initialFormData) {
        setFormData(clonarObjeto(initialFormData));
      }
      navigate(`/clientes/visualizar/${id}`);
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
      corBotaoInativar="warning"
      salvando={salvarMutation.isPending}
      desabilitarSalvar={desabilitarSalvar}
      onAbrirDialogoSituacao={() => setConfirmInativarOpen(true)}
      onIrParaEdicao={() => navigate(`/clientes/editar/${id}`)}
      onCancelar={handleCancelar}
      onSalvar={() => salvarMutation.mutate()}
    />
  );

  const isPessoaFisica = formData.tipoPessoa === TipoPessoaEnum.PF;
  const isPessoaJuridica = formData.tipoPessoa === TipoPessoaEnum.PJ;

  let descricaoTipoPessoa = 'Pessoa Jurídica (PJ)';
  let labelDocumento = LABEL_CNPJ;
  let labelNomeRazaoSocial = 'Razão Social';
  let tamanhoColunaNomeSm = 6;
  if (isPessoaFisica) {
    descricaoTipoPessoa = 'Pessoa Física (PF)';
    labelDocumento = LABEL_CPF;
    labelNomeRazaoSocial = 'Nome Completo';
    tamanhoColunaNomeSm = 12;
  }

  let helperDocumento = 'Apenas números ou formato padrão';
  if (documentoInvalido) {
    helperDocumento = `${labelDocumento} inválido`;
  }

  let tituloDialogoSituacao = 'Reativar Cliente';
  let textoConfirmarDialogo = 'Confirmar Reativação';
  let corConfirmarDialogo: 'warning' | 'success' = 'success';
  let conteudoDialogoSituacao: React.ReactNode = (
    <Typography variant="body1">
      Deseja reativar o cliente <strong>{formData.nomeRazaoSocial}</strong>? Ele voltará a ficar disponível para novas operações.
    </Typography>
  );

  if (situacaoCliente === SituacaoEnum.ATIVO) {
    tituloDialogoSituacao = 'Inativar Cliente';
    textoConfirmarDialogo = 'Confirmar Inativação';
    corConfirmarDialogo = 'warning';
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
                sx={{ bgcolor: 'grey.50', py: 1 }}
              />
              <CardContent sx={{ pt: 2 }}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    {isVisualizacao && <CampoVisualizacao label="Tipo de Endereço" valor={end.tipo} />}
                    {!isVisualizacao && (
                      <TextField
                        select
                        fullWidth
                        size="small"
                        label="Tipo de Endereço"
                        value={end.tipo}
                        disabled={salvarMutation.isPending}
                        onChange={(e) => handleAtualizarEndereco(idx, 'tipo', e.target.value)}
                      >
                        {(dadosIniciais?.tiposEndereco || []).map((tipoItem) => (
                          <MenuItem key={tipoItem.valor} value={tipoItem.valor}>
                            {tipoItem.descricao}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    {isVisualizacao && <CampoVisualizacao label="CEP" valor={end.cep} />}
                    {!isVisualizacao && (
                      <TextField
                        fullWidth
                        required
                        size="small"
                        label="CEP"
                        value={end.cep}
                        disabled={salvarMutation.isPending}
                        onChange={(e) => handleAtualizarEndereco(idx, 'cep', formatarCep(e.target.value))}
                        onBlur={(e) => handleBuscarCep(idx, e.target.value)}
                        helperText={DICA_CEP_VIACEP}
                      />
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    {isVisualizacao && <CampoVisualizacao label="UF" valor={end.uf} />}
                    {!isVisualizacao && (
                      <TextField
                        select
                        fullWidth
                        required
                        size="small"
                        label="UF"
                        value={end.uf}
                        disabled={salvarMutation.isPending}
                        onChange={(e) => handleAtualizarEndereco(idx, 'uf', e.target.value)}
                      >
                        {(dadosIniciais?.ufs || []).map((ufItem) => (
                          <MenuItem key={ufItem.valor} value={ufItem.valor}>
                            {ufItem.descricao}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  </Grid>

                  <Grid size={{ xs: 12, sm: 8 }}>
                    {isVisualizacao && <CampoVisualizacao label="Logradouro" valor={end.logradouro} />}
                    {!isVisualizacao && (
                      <TextField
                        fullWidth
                        required
                        size="small"
                        label="Logradouro (Rua, Av, etc)"
                        value={end.logradouro}
                        disabled={salvarMutation.isPending}
                        onChange={(e) => handleAtualizarEndereco(idx, 'logradouro', e.target.value)}
                      />
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    {isVisualizacao && <CampoVisualizacao label="Número" valor={end.numero} />}
                    {!isVisualizacao && (
                      <TextField
                        fullWidth
                        required
                        size="small"
                        label="Número"
                        value={end.numero}
                        disabled={salvarMutation.isPending}
                        onChange={(e) => handleAtualizarEndereco(idx, 'numero', e.target.value)}
                      />
                    )}
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    {isVisualizacao && <CampoVisualizacao label="Complemento" valor={end.complemento} />}
                    {!isVisualizacao && (
                      <TextField
                        fullWidth
                        size="small"
                        label="Complemento"
                        value={end.complemento}
                        disabled={salvarMutation.isPending}
                        onChange={(e) => handleAtualizarEndereco(idx, 'complemento', e.target.value)}
                      />
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    {isVisualizacao && <CampoVisualizacao label="Bairro" valor={end.bairro} />}
                    {!isVisualizacao && (
                      <TextField
                        fullWidth
                        required
                        size="small"
                        label="Bairro"
                        value={end.bairro}
                        disabled={salvarMutation.isPending}
                        onChange={(e) => handleAtualizarEndereco(idx, 'bairro', e.target.value)}
                      />
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    {isVisualizacao && <CampoVisualizacao label="Cidade" valor={end.cidade} />}
                    {!isVisualizacao && (
                      <TextField
                        fullWidth
                        required
                        size="small"
                        label="Cidade"
                        value={end.cidade}
                        disabled={salvarMutation.isPending}
                        onChange={(e) => handleAtualizarEndereco(idx, 'cidade', e.target.value)}
                      />
                    )}
                  </Grid>
                </Grid>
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
                sx={{ bgcolor: 'grey.50', py: 1 }}
              />
              <CardContent sx={{ pt: 2 }}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    {isVisualizacao && <CampoVisualizacao label="Nome do Contato" valor={cto.nome} />}
                    {!isVisualizacao && (
                      <TextField
                        fullWidth
                        required
                        size="small"
                        label="Nome do Contato"
                        value={cto.nome}
                        disabled={salvarMutation.isPending}
                        onChange={(e) => handleAtualizarContato(idx, 'nome', e.target.value)}
                      />
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    {isVisualizacao && <CampoVisualizacao label="Cargo / Função" valor={cto.cargo} />}
                    {!isVisualizacao && (
                      <TextField
                        fullWidth
                        size="small"
                        label="Cargo / Função"
                        value={cto.cargo}
                        disabled={salvarMutation.isPending}
                        onChange={(e) => handleAtualizarContato(idx, 'cargo', e.target.value)}
                      />
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    {isVisualizacao && <CampoVisualizacao label={LABEL_EMAIL} valor={cto.email} />}
                    {!isVisualizacao && (
                      <TextField
                        fullWidth
                        size="small"
                        label={LABEL_EMAIL}
                        type="email"
                        value={cto.email}
                        disabled={salvarMutation.isPending}
                        onChange={(e) => handleAtualizarContato(idx, 'email', e.target.value)}
                      />
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    {isVisualizacao && <CampoVisualizacao label={LABEL_TELEFONE_WHATSAPP} valor={cto.telefone} />}
                    {!isVisualizacao && (
                      <TextField
                        fullWidth
                        size="small"
                        label={LABEL_TELEFONE_WHATSAPP}
                        value={cto.telefone}
                        disabled={salvarMutation.isPending}
                        onChange={(e) => handleAtualizarContato(idx, 'telefone', formatarTelefone(e.target.value))}
                      />
                    )}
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
        corInativo="default"
        onVoltar={() => navigate(-1)}
        acoes={botoesAcao}
      />

      <Paper sx={{ mb: 3 }} elevation={1}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 3, pt: 1 }}>
          <Tabs value={abaAtiva} onChange={(_, val) => setAbaAtiva(val)}>
            <Tab icon={<PersonIcon />} iconPosition="start" label="Dados Gerais" />
            <Tab icon={<HomeIcon />} iconPosition="start" label={`Endereços (${formData.enderecos.length})`} />
            <Tab icon={<ContactPhoneIcon />} iconPosition="start" label={`Contatos (${formData.contatos.length})`} />
          </Tabs>
        </Box>

        <Box sx={{ p: 3 }}>
          {formErro && (
            <Alerta
              severity={SeveridadeAlertaEnum.ERROR}
              onClose={() => setFormErro(null)}
            >
              {formErro}
            </Alerta>
          )}

          {abaAtiva === 0 && (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12 }} sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                {isVisualizacao && (
                  <CampoVisualizacao
                    label="Tipo de Pessoa"
                    valor={descricaoTipoPessoa}
                  />
                )}
                {!isVisualizacao && (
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
                        }
                      }}
                    >
                      <ToggleButton value={TipoPessoaEnum.PJ}>
                        <BusinessIcon sx={{ mr: 0.5, fontSize: 18 }} /> Pessoa Jurídica (PJ)
                      </ToggleButton>
                      <ToggleButton value={TipoPessoaEnum.PF}>
                        <PersonIcon sx={{ mr: 0.5, fontSize: 18 }} /> Pessoa Física (PF)
                      </ToggleButton>
                    </ToggleButtonGroup>
                  </>
                )}
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                {isVisualizacao && (
                  <CampoVisualizacao
                    label={labelDocumento}
                    valor={formData.documento}
                  />
                )}
                {!isVisualizacao && (
                  <TextField
                    fullWidth
                    required
                    label={labelDocumento}
                    value={formData.documento}
                    error={documentoInvalido}
                    disabled={salvarMutation.isPending}
                    helperText={helperDocumento}
                    onChange={(e) => {
                      let masked = formatarCnpj(e.target.value);
                      if (isPessoaFisica) {
                        masked = formatarCpf(e.target.value);
                      }
                      setFormData({ ...formData, documento: masked });
                    }}
                  />
                )}
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                {isVisualizacao && isPessoaFisica && (
                  <CampoVisualizacao label="Data de Nascimento" valor={formData.dataNascimento} />
                )}
                {isVisualizacao && !isPessoaFisica && (
                  <CampoVisualizacao label="Inscrição Estadual (IE)" valor={formData.inscricaoEstadual} />
                )}
                {!isVisualizacao && isPessoaFisica && (
                  <TextField
                    fullWidth
                    label="Data de Nascimento"
                    type="date"
                    slotProps={{ inputLabel: { shrink: true } }}
                    value={formData.dataNascimento}
                    disabled={salvarMutation.isPending}
                    onChange={(e) => setFormData({ ...formData, dataNascimento: e.target.value })}
                  />
                )}
                {!isVisualizacao && !isPessoaFisica && (
                  <TextField
                    fullWidth
                    label="Inscrição Estadual (IE)"
                    value={formData.inscricaoEstadual}
                    disabled={salvarMutation.isPending}
                    onChange={(e) => setFormData({ ...formData, inscricaoEstadual: e.target.value })}
                  />
                )}
              </Grid>

              <Grid size={{ xs: 12, sm: tamanhoColunaNomeSm }}>
                {isVisualizacao && (
                  <CampoVisualizacao
                    label={labelNomeRazaoSocial}
                    valor={formData.nomeRazaoSocial}
                  />
                )}
                {!isVisualizacao && (
                  <TextField
                    fullWidth
                    required
                    label={labelNomeRazaoSocial}
                    value={formData.nomeRazaoSocial}
                    disabled={salvarMutation.isPending}
                    onChange={(e) => setFormData({ ...formData, nomeRazaoSocial: e.target.value })}
                  />
                )}
              </Grid>

              {isPessoaJuridica && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  {isVisualizacao && <CampoVisualizacao label={LABEL_NOME_FANTASIA} valor={formData.nomeFantasia} />}
                  {!isVisualizacao && (
                    <TextField
                      fullWidth
                      label={LABEL_NOME_FANTASIA}
                      value={formData.nomeFantasia}
                      disabled={salvarMutation.isPending}
                      onChange={(e) => setFormData({ ...formData, nomeFantasia: e.target.value })}
                    />
                  )}
                </Grid>
              )}

              <Grid size={{ xs: 12, sm: 6 }}>
                {isVisualizacao && <CampoVisualizacao label="E-mail Principal" valor={formData.email} />}
                {!isVisualizacao && (
                  <TextField
                    fullWidth
                    label="E-mail Principal"
                    type="email"
                    value={formData.email}
                    disabled={salvarMutation.isPending}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                )}
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                {isVisualizacao && <CampoVisualizacao label={LABEL_TELEFONE_WHATSAPP} valor={formData.telefone} />}
                {!isVisualizacao && (
                  <TextField
                    fullWidth
                    label={LABEL_TELEFONE_WHATSAPP}
                    value={formData.telefone}
                    disabled={salvarMutation.isPending}
                    onChange={(e) => setFormData({ ...formData, telefone: formatarTelefone(e.target.value) })}
                  />
                )}
              </Grid>

              <Grid size={{ xs: 12 }}>
                {isVisualizacao && (
                  <CampoVisualizacao label="Documento / Anexo do Cliente">
                    {previewAnexoCliente}
                  </CampoVisualizacao>
                )}
                {!isVisualizacao && (
                  <FileUploadDropzone
                    label="Documento / Anexo do Cliente (PDF, Imagem, TXT)"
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
          )}

          {abaAtiva === 1 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Endereços Cadastrados
                </Typography>
                {!isVisualizacao && (
                  <Button startIcon={<AddIcon />} variant="outlined" size="small" onClick={handleAdicionarEndereco}>
                    Adicionar Endereço
                  </Button>
                )}
              </Box>

              {formData.enderecos.length > 0 && !formData.enderecos.some((e) => e.tipo === TipoEnderecoEnum.PRINCIPAL) && (
                <Alerta severity={SeveridadeAlertaEnum.WARNING} sx={{ mb: 2 }}>
                  Atenção: É obrigatório que pelo menos um dos endereços seja definido como <strong>{TipoEnderecoEnum.PRINCIPAL}</strong>.
                </Alerta>
              )}

              {conteudoEnderecos}
            </Box>
          )}

          {abaAtiva === 2 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Contatos Adicionais
                </Typography>
                {!isVisualizacao && (
                  <Button startIcon={<AddIcon />} variant="outlined" size="small" onClick={handleAdicionarContato}>
                    Adicionar Contato
                  </Button>
                )}
              </Box>

              {conteudoContatos}
            </Box>
          )}
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, p: 2.5, borderTop: 1, borderColor: 'divider' }}>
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
