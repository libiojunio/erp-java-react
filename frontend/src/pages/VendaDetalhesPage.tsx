import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Card,
  CardHeader,
  CardContent,
  Button,
  Chip,
  CircularProgress,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelIcon from '@mui/icons-material/Cancel';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import { useParams, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { cancelarVendaPorId, finalizarVendaPorId } from '../services/vendaService';
import { Alerta } from '../components/common/Alerta';
import { Render } from '../components/common/Render';
import { DialogoConfirmacao } from '../components/common/DialogoConfirmacao';
import { NotificacaoSnackbar } from '../components/common/NotificacaoSnackbar';
import { DetalhesHeader } from '../components/layout/DetalhesHeader';
import {
  CampoData,
  CampoSelect,
  CampoTextoMultilinha,
  CampoVeiculo,
  CardItensVenda,
  OpcaoCampoSelect,
} from '../components/form';
import { StatusVendaEnum } from '../enums/StatusVendaEnum';
import { SeveridadeAlertaEnum } from '../enums/SeveridadeAlertaEnum';
import { LABEL_CANCELAR } from '../constants/textos';
import { ClienteVinculadoVeiculo } from '../types/veiculo';
import { VendaDadosIniciais, VendaDetalhe, VendaForm, VeiculoBuscaItem } from '../types/venda';
import { formatarDocumento } from '../utils/documentos';
import {
  clonarObjeto,
  formatarMoeda,
  normalizarDataHoraIso,
  obterDataHoraAtualIso,
  obterMensagemErroApi,
} from '../utils/formatadores';
import { LIMITES_CAMPOS } from '../utils/mascaras';

function criarFormVazio(): VendaForm {
  return {
    veiculoId: '',
    clienteId: '',
    dataVenda: obterDataHoraAtualIso(),
    formaPagamentoId: '',
    quantidadeParcelas: '1',
    valorDesconto: '0',
    observacoes: '',
    itens: [],
  };
}

export interface VendaDetalhesEmbutidoProps {
  modo: 'novo' | 'visualizar' | 'editar';
  vendaId?: number | null;
  veiculoInicial?: VeiculoBuscaItem | null;
  clienteInicialId?: number | null;
  onAlterarModo?: (modo: 'visualizar' | 'editar') => void;
  onSalvo?: (venda: any) => void;
  onCancelarNovo?: () => void;
}

export interface VendaDetalhesPageProps {
  embutido?: VendaDetalhesEmbutidoProps;
}

export const VendaDetalhesPage: React.FC<VendaDetalhesPageProps> = ({ embutido }) => {
  const { id: routeId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const veiculoIdQuery = searchParams.get('veiculoId');
  const queryClient = useQueryClient();

  const ehEmbutido = Boolean(embutido);
  const id = ehEmbutido ? (embutido?.vendaId ? String(embutido.vendaId) : undefined) : routeId;
  const isNovo = ehEmbutido ? embutido?.modo === 'novo' : location.pathname.includes('/vendas/novo');
  const isEdicao = ehEmbutido ? embutido?.modo === 'editar' : location.pathname.includes('/vendas/editar/');
  const isVisualizacao = !isNovo && !isEdicao;

  const [carregando, setCarregando] = useState(false);
  const [statusAtual, setStatusAtual] = useState<string>(StatusVendaEnum.ORCAMENTO);
  const [formData, setFormData] = useState<VendaForm>(() => criarFormVazio());
  const [initialFormData, setInitialFormData] = useState<VendaForm | null>(null);
  const [veiculoSelecionado, setVeiculoSelecionado] = useState<VeiculoBuscaItem | null>(null);
  const [clientesVinculadosPlaca, setClientesVinculadosPlaca] = useState<ClienteVinculadoVeiculo[]>([]);
  const [dataVendaErro, setDataVendaErro] = useState(false);
  const [formErro, setFormErro] = useState<string | null>(null);
  const [confirmCancelarOpen, setConfirmCancelarOpen] = useState(false);

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: SeveridadeAlertaEnum;
  }>({
    open: false,
    message: '',
    severity: SeveridadeAlertaEnum.SUCCESS,
  });

  const { data: dadosIniciais } = useQuery<VendaDadosIniciais>({
    queryKey: ['vendas-dados-iniciais'],
    queryFn: async () => {
      const res = await api.get('/vendas/dadosIniciais');
      return res.data?.dados;
    },
  });

  const {
    data: vendaCarregada,
    isLoading: carregandoQuery,
    refetch: refetchVenda,
  } = useQuery<VendaDetalhe | null>({
    queryKey: ['venda', id],
    queryFn: async () => {
      if (!id || isNovo) {
        return null;
      }
      const res = await api.get(`/vendas/${id}`);
      return res.data?.dados;
    },
    enabled: Boolean(id && !isNovo),
    staleTime: 0,
  });

  useEffect(() => {
    if (id && !isNovo) {
      refetchVenda();
    }
  }, [location.pathname, id, isNovo, refetchVenda]);

  useEffect(() => {
    if (isNovo) {
      const vazio = criarFormVazio();
      setFormData(vazio);
      setInitialFormData(clonarObjeto(vazio));
      setStatusAtual(StatusVendaEnum.ORCAMENTO);
      setVeiculoSelecionado(null);
      setClientesVinculadosPlaca([]);
      setDataVendaErro(false);
      setFormErro(null);

      if (ehEmbutido && embutido?.veiculoInicial?.id) {
        const v = embutido.veiculoInicial;
        const listaClientes = Array.isArray(v.clientes) ? v.clientes : [];
        let cliIdStr = '';
        if (
          embutido.clienteInicialId &&
          listaClientes.some((c) => Number(c.id) === Number(embutido.clienteInicialId))
        ) {
          cliIdStr = String(embutido.clienteInicialId);
        } else if (listaClientes.length === 1) {
          cliIdStr = String(listaClientes[0].id);
        }
        setVeiculoSelecionado(v);
        setClientesVinculadosPlaca(listaClientes);
        const inicialComVeiculo: VendaForm = {
          ...vazio,
          veiculoId: String(v.id),
          clienteId: cliIdStr,
        };
        setFormData(inicialComVeiculo);
        setInitialFormData(clonarObjeto(inicialComVeiculo));
        return;
      }

      if (!ehEmbutido && veiculoIdQuery) {
        api.get(`/veiculos/${veiculoIdQuery}`)
          .then((res) => {
            const v = res.data?.dados;
            if (v?.id) {
              const listaClientes = Array.isArray(v.clientes) ? v.clientes : [];
              setVeiculoSelecionado({
                id: v.id,
                placa: v.placa,
                tipo: v.tipo,
                marcaNome: v.marcaNome,
                modeloNome: v.modeloNome,
                anoFabricacao: v.anoFabricacao,
                corNome: v.corNome,
                clientes: listaClientes,
              });
              setClientesVinculadosPlaca(listaClientes);
              const inicialComVeiculo: VendaForm = {
                ...vazio,
                veiculoId: String(v.id),
                clienteId: listaClientes.length === 1 ? String(listaClientes[0].id) : '',
              };
              setFormData(inicialComVeiculo);
              setInitialFormData(clonarObjeto(inicialComVeiculo));
            }
          })
          .catch(() => {
            // Ignora caso o veículo informado na query não exista
          });
      }
      return;
    }

    if (vendaCarregada) {
      const carregado: VendaForm = {
        veiculoId: vendaCarregada.veiculoId ? String(vendaCarregada.veiculoId) : '',
        clienteId: vendaCarregada.clienteId ? String(vendaCarregada.clienteId) : '',
        dataVenda: normalizarDataHoraIso(vendaCarregada.dataVenda) || obterDataHoraAtualIso(),
        formaPagamentoId: vendaCarregada.formaPagamentoId ? String(vendaCarregada.formaPagamentoId) : '',
        quantidadeParcelas: vendaCarregada.quantidadeParcelas ? String(vendaCarregada.quantidadeParcelas) : '1',
        valorDesconto: vendaCarregada.valorDesconto !== undefined && vendaCarregada.valorDesconto !== null
          ? String(vendaCarregada.valorDesconto)
          : '0',
        observacoes: vendaCarregada.observacoes || '',
        versao: vendaCarregada.versao,
        itens: vendaCarregada.itens || [],
      };

      const cliVinculadoAtual: ClienteVinculadoVeiculo = {
        id: vendaCarregada.clienteId,
        tipoPessoa: vendaCarregada.clienteTipoPessoa || '',
        documento: vendaCarregada.clienteDocumento || null,
        nomeRazaoSocial: vendaCarregada.clienteNome,
      };

      setFormData(carregado);
      setInitialFormData(clonarObjeto(carregado));
      setStatusAtual(vendaCarregada.status || StatusVendaEnum.ORCAMENTO);
      setVeiculoSelecionado({
        id: vendaCarregada.veiculoId,
        placa: vendaCarregada.veiculoPlaca,
        marcaNome: vendaCarregada.veiculoDescricao || undefined,
        clientes: [cliVinculadoAtual],
      });
      setClientesVinculadosPlaca([cliVinculadoAtual]);
      setDataVendaErro(false);
      setFormErro(null);

      // Carrega a lista completa de clientes vinculados à placa caso esteja editando
      if (vendaCarregada.veiculoId && !isVisualizacao) {
        api.get(`/veiculos/${vendaCarregada.veiculoId}`)
          .then((res) => {
            const listaCli = res.data?.dados?.clientes;
            if (Array.isArray(listaCli) && listaCli.length > 0) {
              setClientesVinculadosPlaca(listaCli);
            }
          })
          .catch(() => {
            // Mantém o cliente atual em fallback
          });
      }
    }
  }, [isNovo, isVisualizacao, vendaCarregada, veiculoIdQuery, ehEmbutido, embutido?.veiculoInicial, embutido?.clienteInicialId]);

  useEffect(() => {
    setCarregando(carregandoQuery);
  }, [carregandoQuery]);

  const handleSelecionarVeiculo = (veiculo: VeiculoBuscaItem | null) => {
    if (!veiculo) {
      setVeiculoSelecionado(null);
      setClientesVinculadosPlaca([]);
      setFormData((prev) => ({
        ...prev,
        veiculoId: '',
        clienteId: '',
      }));
      return;
    }

    const listaClientes = veiculo.clientes || [];
    setVeiculoSelecionado(veiculo);
    setClientesVinculadosPlaca(listaClientes);

    let clientePadrao = '';
    if (listaClientes.length === 1) {
      clientePadrao = String(listaClientes[0].id);
    }

    setFormData((prev) => ({
      ...prev,
      veiculoId: String(veiculo.id),
      clienteId: clientePadrao,
    }));
  };

  const opcoesClientes = useMemo<OpcaoCampoSelect[]>(() => {
    return clientesVinculadosPlaca.map((cli) => {
      const doc = formatarDocumento(cli.documento || '', cli.tipoPessoa);
      const sufixo = doc ? ` — ${doc}` : '';
      return {
        valor: String(cli.id),
        descricao: `${cli.nomeRazaoSocial}${sufixo}`,
      };
    });
  }, [clientesVinculadosPlaca]);

  const isModified = useMemo(() => {
    if (!initialFormData) {
      return false;
    }
    return JSON.stringify(formData) !== JSON.stringify(initialFormData);
  }, [formData, initialFormData]);

  const formaPagamentoSelecionada = useMemo(() => {
    if (!formData.formaPagamentoId) {
      return null;
    }
    const detalhe = dadosIniciais?.formasPagamentoDetalhes?.find(
      (f) => String(f.id) === String(formData.formaPagamentoId),
    );
    if (detalhe) {
      return detalhe;
    }
    if (vendaCarregada && String(vendaCarregada.formaPagamentoId) === String(formData.formaPagamentoId)) {
      return {
        id: vendaCarregada.formaPagamentoId,
        nome: vendaCarregada.formaPagamentoNome || '',
        permiteParcelamento: Boolean(vendaCarregada.formaPagamentoPermiteParcelamento),
        maximoParcelas: vendaCarregada.formaPagamentoMaximoParcelas || 24,
        situacao: 'ATIVO',
      };
    }
    return null;
  }, [formData.formaPagamentoId, dadosIniciais?.formasPagamentoDetalhes, vendaCarregada]);

  const permiteParcelamento = Boolean(formaPagamentoSelecionada?.permiteParcelamento);
  const maximoParcelasPermitido = Math.min(24, Math.max(1, formaPagamentoSelecionada?.maximoParcelas || 24));

  const subtotalItens = formData.itens.reduce((acc, item) => acc + Number(item.valorSubtotal || 0), 0);
  const descontoNum = Number(formData.valorDesconto || 0);
  const descontoInvalido = Number.isNaN(descontoNum) || descontoNum < 0 || descontoNum > subtotalItens;
  const totalLiquidoVenda = Math.max(0, subtotalItens - (Number.isNaN(descontoNum) ? 0 : descontoNum));

  const opcoesParcelas = useMemo<OpcaoCampoSelect[]>(() => {
    return Array.from({ length: maximoParcelasPermitido }, (_, idx) => {
      const qtd = idx + 1;
      const valorParcela = totalLiquidoVenda / qtd;
      const sufixoValor = totalLiquidoVenda > 0 ? ` de ${formatarMoeda(valorParcela)}` : '';
      return {
        valor: String(qtd),
        descricao: `${qtd}x${sufixoValor}`,
      };
    });
  }, [maximoParcelasPermitido, totalLiquidoVenda]);

  const formularioValido = Boolean(
    formData.veiculoId &&
      formData.clienteId &&
      formData.dataVenda &&
      !dataVendaErro &&
      formData.formaPagamentoId &&
      formData.itens.length > 0 &&
      !descontoInvalido,
  );

  const salvarMutation = useMutation({
    mutationFn: async (finalizarAoSalvar: boolean) => {
      const payload = {
        veiculoId: Number(formData.veiculoId),
        clienteId: Number(formData.clienteId),
        dataVenda: formData.dataVenda,
        formaPagamentoId: Number(formData.formaPagamentoId),
        quantidadeParcelas: permiteParcelamento ? Number(formData.quantidadeParcelas || 1) : 1,
        valorDesconto: descontoNum || 0,
        observacoes: formData.observacoes.trim() || null,
        finalizar: finalizarAoSalvar,
        versao: formData.versao,
        itens: formData.itens.map((item) => ({
          pecaId: item.pecaId,
          quantidade: Number(item.quantidade),
          valorUnitario: Number(item.valorUnitario),
        })),
      };

      if (!isNovo && id) {
        const res = await api.put(`/vendas/${id}`, payload);
        return res.data;
      }
      const res = await api.post('/vendas', payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['vendas'] });
      queryClient.invalidateQueries({ queryKey: ['/vendas'] });
      queryClient.invalidateQueries({ queryKey: ['/pecas'] });
      const salvoId = data.dados?.id || id;

      setSnackbar({
        open: true,
        message: data.mensagem || 'Venda salva com sucesso!',
        severity: SeveridadeAlertaEnum.SUCCESS,
      });

      if (ehEmbutido) {
        embutido?.onSalvo?.(data.dados);
        return;
      }

      navigate(`/vendas/visualizar/${salvoId}`, { replace: true });
    },
    onError: (err: any) => {
      setFormErro(obterMensagemErroApi(err, 'Erro ao salvar a venda. Verifique os dados e o estoque dos produtos.'));
    },
  });

  const finalizarMutation = useMutation({
    mutationFn: async () => finalizarVendaPorId(id!),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['venda', id] });
      queryClient.invalidateQueries({ queryKey: ['/vendas'] });
      queryClient.invalidateQueries({ queryKey: ['/pecas'] });
      refetchVenda();
      setSnackbar({
        open: true,
        message: data.mensagem || 'Venda finalizada com sucesso!',
        severity: SeveridadeAlertaEnum.SUCCESS,
      });
      if (ehEmbutido) {
        embutido?.onSalvo?.(data.dados);
        embutido?.onAlterarModo?.('visualizar');
        return;
      }
      if (id && !isVisualizacao) {
        navigate(`/vendas/visualizar/${id}`, { replace: true });
      }
    },
    onError: (err: any) => {
      setFormErro(obterMensagemErroApi(err, 'Erro ao finalizar a venda. Verifique o estoque disponível.'));
    },
  });

  const cancelarMutation = useMutation({
    mutationFn: async () => cancelarVendaPorId(id!),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['venda', id] });
      queryClient.invalidateQueries({ queryKey: ['/vendas'] });
      queryClient.invalidateQueries({ queryKey: ['/pecas'] });
      setConfirmCancelarOpen(false);
      refetchVenda();
      setSnackbar({
        open: true,
        message: data.mensagem || 'Venda cancelada com sucesso!',
        severity: SeveridadeAlertaEnum.SUCCESS,
      });
      if (ehEmbutido) {
        embutido?.onSalvo?.(data.dados);
        embutido?.onAlterarModo?.('visualizar');
        return;
      }
      if (id && !isVisualizacao) {
        navigate(`/vendas/visualizar/${id}`, { replace: true });
      }
    },
    onError: (err: any) => {
      setConfirmCancelarOpen(false);
      setFormErro(obterMensagemErroApi(err, 'Erro ao cancelar a venda.'));
    },
  });

  if (carregando) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
        <CircularProgress />
      </Box>
    );
  }

  const ehOrcamento = statusAtual === StatusVendaEnum.ORCAMENTO;
  const ehFinalizada = statusAtual === StatusVendaEnum.FINALIZADA;
  const ehCancelada = statusAtual === StatusVendaEnum.CANCELADA;
  const carregandoOperacao =
    salvarMutation.isPending || finalizarMutation.isPending || cancelarMutation.isPending;

  let tituloPagina = 'Nova Venda de Produtos';
  let subtituloPagina = 'Selecione a placa do veículo, o cliente vinculado e adicione os produtos';
  if (isVisualizacao) {
    tituloPagina = `Venda #${id} — ${veiculoSelecionado?.placa || ''}`;
    subtituloPagina = 'Detalhes da venda de produtos e situação no estoque';
  } else if (isEdicao) {
    tituloPagina = `Alterando Venda #${id}`;
    subtituloPagina = 'Edição dos dados e produtos do orçamento';
  }

  let corStatusChip: 'warning' | 'success' | 'error' = 'warning';
  let textoStatusChip = 'Orçamento';
  if (ehFinalizada) {
    corStatusChip = 'success';
    textoStatusChip = 'Finalizada';
  } else if (ehCancelada) {
    corStatusChip = 'error';
    textoStatusChip = 'Cancelada';
  }

  const handleCancelarEdicao = () => {
    if (isEdicao) {
      if (initialFormData) {
        setFormData(clonarObjeto(initialFormData));
      }
      if (ehEmbutido) {
        embutido?.onAlterarModo?.('visualizar');
        return;
      }
      navigate(`/vendas/visualizar/${id}`, { replace: true });
      return;
    }
    if (ehEmbutido) {
      embutido?.onCancelarNovo?.();
      return;
    }
    navigate('/vendas');
  };

  let acoesHeader: React.ReactNode = null;
  if (isVisualizacao) {
    acoesHeader = (
      <>
        <Render podeExibir={ehOrcamento}>
          <>
            <Button
              variant="outlined"
              color="primary"
              startIcon={<EditIcon />}
              disabled={carregandoOperacao}
              onClick={() => {
                if (ehEmbutido) {
                  embutido?.onAlterarModo?.('editar');
                  return;
                }
                navigate(`/vendas/editar/${id}`, { replace: true });
              }}
            >
              Alterar
            </Button>
            <Button
              variant="contained"
              color="success"
              startIcon={<CheckCircleOutlineIcon />}
              disabled={carregandoOperacao}
              onClick={() => {
                setFormErro(null);
                finalizarMutation.mutate();
              }}
            >
              Finalizar Venda
            </Button>
          </>
        </Render>
        <Render podeExibir={!ehCancelada}>
          <Button
            variant="outlined"
            color="error"
            startIcon={<CancelIcon />}
            disabled={carregandoOperacao}
            onClick={() => setConfirmCancelarOpen(true)}
          >
            Cancelar Venda
          </Button>
        </Render>
      </>
    );
  } else {
    let desabilitarSalvarOrcamento = carregandoOperacao || !formularioValido;
    if (isEdicao && !isModified) {
      desabilitarSalvarOrcamento = true;
    }
    acoesHeader = (
      <>
        <Button
          variant="outlined"
          color="inherit"
          disabled={carregandoOperacao}
          onClick={handleCancelarEdicao}
        >
          {LABEL_CANCELAR}
        </Button>
        <Button
          variant="outlined"
          color="primary"
          startIcon={<SaveIcon />}
          disabled={desabilitarSalvarOrcamento}
          onClick={() => {
            setFormErro(null);
            salvarMutation.mutate(false);
          }}
        >
          Salvar Orçamento
        </Button>
        <Button
          variant="contained"
          color="primary"
          startIcon={<CheckCircleOutlineIcon />}
          disabled={carregandoOperacao || !formularioValido}
          onClick={() => {
            setFormErro(null);
            salvarMutation.mutate(true);
          }}
        >
          Finalizar Venda
        </Button>
      </>
    );
  }

  let helperCliente: React.ReactNode = undefined;
  let helperClienteErro = false;
  if (!isVisualizacao && !formData.veiculoId) {
    helperCliente = 'Selecione uma placa ao lado para listar os clientes vinculados.';
    helperClienteErro = true;
  } else if (!isVisualizacao && clientesVinculadosPlaca.length === 0) {
    helperCliente = 'Esta placa não possui clientes vinculados.';
    helperClienteErro = true;
  }

  return (
    <Box>
      <Render podeExibir={!ehEmbutido}>
        <DetalhesHeader
          titulo={tituloPagina}
          subtitulo={subtituloPagina}
          voltarPara="/vendas"
          onVoltar={() => navigate(-1)}
          acoes={
            <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
              <Render podeExibir={!isNovo}>
                <Chip
                  label={textoStatusChip}
                  color={corStatusChip}
                  size="small"
                  sx={{ fontWeight: 700, mr: 1 }}
                />
              </Render>
              {acoesHeader}
            </Box>
          }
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
              <Chip
                label={textoStatusChip}
                color={corStatusChip}
                size="small"
                sx={{ fontWeight: 700 }}
              />
            </Render>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            {acoesHeader}
          </Box>
        </Box>
      </Render>

      <Render podeExibir={formErro}>
        <Box sx={{ mb: 2 }}>
          <Alerta severity={SeveridadeAlertaEnum.ERROR} onClose={() => setFormErro(null)}>
            {formErro}
          </Alerta>
        </Box>
      </Render>

      <Render podeExibir={isEdicao && !ehOrcamento}>
        <Box sx={{ mb: 2 }}>
          <Alerta severity={SeveridadeAlertaEnum.WARNING}>
            Esta venda já foi <strong>{textoStatusChip}</strong> e não permite mais alterações.
          </Alerta>
        </Box>
      </Render>

      <Card elevation={1} sx={{ mb: 3 }}>
        <CardHeader
          avatar={<ReceiptLongIcon color="primary" />}
          title="Dados da Venda"
          slotProps={{ title: { variant: 'h6', fontWeight: 600, fontSize: '1.05rem' } }}
          sx={{
            bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'grey.50'),
            borderBottom: 1,
            borderColor: 'divider',
            py: 1.5,
          }}
        />
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <CampoVeiculo
                required
                visualizando={isVisualizacao || !ehOrcamento}
                label="Placa / Veículo"
                valor={formData.veiculoId}
                veiculoSelecionadoInicial={veiculoSelecionado}
                disabled={carregandoOperacao}
                onSelecionarVeiculo={handleSelecionarVeiculo}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <CampoSelect
                required
                visualizando={isVisualizacao || !ehOrcamento}
                label="Cliente Vinculado à Placa"
                valor={formData.clienteId}
                opcoes={opcoesClientes}
                disabled={carregandoOperacao || !formData.veiculoId}
                helperText={helperCliente}
                helperTextErro={helperClienteErro}
                exibirDescricaoNaVisualizacao
                rotaPesquisa="/clientes"
                textoLinkPesquisa="Abrir tela de clientes"
                tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de clientes"
                onChange={(val) => setFormData((prev) => ({ ...prev, clienteId: val }))}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <CampoData
                required
                habilitarHora
                visualizando={isVisualizacao || !ehOrcamento}
                size="small"
                label="Data da Venda"
                valor={formData.dataVenda}
                disabled={carregandoOperacao}
                onErroChange={setDataVendaErro}
                onChange={(val) => setFormData((prev) => ({ ...prev, dataVenda: val }))}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: permiteParcelamento ? 3 : 6 }}>
              <CampoSelect
                required
                visualizando={isVisualizacao || !ehOrcamento}
                label="Forma de Pagamento"
                valor={formData.formaPagamentoId}
                opcoes={dadosIniciais?.formasPagamento || []}
                disabled={carregandoOperacao}
                exibirDescricaoNaVisualizacao
                rotaPesquisa="/formas-pagamento"
                textoLinkPesquisa="Abrir tela de formas de pagamento"
                tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de formas de pagamento"
                onChange={(val) => {
                  const detalhe = dadosIniciais?.formasPagamentoDetalhes?.find((f) => String(f.id) === String(val));
                  const maxNova = detalhe?.permiteParcelamento ? Math.min(24, detalhe.maximoParcelas || 24) : 1;
                  setFormData((prev) => ({
                    ...prev,
                    formaPagamentoId: val,
                    quantidadeParcelas:
                      !detalhe?.permiteParcelamento
                        ? '1'
                        : String(Math.min(Number(prev.quantidadeParcelas || 1), maxNova)),
                  }));
                }}
              />
            </Grid>

            <Render podeExibir={permiteParcelamento}>
              <Grid size={{ xs: 12, sm: 3 }}>
                <CampoSelect
                  required
                  visualizando={isVisualizacao || !ehOrcamento}
                  label="Quantidade de Parcelas"
                  valor={formData.quantidadeParcelas}
                  opcoes={opcoesParcelas}
                  disabled={carregandoOperacao}
                  exibirDescricaoNaVisualizacao
                  limpavel={false}
                  onChange={(val) => setFormData((prev) => ({ ...prev, quantidadeParcelas: val }))}
                />
              </Grid>
            </Render>

            <Grid size={{ xs: 12 }}>
              <CampoTextoMultilinha
                visualizando={isVisualizacao || !ehOrcamento}
                label="Observações"
                valor={formData.observacoes}
                maxLength={LIMITES_CAMPOS.OBSERVACOES_VENDA}
                rows={3}
                placeholder="Digite observações da venda (suporta quebra de linha)..."
                disabled={carregandoOperacao}
                onChange={(val) => setFormData((prev) => ({ ...prev, observacoes: val }))}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <CardItensVenda
        visualizando={isVisualizacao || !ehOrcamento}
        itens={formData.itens}
        valorDesconto={formData.valorDesconto}
        disabled={carregandoOperacao}
        onChangeItens={(novosItens) => setFormData((prev) => ({ ...prev, itens: novosItens }))}
        onChangeDesconto={(novoDesc) => setFormData((prev) => ({ ...prev, valorDesconto: novoDesc }))}
      />

      <Render podeExibir={ehEmbutido}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 1, mt: 2 }}>
          {acoesHeader}
        </Box>
      </Render>

      <DialogoConfirmacao
        open={confirmCancelarOpen}
        titulo="Cancelar Venda"
        conteudo={
          <Typography variant="body1">
            {ehFinalizada
              ? `Deseja cancelar a Venda #${id}? As quantidades dos produtos serão estornadas automaticamente para o estoque.`
              : `Deseja cancelar o orçamento #${id}?`}
          </Typography>
        }
        textoConfirmar="Confirmar Cancelamento"
        corConfirmar="error"
        carregando={cancelarMutation.isPending}
        onCancelar={() => setConfirmCancelarOpen(false)}
        onConfirmar={() => cancelarMutation.mutate()}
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

export default VendaDetalhesPage;
