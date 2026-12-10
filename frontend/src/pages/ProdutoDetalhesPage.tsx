import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Paper,
  CircularProgress,
  Tabs,
  Tab,
  Card,
  CardContent,
  CardHeader,
  Typography,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import BuildIcon from '@mui/icons-material/Build';
import HistoryIcon from '@mui/icons-material/History';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import { GridColDef } from '@mui/x-data-grid';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { Alerta } from '../components/common/Alerta';
import { Render } from '../components/common/Render';
import { DialogoConfirmacao } from '../components/common/DialogoConfirmacao';
import { NotificacaoSnackbar } from '../components/common/NotificacaoSnackbar';
import { BotoesFormularioDetalhes } from '../components/common/BotoesFormularioDetalhes';
import { CampoVisualizacao } from '../components/common/CampoVisualizacao';
import { DetalhesHeader } from '../components/layout/DetalhesHeader';
import { AppDataTable } from '../components/table/AppDataTable';
import { IdChip } from '../components/table/IdChip';
import { criarColunaTexto } from '../components/table/colunasTabela';
import {
  CampoTexto,
  CampoTextoMultilinha,
  CampoMonetario,
  CampoSelect,
} from '../components/form';
import { SituacaoEnum } from '../enums/SituacaoEnum';
import { TipoMovimentacaoPecaEnum } from '../enums/TipoMovimentacaoPecaEnum';
import RemoveShoppingCartIcon from '@mui/icons-material/RemoveShoppingCart';
import { CampoFornecedor } from '../components/form/CampoFornecedor';
import { buscarMotivosBaixaPorTermo } from '../services/pecaService';
import { SeveridadeAlertaEnum } from '../enums/SeveridadeAlertaEnum';
import { STORAGE_KEYS } from '../constants/textos';
import { PecaDadosIniciais, PecaForm, PecaMovimentacaoItem, TipoPecaItem } from '../types/peca';
import {
  clonarObjeto,
  formatarDataHoraBr,
  formatarMoeda,
  formatarQuantidade,
  obterMensagemErroApi,
} from '../utils/formatadores';
import { LIMITES_CAMPOS } from '../utils/mascaras';

const formVazio: PecaForm = {
  tipoPecaId: '',
  marcaPecaId: '',
  unidadeMedidaId: '',
  codigo: '',
  nome: '',
  descricao: '',
  estoqueMinimo: '0',
  ultimoCusto: '',
  precoVenda: '',
  quantidadeInicial: '0',
  precoCustoInicial: '',
  fornecedorId: '',
  observacaoInicial: '',
};

export const ProdutoDetalhesPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const isNovo =
    location.pathname.includes('/produtos/novo') || location.pathname.includes('/pecas/novo');
  const isEdicao =
    location.pathname.includes('/produtos/editar/') || location.pathname.includes('/pecas/editar/');
  const isVisualizacao = !isNovo && !isEdicao;

  const [abaAtiva, setAbaAtiva] = useState(0);
  const [carregando, setCarregando] = useState(false);
  const [situacaoAtual, setSituacaoAtual] = useState<string>(SituacaoEnum.ATIVO);
  const [estoqueAtual, setEstoqueAtual] = useState<number>(0);
  const [ultimoCusto, setUltimoCusto] = useState<number>(0);
  const [unidadeNomeAtual, setUnidadeNomeAtual] = useState<string>('');
  const [formData, setFormData] = useState<PecaForm>(formVazio);
  const [initialFormData, setInitialFormData] = useState<PecaForm | null>(null);
  const [formErro, setFormErro] = useState<string | null>(null);
  const [confirmInativarOpen, setConfirmInativarOpen] = useState(false);

  const [modalEstoqueOpen, setModalEstoqueOpen] = useState(false);
  const [qtdEntrada, setQtdEntrada] = useState('');
  const [custoPagoEntrada, setCustoPagoEntrada] = useState('');
  const [novoPrecoVendaEntrada, setNovoPrecoVendaEntrada] = useState('');
  const [fornecedorEntradaId, setFornecedorEntradaId] = useState('');
  const [obsEntrada, setObsEntrada] = useState('');
  const [erroEntrada, setErroEntrada] = useState<string | null>(null);

  const [modalSubtrairOpen, setModalSubtrairOpen] = useState(false);
  const [qtdSaida, setQtdSaida] = useState('');
  const [motivoBaixaId, setMotivoBaixaId] = useState('');
  const [obsSaida, setObsSaida] = useState('');
  const [erroSaida, setErroSaida] = useState<string | null>(null);
  const [termoBuscaMotivo, setTermoBuscaMotivo] = useState('');
  const [motivosBuscados, setMotivosBuscados] = useState<TipoPecaItem[]>([]);
  const [carregandoMotivos, setCarregandoMotivos] = useState(false);

  const [recarregarMovChave, setRecarregarMovChave] = useState(0);

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: SeveridadeAlertaEnum;
  }>({
    open: false,
    message: '',
    severity: SeveridadeAlertaEnum.SUCCESS,
  });

  const { data: dadosIniciais } = useQuery<PecaDadosIniciais>({
    queryKey: ['pecas-dados-iniciais'],
    queryFn: async () => {
      const res = await api.get('/pecas/dadosIniciais');
      return res.data?.dados;
    },
  });

  const {
    data: pecaCarregada,
    isLoading: carregandoQuery,
    refetch: refetchPeca,
  } = useQuery({
    queryKey: ['peca', id],
    queryFn: async () => {
      if (!id || isNovo) {
        return null;
      }
      const res = await api.get(`/pecas/${id}`);
      return res.data?.dados;
    },
    enabled: Boolean(id && !isNovo),
    staleTime: 0,
  });

  useEffect(() => {
    if (isNovo) {
      setAbaAtiva(0);
      setFormData(clonarObjeto(formVazio));
      setInitialFormData(null);
      setSituacaoAtual(SituacaoEnum.ATIVO);
      setEstoqueAtual(0);
      setUltimoCusto(0);
      setUnidadeNomeAtual('');
      setFormErro(null);
      return;
    }

    if (pecaCarregada) {
      const carregado: PecaForm = {
        tipoPecaId: pecaCarregada.tipoPecaId ? String(pecaCarregada.tipoPecaId) : '',
        marcaPecaId: pecaCarregada.marcaPecaId ? String(pecaCarregada.marcaPecaId) : '',
        unidadeMedidaId: pecaCarregada.unidadeMedidaId ? String(pecaCarregada.unidadeMedidaId) : '',
        codigo: pecaCarregada.codigo || '',
        nome: pecaCarregada.nome || '',
        descricao: pecaCarregada.descricao || '',
        estoqueMinimo: pecaCarregada.estoqueMinimo !== undefined && pecaCarregada.estoqueMinimo !== null
          ? String(pecaCarregada.estoqueMinimo)
          : '0',
        ultimoCusto: pecaCarregada.ultimoCusto !== undefined && pecaCarregada.ultimoCusto !== null
          ? String(pecaCarregada.ultimoCusto)
          : '0',
        precoVenda: pecaCarregada.precoVenda !== undefined && pecaCarregada.precoVenda !== null
          ? String(pecaCarregada.precoVenda)
          : '0',
        quantidadeInicial: '0',
        precoCustoInicial: '',
        fornecedorId: '',
        observacaoInicial: '',
        versao: pecaCarregada.versao,
      };
      setFormData(carregado);
      setInitialFormData(clonarObjeto(carregado));
      setSituacaoAtual(pecaCarregada.situacao || SituacaoEnum.ATIVO);
      setEstoqueAtual(Number(pecaCarregada.estoqueAtual || 0));
      setUltimoCusto(Number(pecaCarregada.ultimoCusto || 0));
      setUnidadeNomeAtual(pecaCarregada.unidadeMedidaNome || '');
      setFormErro(null);
    }
  }, [isNovo, pecaCarregada]);

  useEffect(() => {
    setCarregando(carregandoQuery);
  }, [carregandoQuery]);

  const isModified = useMemo(() => {
    if (!initialFormData) {
      return false;
    }
    return JSON.stringify(formData) !== JSON.stringify(initialFormData);
  }, [formData, initialFormData]);

  const qtdInicialNum = Number(formData.quantidadeInicial || 0);
  const precisaCustoInicial = isNovo && qtdInicialNum > 0;
  const precoVendaNum = Number(formData.precoVenda);
  const ultimoCustoNum = Number(formData.ultimoCusto || 0);

  const formularioValido = Boolean(
    formData.nome.trim() &&
      formData.tipoPecaId &&
      formData.marcaPecaId &&
      formData.unidadeMedidaId &&
      formData.precoVenda !== '' &&
      !Number.isNaN(precoVendaNum) &&
      precoVendaNum >= 0 &&
      !Number.isNaN(ultimoCustoNum) &&
      ultimoCustoNum >= 0 &&
      (!precisaCustoInicial || (formData.precoCustoInicial !== '' && Number(formData.precoCustoInicial) >= 0)),
  );

  const salvarMutation = useMutation({
    mutationFn: async () => {
      const payload: Record<string, any> = {
        tipoPecaId: Number(formData.tipoPecaId),
        marcaPecaId: Number(formData.marcaPecaId),
        unidadeMedidaId: Number(formData.unidadeMedidaId),
        nome: formData.nome.trim(),
        descricao: formData.descricao.trim() || null,
        estoqueMinimo: Number(formData.estoqueMinimo || 0),
        ultimoCusto: formData.ultimoCusto !== '' ? Number(formData.ultimoCusto) : 0,
        precoVenda: Number(formData.precoVenda || 0),
        versao: formData.versao,
      };

      if (isNovo && qtdInicialNum > 0) {
        payload.quantidadeInicial = qtdInicialNum;
        payload.precoCustoInicial = Number(formData.precoCustoInicial || 0);
        payload.fornecedorId = formData.fornecedorId ? Number(formData.fornecedorId) : null;
        payload.observacaoInicial = formData.observacaoInicial.trim() || null;
      }

      if (!isNovo && id) {
        const res = await api.put(`/pecas/${id}`, payload);
        return res.data;
      }
      const res = await api.post('/pecas', payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['pecas'] });
      queryClient.invalidateQueries({ queryKey: ['/pecas'] });
      queryClient.invalidateQueries({ queryKey: ['peca', id] });
      const salvoId = data.dados?.id || id;

      setSnackbar({
        open: true,
        message: data.mensagem || (isNovo ? 'Produto cadastrado com sucesso!' : 'Produto atualizado com sucesso!'),
        severity: SeveridadeAlertaEnum.SUCCESS,
      });

      navigate(`/produtos/visualizar/${salvoId}`, { replace: true });
    },
    onError: (err: any) => {
      setFormErro(obterMensagemErroApi(err, 'Erro ao salvar o produto.'));
    },
  });

  const adicionarEstoqueMutation = useMutation({
    mutationFn: async () => {
      const payload: Record<string, any> = {
        quantidade: Number(qtdEntrada),
        precoCustoUnitario: Number(custoPagoEntrada),
        fornecedorId: fornecedorEntradaId ? Number(fornecedorEntradaId) : null,
        observacao: obsEntrada.trim() || null,
      };
      if (novoPrecoVendaEntrada.trim() !== '') {
        payload.novoPrecoVenda = Number(novoPrecoVendaEntrada);
      }
      const res = await api.post(`/pecas/${id}/estoque`, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['peca', id] });
      queryClient.invalidateQueries({ queryKey: ['/pecas'] });
      setModalEstoqueOpen(false);
      setRecarregarMovChave((prev) => prev + 1);
      refetchPeca();
      setSnackbar({
        open: true,
        message: data.mensagem || 'Estoque adicionado com sucesso!',
        severity: SeveridadeAlertaEnum.SUCCESS,
      });
      if (id && !isVisualizacao) {
        navigate(`/produtos/visualizar/${id}`, { replace: true });
      }
    },
    onError: (err: any) => {
      setErroEntrada(obterMensagemErroApi(err, 'Erro ao registrar entrada de estoque.'));
    },
  });

  useEffect(() => {
    const termo = termoBuscaMotivo.trim();
    if (!termo) {
      setMotivosBuscados([]);
      setCarregandoMotivos(false);
      return;
    }

    let ativo = true;
    setCarregandoMotivos(true);
    const timer = window.setTimeout(async () => {
      try {
        const lista = await buscarMotivosBaixaPorTermo(termo, 50);
        if (ativo) {
          setMotivosBuscados(lista);
        }
      } catch {
        if (ativo) {
          setMotivosBuscados([]);
        }
      } finally {
        if (ativo) {
          setCarregandoMotivos(false);
        }
      }
    }, 250);

    return () => {
      ativo = false;
      window.clearTimeout(timer);
    };
  }, [termoBuscaMotivo]);

  const opcoesMotivoBaixa = useMemo(() => {
    const iniciais = dadosIniciais?.motivosBaixa || [];
    if (termoBuscaMotivo.trim()) {
      const lista = motivosBuscados.map((m) => ({
        valor: String(m.id),
        descricao: m.nome,
      }));
      if (motivoBaixaId && !lista.some((item) => item.valor === String(motivoBaixaId))) {
        const selecionado = iniciais.find((item) => item.valor === String(motivoBaixaId));
        if (selecionado) {
          lista.unshift({ valor: selecionado.valor, descricao: selecionado.descricao });
        }
      }
      return lista;
    }
    return iniciais;
  }, [dadosIniciais?.motivosBaixa, motivosBuscados, termoBuscaMotivo, motivoBaixaId]);

  const subtrairEstoqueMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        quantidade: Number(qtdSaida),
        motivoBaixaId: Number(motivoBaixaId),
        observacao: obsSaida.trim() || null,
      };
      const res = await api.post(`/pecas/${id}/estoque/subtrair`, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['peca', id] });
      queryClient.invalidateQueries({ queryKey: ['/pecas'] });
      setModalSubtrairOpen(false);
      setRecarregarMovChave((prev) => prev + 1);
      refetchPeca();
      setSnackbar({
        open: true,
        message: data.mensagem || 'Baixa de estoque registrada com sucesso!',
        severity: SeveridadeAlertaEnum.SUCCESS,
      });
      if (id && !isVisualizacao) {
        navigate(`/produtos/visualizar/${id}`, { replace: true });
      }
    },
    onError: (err: any) => {
      setErroSaida(obterMensagemErroApi(err, 'Erro ao registrar baixa de estoque.'));
    },
  });

  const situacaoMutation = useMutation({
    mutationFn: async ({ novoStatus }: { novoStatus: string }) => {
      const res = await api.patch(`/pecas/${id}/situacao`, { situacao: novoStatus });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['peca', id] });
      queryClient.invalidateQueries({ queryKey: ['/pecas'] });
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
      if (id && !isVisualizacao) {
        navigate(`/produtos/visualizar/${id}`, { replace: true });
      }
    },
    onError: (err: any) => {
      setSnackbar({
        open: true,
        message: obterMensagemErroApi(err, 'Erro ao alterar situação do produto.'),
        severity: SeveridadeAlertaEnum.ERROR,
      });
    },
  });

  const abrirModalEntradaEstoque = () => {
    setQtdEntrada('');
    setCustoPagoEntrada(ultimoCusto > 0 ? String(ultimoCusto) : '');
    setNovoPrecoVendaEntrada(formData.precoVenda || '');
    setFornecedorEntradaId('');
    setObsEntrada('');
    setErroEntrada(null);
    setModalEstoqueOpen(true);
  };

  const abrirModalSubtrairEstoque = () => {
    setQtdSaida('');
    setMotivoBaixaId('');
    setObsSaida('');
    setTermoBuscaMotivo('');
    setErroSaida(null);
    setModalSubtrairOpen(true);
  };

  if (carregando) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
        <CircularProgress />
      </Box>
    );
  }

  let tituloPagina = 'Novo Cadastro de Produto';
  let subtituloPagina = 'Preencha os campos para cadastrar um novo produto';
  if (isVisualizacao) {
    tituloPagina = `Visualizando: ${formData.nome || `Produto #${id}`}`;
    subtituloPagina = 'Ficha técnica, estoque atual e histórico de custos';
  } else if (isEdicao) {
    tituloPagina = `Alterando: ${formData.nome || `Produto #${id}`}`;
    subtituloPagina = 'Atualização dos dados do produto';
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
      navigate(`/produtos/visualizar/${id}`, { replace: true });
      return;
    }
    navigate('/produtos');
  };

  const botoesAcao = (
    <BotoesFormularioDetalhes
      isVisualizacao={isVisualizacao}
      isEdicao={isEdicao}
      isNovo={isNovo}
      situacao={situacaoAtual}
      textoInativar="Inativar produto"
      textoReativar="Reativar produto"
      textoSalvar="Salvar Produto"
      salvando={salvarMutation.isPending}
      desabilitarSalvar={desabilitarSalvar}
      onAbrirDialogoSituacao={() => setConfirmInativarOpen(true)}
      toIrParaEdicao={`/produtos/editar/${id}`}
      onIrParaEdicao={() => navigate(`/produtos/editar/${id}`, { replace: true })}
      onCancelar={handleCancelar}
      onSalvar={() => salvarMutation.mutate()}
    />
  );

  const colunasHistorico: GridColDef<PecaMovimentacaoItem>[] = [
    criarColunaTexto<PecaMovimentacaoItem>({
      field: 'dataMovimentacao',
      headerName: 'Data / Hora',
      flex: 1.1,
      minWidth: 115,
      valueGetter: (_, row) => formatarDataHoraBr(row.dataMovimentacao),
    }),
    {
      field: 'tipo',
      headerName: 'Movimentação',
      flex: 1,
      minWidth: 110,
      renderCell: (params) => {
        let cor: 'success' | 'warning' | 'error' | 'info' = 'info';
        if (params.row.tipo === TipoMovimentacaoPecaEnum.ENTRADA) {
          cor = 'success';
        } else if (params.row.tipo === TipoMovimentacaoPecaEnum.SAIDA_VENDA) {
          cor = 'warning';
        } else if (params.row.tipo === TipoMovimentacaoPecaEnum.BAIXA_MANUAL) {
          cor = 'error';
        }
        return (
          <Chip
            label={params.row.tipoDescricao || params.row.tipo}
            size="small"
            color={cor}
            variant="outlined"
            sx={{ fontWeight: 600 }}
          />
        );
      },
    },
    criarColunaTexto<PecaMovimentacaoItem>({
      field: 'quantidade',
      headerName: 'Qtd',
      flex: 0.65,
      minWidth: 65,
      align: 'center',
      valueGetter: (_, row) => {
        const ehSaida =
          row.tipo === TipoMovimentacaoPecaEnum.SAIDA_VENDA ||
          row.tipo === TipoMovimentacaoPecaEnum.BAIXA_MANUAL;
        const sinal = ehSaida ? '-' : '+';
        return `${sinal}${formatarQuantidade(row.quantidade)}`;
      },
    }),
    criarColunaTexto<PecaMovimentacaoItem>({
      field: 'saldoPosterior',
      headerName: 'Saldo (Ant -> Novo)',
      flex: 1,
      minWidth: 110,
      align: 'center',
      valueGetter: (_, row) =>
        `${formatarQuantidade(row.saldoAnterior)} -> ${formatarQuantidade(row.saldoPosterior)}`,
    }),
    criarColunaTexto<PecaMovimentacaoItem>({
      field: 'precoCustoUnitario',
      headerName: 'Preço Pago Unit.',
      flex: 0.9,
      minWidth: 95,
      align: 'right',
      valueGetter: (_, row) => formatarMoeda(row.precoCustoUnitario),
    }),
    criarColunaTexto<PecaMovimentacaoItem>({
      field: 'valorTotal',
      headerName: 'Valor Total',
      flex: 0.85,
      minWidth: 90,
      align: 'right',
      valueGetter: (_, row) => formatarMoeda(row.valorTotal),
    }),
    {
      field: 'vendaId',
      headerName: 'Origem / Motivo',
      flex: 1.3,
      minWidth: 120,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => {
        if (params.row.vendaId) {
          return (
            <IdChip
              id={params.row.vendaId}
              to={`/vendas/visualizar/${params.row.vendaId}`}
              tooltip="Clique para visualizar a venda"
            />
          );
        }
        if (params.row.motivoBaixaNome) {
          return (
            <Chip
              label={params.row.motivoBaixaNome}
              size="small"
              color="error"
              variant="outlined"
              sx={{ maxWidth: '100%' }}
            />
          );
        }
        if (params.row.fornecedorNome) {
          return (
            <Chip
              label={params.row.fornecedorNome}
              size="small"
              color="primary"
              variant="outlined"
              onClick={() => {
                if (params.row.fornecedorId) {
                  navigate(`/fornecedores/visualizar/${params.row.fornecedorId}`);
                }
              }}
              sx={{ maxWidth: '100%', cursor: params.row.fornecedorId ? 'pointer' : 'default' }}
            />
          );
        }
        return '-';
      },
    },
    criarColunaTexto<PecaMovimentacaoItem>({
      field: 'observacao',
      headerName: 'Observação',
      flex: 1.5,
      minWidth: 130,
    }),
  ];

  let tituloDialogoSituacao = 'Reativar Produto';
  let textoConfirmarDialogo = 'Confirmar Reativação';
  let corConfirmarDialogo: 'error' | 'success' = 'success';
  let conteudoDialogoSituacao: React.ReactNode = (
    <Typography variant="body1">
      Deseja reativar o produto <strong>{formData.nome}</strong>?
    </Typography>
  );

  if (situacaoAtual === SituacaoEnum.ATIVO) {
    tituloDialogoSituacao = 'Inativar Produto';
    textoConfirmarDialogo = 'Confirmar Inativação';
    corConfirmarDialogo = 'error';
    conteudoDialogoSituacao = (
      <Typography variant="body1">
        Deseja inativar o produto <strong>{formData.nome}</strong>?
      </Typography>
    );
  }

  return (
    <Box>
      <DetalhesHeader
        titulo={tituloPagina}
        subtitulo={subtituloPagina}
        situacao={situacaoAtual}
        exibirSituacao={!isNovo}
        corInativo="error"
        voltarPara="/produtos"
        onVoltar={() => navigate(-1)}
        acoes={
          <>
            <Render podeExibir={!isNovo}>
              <Button
                variant="contained"
                color="error"
                startIcon={<RemoveShoppingCartIcon />}
                disabled={estoqueAtual <= 0}
                onClick={abrirModalSubtrairEstoque}
              >
                Subtrair Estoque
              </Button>
              <Button
                variant="contained"
                color="success"
                startIcon={<AddShoppingCartIcon />}
                onClick={abrirModalEntradaEstoque}
              >
                Adicionar Estoque
              </Button>
            </Render>
            {botoesAcao}
          </>
        }
      />

      <Paper sx={{ mb: 3 }} elevation={1}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: { xs: 1, sm: 3 }, pt: 1 }}>
          <Tabs
            value={abaAtiva}
            onChange={(_, val) => {
              if ((isNovo || isEdicao) && val !== abaAtiva) {
                return;
              }
              setAbaAtiva(val);
            }}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
          >
            <Tab icon={<BuildIcon />} iconPosition="start" label="Dados do Produto" />
            <Tab
              icon={<HistoryIcon />}
              iconPosition="start"
              label="Histórico de Estoque e Preços"
              disabled={isNovo || isEdicao}
            />
          </Tabs>
        </Box>

        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          <Render podeExibir={formErro}>
            <Alerta severity={SeveridadeAlertaEnum.ERROR} onClose={() => setFormErro(null)}>
              {formErro}
            </Alerta>
          </Render>

          <Render podeExibir={abaAtiva === 0}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 8 }}>
                <CampoTexto
                  autoFocus={!isVisualizacao}
                  required
                  visualizando={isVisualizacao}
                  label="Nome do Produto"
                  valor={formData.nome}
                  maxLength={LIMITES_CAMPOS.NOME_PECA}
                  disabled={salvarMutation.isPending}
                  onChange={(val) => setFormData((prev) => ({ ...prev, nome: val }))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <CampoTexto
                  visualizando={isVisualizacao}
                  label="Código / SKU"
                  valor={isNovo ? '' : formData.codigo}
                  placeholder="Gerado automaticamente"
                  helperText={!isVisualizacao ? 'Gerado automaticamente ao salvar' : undefined}
                  disabled
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <CampoSelect
                  required
                  visualizando={isVisualizacao}
                  label="Tipo de Produto"
                  valor={formData.tipoPecaId}
                  opcoes={dadosIniciais?.tiposPeca || []}
                  disabled={salvarMutation.isPending}
                  exibirDescricaoNaVisualizacao
                  rotaPesquisa="/tipos-produto"
                  textoLinkPesquisa="Abrir tela de tipos de produto"
                  tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de tipos de produto"
                  onChange={(val) => setFormData((prev) => ({ ...prev, tipoPecaId: val }))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <CampoSelect
                  required
                  visualizando={isVisualizacao}
                  label="Marca do Produto"
                  valor={formData.marcaPecaId}
                  opcoes={dadosIniciais?.marcasPeca || []}
                  disabled={salvarMutation.isPending}
                  exibirDescricaoNaVisualizacao
                  rotaPesquisa="/marcas-produto"
                  textoLinkPesquisa="Abrir tela de marcas de produto"
                  tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de marcas de produto"
                  onChange={(val) => setFormData((prev) => ({ ...prev, marcaPecaId: val }))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <CampoSelect
                  required
                  visualizando={isVisualizacao}
                  label="Unidade de Medida"
                  valor={formData.unidadeMedidaId}
                  opcoes={dadosIniciais?.unidades || []}
                  disabled={salvarMutation.isPending}
                  exibirDescricaoNaVisualizacao
                  rotaPesquisa="/unidades-medida"
                  textoLinkPesquisa="Abrir tela de unidades de medida"
                  tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de unidades de medida"
                  onChange={(val) => setFormData((prev) => ({ ...prev, unidadeMedidaId: val }))}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <CampoMonetario
                  visualizando={isVisualizacao}
                  label="Preço de Custo"
                  valor={formData.ultimoCusto}
                  disabled={salvarMutation.isPending}
                  onChange={(val) => setFormData((prev) => ({ ...prev, ultimoCusto: val }))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <CampoMonetario
                  required
                  visualizando={isVisualizacao}
                  label="Preço de Venda"
                  valor={formData.precoVenda}
                  disabled={salvarMutation.isPending}
                  onChange={(val) => setFormData((prev) => ({ ...prev, precoVenda: val }))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <CampoTexto
                  visualizando={isVisualizacao}
                  type="number"
                  label="Estoque Mínimo (Alerta)"
                  valor={isVisualizacao ? `${formatarQuantidade(formData.estoqueMinimo)} ${unidadeNomeAtual}`.trim() : formData.estoqueMinimo}
                  disabled={salvarMutation.isPending}
                  slotProps={{ htmlInput: { min: 0, step: '1' } }}
                  onChange={(val) => setFormData((prev) => ({ ...prev, estoqueMinimo: val }))}
                />
              </Grid>

              <Render podeExibir={!isNovo}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <CampoVisualizacao
                    label="Estoque Atual em Loja"
                    valor={`${formatarQuantidade(estoqueAtual)} ${unidadeNomeAtual}`.trim()}
                  />
                </Grid>
              </Render>

              <Grid size={{ xs: 12 }}>
                <CampoTextoMultilinha
                  visualizando={isVisualizacao}
                  label="Descrição / Especificações"
                  valor={formData.descricao}
                  maxLength={LIMITES_CAMPOS.DESCRICAO_PECA}
                  rows={3}
                  disabled={salvarMutation.isPending}
                  onChange={(val) => setFormData((prev) => ({ ...prev, descricao: val }))}
                />
              </Grid>

              <Render podeExibir={isNovo}>
                <Grid size={{ xs: 12 }}>
                  <Card variant="outlined" sx={{ mt: 1 }}>
                    <CardHeader
                      title="Estoque Inicial (Opcional)"
                      slotProps={{ title: { variant: 'subtitle2', fontWeight: 700 } }}
                      sx={{
                        bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'grey.50'),
                        borderBottom: 1,
                        borderColor: 'divider',
                        py: 1,
                      }}
                    />
                    <CardContent sx={{ pt: 2 }}>
                      <Grid container spacing={2}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <CampoTexto
                            size="small"
                            type="number"
                            label="Quantidade Inicial"
                            valor={formData.quantidadeInicial}
                            slotProps={{ htmlInput: { min: 0, step: '1' } }}
                            onChange={(val) => setFormData((prev) => ({ ...prev, quantidadeInicial: val }))}
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <CampoMonetario
                            size="small"
                            required={precisaCustoInicial}
                            label="Preço Pago Unitário"
                            valor={formData.precoCustoInicial}
                            onChange={(val) => setFormData((prev) => ({ ...prev, precoCustoInicial: val }))}
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <CampoFornecedor
                            size="small"
                            label="Fornecedor (Opcional)"
                            valor={formData.fornecedorId}
                            onChange={(val) => setFormData((prev) => ({ ...prev, fornecedorId: val }))}
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <CampoTexto
                            size="small"
                            label="Observação / Nota Fiscal"
                            valor={formData.observacaoInicial}
                            maxLength={LIMITES_CAMPOS.OBSERVACAO_ESTOQUE}
                            onChange={(val) => setFormData((prev) => ({ ...prev, observacaoInicial: val }))}
                          />
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              </Render>
            </Grid>
          </Render>

          <Render podeExibir={abaAtiva === 1 && !isNovo && Boolean(id)}>
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 2 }}>
                <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                  <CampoVisualizacao
                    label="Estoque Atual"
                    valor={`${formatarQuantidade(estoqueAtual)} ${unidadeNomeAtual}`.trim()}
                  />
                  <CampoVisualizacao
                    label="Último Custo Pago"
                    valor={formatarMoeda(ultimoCusto)}
                  />
                </Box>
                <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                  <Button
                    variant="contained"
                    color="error"
                    startIcon={<RemoveShoppingCartIcon />}
                    disabled={estoqueAtual <= 0}
                    onClick={abrirModalSubtrairEstoque}
                  >
                    Subtrair Estoque
                  </Button>
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={<AddShoppingCartIcon />}
                    onClick={abrirModalEntradaEstoque}
                  >
                    Adicionar Estoque
                  </Button>
                </Box>
              </Box>

              <AppDataTable
                fetchUrl={`/pecas/${id}/movimentacoes`}
                storageKey={STORAGE_KEYS.PAGINACAO_MOVIMENTACOES_PECA}
                columns={colunasHistorico}
                showSearchBar={false}
                minHeight={360}
                reloadTrigger={recarregarMovChave}
              />
            </Box>
          </Render>
        </Box>

        <Render podeExibir={abaAtiva === 0}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 1.5, p: { xs: 2, sm: 2.5 }, borderTop: 1, borderColor: 'divider' }}>
            {botoesAcao}
          </Box>
        </Render>
      </Paper>

      <Dialog
        open={modalEstoqueOpen}
        onClose={() => !adicionarEstoqueMutation.isPending && setModalEstoqueOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Adicionar Quantidade ao Estoque — {formData.nome}</DialogTitle>
        <DialogContent dividers>
          <Render podeExibir={erroEntrada}>
            <Alerta severity={SeveridadeAlertaEnum.ERROR} onClose={() => setErroEntrada(null)}>
              {erroEntrada}
            </Alerta>
          </Render>

          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <CampoTexto
                autoFocus
                required
                size="small"
                type="number"
                label={unidadeNomeAtual ? `Quantidade (${unidadeNomeAtual})` : 'Quantidade'}
                valor={qtdEntrada}
                slotProps={{ htmlInput: { min: 0.001, step: '1' } }}
                onChange={setQtdEntrada}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <CampoMonetario
                required
                size="small"
                label="Preço Pago Unitário"
                valor={custoPagoEntrada}
                onChange={setCustoPagoEntrada}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <CampoMonetario
                size="small"
                label="Atualizar Preço de Venda Sugerido (Opcional)"
                valor={novoPrecoVendaEntrada}
                onChange={setNovoPrecoVendaEntrada}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <CampoFornecedor
                size="small"
                label="Fornecedor (Opcional)"
                valor={fornecedorEntradaId}
                onChange={setFornecedorEntradaId}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <CampoTextoMultilinha
                size="small"
                label="Observação / Nota Fiscal"
                valor={obsEntrada}
                maxLength={LIMITES_CAMPOS.OBSERVACAO_ESTOQUE}
                rows={2}
                onChange={setObsEntrada}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setModalEstoqueOpen(false)}
            disabled={adicionarEstoqueMutation.isPending}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            color="success"
            disabled={
              adicionarEstoqueMutation.isPending ||
              !qtdEntrada ||
              Number(qtdEntrada) <= 0 ||
              custoPagoEntrada === '' ||
              Number(custoPagoEntrada) < 0
            }
            onClick={() => {
              setErroEntrada(null);
              adicionarEstoqueMutation.mutate();
            }}
          >
            Confirmar Entrada
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={modalSubtrairOpen}
        onClose={() => !subtrairEstoqueMutation.isPending && setModalSubtrairOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Subtrair Estoque (Baixa Manual)</DialogTitle>
        <DialogContent dividers>
          <Render podeExibir={erroSaida}>
            <Alerta
              severity={SeveridadeAlertaEnum.ERROR}
              onClose={() => setErroSaida(null)}
            >
              {erroSaida}
            </Alerta>
          </Render>

          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <CampoTexto
                autoFocus
                required
                size="small"
                type="number"
                label={unidadeNomeAtual ? `Quantidade a Subtrair (${unidadeNomeAtual})` : 'Quantidade a Subtrair'}
                valor={qtdSaida}
                slotProps={{ htmlInput: { min: 0.001, max: estoqueAtual, step: '1' } }}
                helperText={`Disponível em estoque: ${formatarQuantidade(estoqueAtual)}`}
                onChange={setQtdSaida}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <CampoSelect
                required
                size="small"
                label="Motivo da Baixa"
                valor={motivoBaixaId}
                opcoes={opcoesMotivoBaixa}
                onChange={setMotivoBaixaId}
                sempreExibirBusca
                filtrarLocalmente={false}
                placeholderBusca="Buscar motivo de baixa..."
                onTermoBuscaChange={setTermoBuscaMotivo}
                carregando={carregandoMotivos}
                textoCarregando="Buscando motivos..."
                rotaPesquisa="/motivos-baixa-estoque"
                textoLinkPesquisa="Abrir motivos de baixa"
                tooltipLinkPesquisa="Abrir tela de cadastro de motivos de baixa"
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <CampoTextoMultilinha
                size="small"
                label="Observação (Opcional)"
                valor={obsSaida}
                maxLength={LIMITES_CAMPOS.OBSERVACAO_ESTOQUE}
                rows={2}
                onChange={setObsSaida}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setModalSubtrairOpen(false)}
            disabled={subtrairEstoqueMutation.isPending}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            color="error"
            disabled={
              subtrairEstoqueMutation.isPending ||
              !qtdSaida ||
              Number(qtdSaida) <= 0 ||
              Number(qtdSaida) > estoqueAtual ||
              !motivoBaixaId
            }
            onClick={() => {
              setErroSaida(null);
              subtrairEstoqueMutation.mutate();
            }}
          >
            Confirmar Baixa
          </Button>
        </DialogActions>
      </Dialog>

      <DialogoConfirmacao
        open={confirmInativarOpen}
        titulo={tituloDialogoSituacao}
        conteudo={conteudoDialogoSituacao}
        textoConfirmar={textoConfirmarDialogo}
        corConfirmar={corConfirmarDialogo}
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

export default ProdutoDetalhesPage;
