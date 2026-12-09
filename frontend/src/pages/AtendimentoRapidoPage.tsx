import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Paper,
  Tab,
  Tabs,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import BoltIcon from '@mui/icons-material/Bolt';
import SearchIcon from '@mui/icons-material/Search';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import PersonIcon from '@mui/icons-material/Person';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import LinkIcon from '@mui/icons-material/Link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { buscarVeiculosPorPlaca } from '../services/veiculoService';
import { Alerta } from '../components/common/Alerta';
import { Render } from '../components/common/Render';
import { NotificacaoSnackbar } from '../components/common/NotificacaoSnackbar';
import { CampoCliente, CampoTexto, CampoVeiculo } from '../components/form';
import { ClienteDetalhesPage } from './ClienteDetalhesPage';
import { VeiculoDetalhesPage } from './VeiculoDetalhesPage';
import { VendaDetalhesPage } from './VendaDetalhesPage';
import { ClienteItem, TipoPessoa } from '../types/cliente';
import { ClienteVinculadoVeiculo, VeiculoItem } from '../types/veiculo';
import { VeiculoBuscaItem } from '../types/venda';
import { SeveridadeAlertaEnum } from '../enums/SeveridadeAlertaEnum';
import { SituacaoEnum } from '../enums/SituacaoEnum';
import { formatarDocumento } from '../utils/documentos';
import { obterMensagemErroApi } from '../utils/formatadores';
import { LIMITES_CAMPOS, mascaraPlaca } from '../utils/mascaras';

interface AvisoConsulta {
  severidade: SeveridadeAlertaEnum;
  texto: string;
}

function paraClienteVinculado(cli: any): ClienteVinculadoVeiculo {
  return {
    id: Number(cli.id),
    tipoPessoa: cli.tipoPessoa || 'PF',
    documento: cli.documento || null,
    nomeRazaoSocial: cli.nomeRazaoSocial || cli.nomeFantasia || `Cliente #${cli.id}`,
    nomeFantasia: cli.nomeFantasia || null,
    situacao: cli.situacao || SituacaoEnum.ATIVO,
  };
}

function paraClienteItem(cli: ClienteVinculadoVeiculo): ClienteItem {
  return {
    id: cli.id,
    tipoPessoa: (cli.tipoPessoa === 'PJ' ? 'PJ' : 'PF') as TipoPessoa,
    documento: cli.documento || '',
    nomeRazaoSocial: cli.nomeRazaoSocial,
    situacao: cli.situacao || SituacaoEnum.ATIVO,
  };
}

function paraVeiculoBusca(veic: any): VeiculoBuscaItem {
  return {
    id: Number(veic.id),
    placa: veic.placa,
    tipo: veic.tipo,
    marcaNome: veic.marcaNome || null,
    modeloNome: veic.modeloNome || null,
    anoFabricacao: veic.anoFabricacao || null,
    corNome: veic.corNome || null,
    clientes: Array.isArray(veic.clientes) ? veic.clientes : [],
  };
}

export const AtendimentoRapidoPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [atendimentoChave, setAtendimentoChave] = useState<number>(1);
  const [abaAtiva, setAbaAtiva] = useState<number>(0);

  const [placaBusca, setPlacaBusca] = useState<string>('');
  const [placaPendenteCadastro, setPlacaPendenteCadastro] = useState<string>('');
  const [consultandoPlaca, setConsultandoPlaca] = useState<boolean>(false);
  const [avisoConsulta, setAvisoConsulta] = useState<AvisoConsulta | null>(null);
  const [sugestoesParciais, setSugestoesParciais] = useState<VeiculoBuscaItem[]>([]);
  const [clientesDaPlaca, setClientesDaPlaca] = useState<ClienteVinculadoVeiculo[]>([]);

  const [clienteSelecionado, setClienteSelecionado] = useState<ClienteVinculadoVeiculo | null>(null);
  const [modoClienteTab, setModoClienteTab] = useState<'selecionar' | 'novo'>('selecionar');
  const [modoFormCliente, setModoFormCliente] = useState<'visualizar' | 'editar'>('visualizar');

  const [veiculoSelecionado, setVeiculoSelecionado] = useState<VeiculoBuscaItem | null>(null);
  const [modoVeiculoTab, setModoVeiculoTab] = useState<'selecionar' | 'novo'>('selecionar');
  const [modoFormVeiculo, setModoFormVeiculo] = useState<'visualizar' | 'editar'>('visualizar');
  const [vinculandoCliente, setVinculandoCliente] = useState<boolean>(false);

  const [vendaSalvaId, setVendaSalvaId] = useState<number | null>(null);
  const [modoFormVenda, setModoFormVenda] = useState<'novo' | 'visualizar' | 'editar'>('novo');

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: SeveridadeAlertaEnum;
  }>({
    open: false,
    message: '',
    severity: SeveridadeAlertaEnum.SUCCESS,
  });

  const { data: veiculosDoCliente = [] } = useQuery<VeiculoItem[]>({
    queryKey: ['atendimento-veiculos-cliente', clienteSelecionado?.id],
    queryFn: async () => {
      if (!clienteSelecionado?.id) {
        return [];
      }
      const res = await api.get('/veiculos', {
        params: {
          clienteId: clienteSelecionado.id,
          situacoes: SituacaoEnum.ATIVO,
          size: 20,
        },
      });
      const content = res.data?.dados?.content;
      return Array.isArray(content) ? content : [];
    },
    enabled: Boolean(clienteSelecionado?.id && abaAtiva === 1),
  });

  useEffect(() => {
    if (!veiculoSelecionado?.id || abaAtiva !== 2) {
      return;
    }
    if (!veiculoSelecionado.clientes || veiculoSelecionado.clientes.length === 0) {
      api.get(`/veiculos/${veiculoSelecionado.id}`)
        .then((res) => {
          const dados = res.data?.dados;
          if (dados?.id) {
            setVeiculoSelecionado(paraVeiculoBusca(dados));
          }
        })
        .catch(() => {
          // Ignora falha silenciosa ao atualizar detalhes
        });
    }
  }, [abaAtiva, veiculoSelecionado?.id]);

  const clienteEstaVinculadoAoVeiculo = useMemo(() => {
    if (!clienteSelecionado || !veiculoSelecionado) {
      return false;
    }
    return (veiculoSelecionado.clientes || []).some(
      (c) => Number(c.id) === Number(clienteSelecionado.id),
    );
  }, [clienteSelecionado, veiculoSelecionado]);

  const limparAtendimento = () => {
    setAtendimentoChave((prev) => prev + 1);
    setAbaAtiva(0);
    setPlacaBusca('');
    setPlacaPendenteCadastro('');
    setAvisoConsulta(null);
    setSugestoesParciais([]);
    setClientesDaPlaca([]);
    setClienteSelecionado(null);
    setModoClienteTab('selecionar');
    setModoFormCliente('visualizar');
    setVeiculoSelecionado(null);
    setModoVeiculoTab('selecionar');
    setModoFormVeiculo('visualizar');
    setVendaSalvaId(null);
    setModoFormVenda('novo');
  };

  const aplicarVeiculoEncontrado = (veic: VeiculoBuscaItem) => {
    setSugestoesParciais([]);
    setVeiculoSelecionado(veic);
    setModoVeiculoTab('selecionar');
    setModoFormVeiculo('visualizar');
    setPlacaPendenteCadastro('');
    setVendaSalvaId(null);
    setModoFormVenda('novo');

    const vinculados = Array.isArray(veic.clientes) ? veic.clientes : [];
    setClientesDaPlaca(vinculados);

    if (vinculados.length === 1) {
      const unico = vinculados[0];
      setClienteSelecionado(unico);
      setModoClienteTab('selecionar');
      setModoFormCliente('visualizar');
      setAvisoConsulta({
        severidade: SeveridadeAlertaEnum.SUCCESS,
        texto: `Placa ${veic.placa} encontrada! Cliente "${unico.nomeRazaoSocial}" e veículo identificados automaticamente.`,
      });
      setAbaAtiva(2);
      return;
    }

    if (vinculados.length > 1) {
      setClienteSelecionado(null);
      setModoClienteTab('selecionar');
      setModoFormCliente('visualizar');
      setAvisoConsulta({
        severidade: SeveridadeAlertaEnum.INFO,
        texto: `Placa ${veic.placa} encontrada com ${vinculados.length} clientes vinculados. Selecione qual cliente está realizando o atendimento na Aba 1.`,
      });
      setAbaAtiva(0);
      return;
    }

    setClienteSelecionado(null);
    setModoClienteTab('selecionar');
    setModoFormCliente('visualizar');
    setAvisoConsulta({
      severidade: SeveridadeAlertaEnum.WARNING,
      texto: `Veículo de placa ${veic.placa} encontrado sem cliente vinculado. Selecione ou cadastre o cliente na Aba 1.`,
    });
    setAbaAtiva(0);
  };

  const handleVerificarPlaca = async () => {
    const limpa = mascaraPlaca(placaBusca);
    if (limpa.length < 2) {
      setAvisoConsulta({
        severidade: SeveridadeAlertaEnum.WARNING,
        texto: 'Digite pelo menos 2 caracteres da placa para verificar.',
      });
      return;
    }

    setConsultandoPlaca(true);
    setAvisoConsulta(null);
    setSugestoesParciais([]);

    try {
      const encontrados = await buscarVeiculosPorPlaca(limpa, 10);
      const exato = encontrados.find(
        (v) => mascaraPlaca(v.placa) === limpa,
      );

      if (exato) {
        aplicarVeiculoEncontrado(exato);
        return;
      }

      if (encontrados.length === 1 && limpa.length === 7) {
        aplicarVeiculoEncontrado(encontrados[0]);
        return;
      }

      if (encontrados.length > 0) {
        setSugestoesParciais(encontrados);
        setAvisoConsulta({
          severidade: SeveridadeAlertaEnum.INFO,
          texto: `Encontrados ${encontrados.length} veículos semelhantes a "${limpa}". Selecione abaixo ou informe a placa completa para cadastrar um novo veículo.`,
        });
        return;
      }

      setClienteSelecionado(null);
      setClientesDaPlaca([]);
      setVeiculoSelecionado(null);
      setVendaSalvaId(null);
      setModoFormVenda('novo');
      setPlacaPendenteCadastro(limpa);
      setModoClienteTab('selecionar');
      setModoVeiculoTab('novo');
      setAbaAtiva(0);
      setAvisoConsulta({
        severidade: SeveridadeAlertaEnum.WARNING,
        texto: `Nenhum veículo encontrado com a placa ${limpa}. Identifique ou cadastre o cliente na Aba 1 e em seguida finalize o veículo na Aba 2 (a placa já será pré-preenchida).`,
      });
    } catch (err: any) {
      setAvisoConsulta({
        severidade: SeveridadeAlertaEnum.ERROR,
        texto: obterMensagemErroApi(err, 'Erro ao consultar veículo pela placa.'),
      });
    } finally {
      setConsultandoPlaca(false);
    }
  };

  const handleSelecionarVeiculoPorId = async (veiculoId: number) => {
    try {
      const res = await api.get(`/veiculos/${veiculoId}`);
      const dados = res.data?.dados;
      if (dados?.id) {
        const veicBusca = paraVeiculoBusca(dados);
        setVeiculoSelecionado(veicBusca);
        setModoVeiculoTab('selecionar');
        setModoFormVeiculo('visualizar');
      }
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: obterMensagemErroApi(err, 'Erro ao carregar dados do veículo selecionado.'),
        severity: SeveridadeAlertaEnum.ERROR,
      });
    }
  };

  const handleVincularClienteAoVeiculoAtual = async () => {
    if (!clienteSelecionado || !veiculoSelecionado) {
      return;
    }
    setVinculandoCliente(true);
    try {
      const detalhesRes = await api.get(`/veiculos/${veiculoSelecionado.id}`);
      const detalhes = detalhesRes.data?.dados;
      if (!detalhes?.id) {
        return;
      }

      const idsAtuais: number[] = Array.isArray(detalhes.clientes)
        ? detalhes.clientes.map((c: any) => Number(c.id))
        : [];
      if (!idsAtuais.includes(Number(clienteSelecionado.id))) {
        idsAtuais.push(Number(clienteSelecionado.id));
      }

      const payload = {
        placa: detalhes.placa,
        placaAnterior: detalhes.placaAnterior || null,
        tipo: detalhes.tipo,
        marcaId: detalhes.marcaId || null,
        modeloId: detalhes.modeloId || null,
        anoFabricacao: detalhes.anoFabricacao || null,
        corId: detalhes.corId || null,
        versao: detalhes.versao,
        clienteIds: idsAtuais,
      };

      const atualizadoRes = await api.put(`/veiculos/${detalhes.id}`, payload);
      const atualizado = atualizadoRes.data?.dados;
      if (atualizado?.id) {
        setVeiculoSelecionado(paraVeiculoBusca(atualizado));
      }
      queryClient.invalidateQueries({ queryKey: ['veiculo', String(detalhes.id)] });
      queryClient.invalidateQueries({ queryKey: ['atendimento-veiculos-cliente', clienteSelecionado.id] });
      setSnackbar({
        open: true,
        message: `Cliente "${clienteSelecionado.nomeRazaoSocial}" vinculado ao veículo ${detalhes.placa} com sucesso!`,
        severity: SeveridadeAlertaEnum.SUCCESS,
      });
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: obterMensagemErroApi(err, 'Erro ao vincular o cliente ao veículo.'),
        severity: SeveridadeAlertaEnum.ERROR,
      });
    } finally {
      setVinculandoCliente(false);
    }
  };

  const labelTabCliente = (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
      <span>1. Cliente</span>
      <Render podeExibir={Boolean(clienteSelecionado)}>
        <CheckCircleIcon fontSize="small" color="success" />
      </Render>
    </Box>
  );

  const labelTabVeiculo = (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
      <span>2. Veículo</span>
      <Render podeExibir={Boolean(veiculoSelecionado)}>
        <CheckCircleIcon fontSize="small" color="success" />
      </Render>
    </Box>
  );

  const labelTabVenda = (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
      <span>3. Venda</span>
      <Render podeExibir={Boolean(vendaSalvaId)}>
        <CheckCircleIcon fontSize="small" color="success" />
      </Render>
    </Box>
  );

  const descricaoVeiculoResumo = veiculoSelecionado
    ? [veiculoSelecionado.placa, veiculoSelecionado.marcaNome, veiculoSelecionado.modeloNome]
        .filter(Boolean)
        .join(' — ')
    : '';

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.5 }}>
          <BoltIcon color="primary" fontSize="large" />
          <Typography variant="h4" sx={{ fontWeight: 700, fontSize: { xs: '1.5rem', sm: '2rem' } }}>
            Atendimento Rápido (Balcão)
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary">
          Identifique o cliente pela placa do veículo, confirme ou cadastre os dados necessários e registre a venda sem sair da tela.
        </Typography>
      </Box>

      <Card elevation={2} sx={{ mb: 3 }}>
        <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>
            Consulta Rápida por Placa
          </Typography>

          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, sm: 5, md: 4 }}>
              <CampoTexto
                autoFocus
                size="small"
                label="Digite a placa do veículo"
                placeholder="Ex: ABC1D23"
                valor={placaBusca}
                formatador={mascaraPlaca}
                maxLength={LIMITES_CAMPOS.PLACA}
                disabled={consultandoPlaca}
                onChange={(val) => setPlacaBusca(mascaraPlaca(val))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleVerificarPlaca();
                  }
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 'auto' }}>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<SearchIcon />}
                  disabled={consultandoPlaca || mascaraPlaca(placaBusca).length < 2}
                  onClick={handleVerificarPlaca}
                >
                  {consultandoPlaca ? 'Verificando...' : 'Verificar Placa'}
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  startIcon={<RestartAltIcon />}
                  onClick={limparAtendimento}
                >
                  Novo Atendimento
                </Button>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 'auto' }} sx={{ ml: { md: 'auto' } }}>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
                <Chip
                  icon={clienteSelecionado ? <CheckCircleIcon /> : <PersonIcon />}
                  label={
                    clienteSelecionado
                      ? `Cliente: ${clienteSelecionado.nomeRazaoSocial}`
                      : 'Cliente: Pendente'
                  }
                  color={clienteSelecionado ? 'success' : 'default'}
                  variant={clienteSelecionado ? 'filled' : 'outlined'}
                  size="small"
                  sx={{ fontWeight: 600 }}
                  onClick={() => setAbaAtiva(0)}
                />
                <Chip
                  icon={veiculoSelecionado ? <CheckCircleIcon /> : <DirectionsCarIcon />}
                  label={
                    veiculoSelecionado
                      ? `Veículo: ${descricaoVeiculoResumo}`
                      : 'Veículo: Pendente'
                  }
                  color={veiculoSelecionado ? 'success' : 'default'}
                  variant={veiculoSelecionado ? 'filled' : 'outlined'}
                  size="small"
                  sx={{ fontWeight: 600 }}
                  onClick={() => setAbaAtiva(1)}
                />
                <Render podeExibir={Boolean(clienteSelecionado && veiculoSelecionado && abaAtiva !== 2)}>
                  <Button
                    size="small"
                    variant="contained"
                    color="success"
                    endIcon={<ArrowForwardIcon />}
                    onClick={() => setAbaAtiva(2)}
                  >
                    Ir para Venda
                  </Button>
                </Render>
              </Box>
            </Grid>
          </Grid>

          <Render podeExibir={Boolean(avisoConsulta)}>
            <Box sx={{ mt: 2 }}>
              <Alerta
                severity={avisoConsulta?.severidade || SeveridadeAlertaEnum.INFO}
                onClose={() => setAvisoConsulta(null)}
              >
                {avisoConsulta?.texto}
              </Alerta>
            </Box>
          </Render>

          <Render podeExibir={sugestoesParciais.length > 0}>
            <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                Veículos encontrados:
              </Typography>
              {sugestoesParciais.map((v) => (
                <Chip
                  key={v.id}
                  label={`${v.placa}${v.modeloNome ? ` — ${v.modeloNome}` : ''}`}
                  size="small"
                  color="primary"
                  variant="outlined"
                  clickable
                  onClick={() => aplicarVeiculoEncontrado(v)}
                />
              ))}
            </Box>
          </Render>
        </CardContent>
      </Card>

      <Paper elevation={1} sx={{ mb: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: { xs: 1, sm: 3 }, pt: 1 }}>
          <Tabs
            value={abaAtiva}
            onChange={(_, val) => setAbaAtiva(val)}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
          >
            <Tab icon={<PersonIcon />} iconPosition="start" label={labelTabCliente} />
            <Tab icon={<DirectionsCarIcon />} iconPosition="start" label={labelTabVeiculo} />
            <Tab icon={<ReceiptLongIcon />} iconPosition="start" label={labelTabVenda} />
          </Tabs>
        </Box>

        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          {/* ABA 1: CLIENTE */}
          <Render podeExibir={abaAtiva === 0}>
            <Box>
              <Render podeExibir={clientesDaPlaca.length > 1}>
                <Box
                  sx={{
                    mb: 2.5,
                    p: 1.5,
                    borderRadius: 1.5,
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                    Clientes vinculados à placa {veiculoSelecionado?.placa}:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {clientesDaPlaca.map((cli) => {
                      const selecionado = Number(clienteSelecionado?.id) === Number(cli.id);
                      const doc = formatarDocumento(cli.documento || '', cli.tipoPessoa);
                      return (
                        <Chip
                          key={cli.id}
                          label={doc ? `${cli.nomeRazaoSocial} (${doc})` : cli.nomeRazaoSocial}
                          color={selecionado ? 'primary' : 'default'}
                          variant={selecionado ? 'filled' : 'outlined'}
                          clickable
                          onClick={() => {
                            setClienteSelecionado(cli);
                            setModoClienteTab('selecionar');
                            setModoFormCliente('visualizar');
                          }}
                        />
                      );
                    })}
                  </Box>
                </Box>
              </Render>

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 2,
                  mb: 2.5,
                }}
              >
                <ToggleButtonGroup
                  value={modoClienteTab}
                  exclusive
                  size="small"
                  color="primary"
                  onChange={(_, val) => {
                    if (val) {
                      setModoClienteTab(val);
                    }
                  }}
                >
                  <ToggleButton value="selecionar">
                    <SearchIcon sx={{ mr: 0.75, fontSize: 18 }} /> Selecionar Cliente Existente
                  </ToggleButton>
                  <ToggleButton value="novo">
                    <PersonAddAlt1Icon sx={{ mr: 0.75, fontSize: 18 }} /> Cadastrar Novo Cliente
                  </ToggleButton>
                </ToggleButtonGroup>

                <Render podeExibir={Boolean(clienteSelecionado && modoClienteTab === 'selecionar')}>
                  <Button
                    variant="contained"
                    color="primary"
                    endIcon={<ArrowForwardIcon />}
                    onClick={() => {
                      if (!veiculoSelecionado && placaPendenteCadastro) {
                        setModoVeiculoTab('novo');
                      }
                      setAbaAtiva(1);
                    }}
                  >
                    Avançar para Veículo
                  </Button>
                </Render>
              </Box>

              <Render podeExibir={modoClienteTab === 'selecionar'}>
                <Box>
                  <Box sx={{ mb: 3 }}>
                    <CampoCliente
                      label="Buscar Cliente Existente (Nome, Fantasia ou CPF/CNPJ)"
                      valor={clienteSelecionado?.id ? String(clienteSelecionado.id) : ''}
                      clienteSelecionadoInicial={clienteSelecionado ? paraClienteItem(clienteSelecionado) : null}
                      onSelecionarCliente={(cli) => {
                        if (cli) {
                          setClienteSelecionado(paraClienteVinculado(cli));
                          setModoFormCliente('visualizar');
                        } else {
                          setClienteSelecionado(null);
                        }
                      }}
                    />
                  </Box>

                  <Render podeExibir={Boolean(clienteSelecionado?.id)}>
                    <ClienteDetalhesPage
                      key={`cli-${atendimentoChave}-${clienteSelecionado?.id}`}
                      embutido={{
                        modo: modoFormCliente,
                        clienteId: clienteSelecionado?.id,
                        onAlterarModo: setModoFormCliente,
                        onSalvo: (cliSalvo) => {
                          if (cliSalvo?.id) {
                            setClienteSelecionado(paraClienteVinculado(cliSalvo));
                          }
                          setModoFormCliente('visualizar');
                          setSnackbar({
                            open: true,
                            message: 'Dados do cliente atualizados com sucesso!',
                            severity: SeveridadeAlertaEnum.SUCCESS,
                          });
                        },
                      }}
                    />
                  </Render>
                </Box>
              </Render>

              <Render podeExibir={modoClienteTab === 'novo'}>
                <ClienteDetalhesPage
                  key={`cli-novo-${atendimentoChave}`}
                  embutido={{
                    modo: 'novo',
                    onCancelarNovo: () => setModoClienteTab('selecionar'),
                    onSalvo: (cliSalvo) => {
                      const vinculado = paraClienteVinculado(cliSalvo);
                      setClienteSelecionado(vinculado);
                      setModoClienteTab('selecionar');
                      setModoFormCliente('visualizar');
                      setSnackbar({
                        open: true,
                        message: `Cliente "${vinculado.nomeRazaoSocial}" cadastrado!`,
                        severity: SeveridadeAlertaEnum.SUCCESS,
                      });
                      if (!veiculoSelecionado) {
                        setModoVeiculoTab('novo');
                      }
                      setAbaAtiva(1);
                    },
                  }}
                />
              </Render>
            </Box>
          </Render>

          {/* ABA 2: VEÍCULO */}
          <Render podeExibir={abaAtiva === 1}>
            <Box>
              <Render podeExibir={!clienteSelecionado}>
                <Box sx={{ mb: 2 }}>
                  <Alerta severity={SeveridadeAlertaEnum.INFO}>
                    Dica: selecione ou cadastre o cliente na Aba 1 antes de cadastrar um novo veículo para que o vínculo seja preenchido automaticamente.
                  </Alerta>
                </Box>
              </Render>

              <Render podeExibir={Boolean(clienteSelecionado && veiculosDoCliente.length > 0)}>
                <Box
                  sx={{
                    mb: 2.5,
                    p: 1.5,
                    borderRadius: 1.5,
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                    Veículos vinculados a {clienteSelecionado?.nomeRazaoSocial}:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {veiculosDoCliente.map((veic) => {
                      const selecionado = Number(veiculoSelecionado?.id) === Number(veic.id);
                      const labelVeic = [veic.placa, veic.marcaNome, veic.modeloNome].filter(Boolean).join(' — ');
                      return (
                        <Chip
                          key={veic.id}
                          icon={<DirectionsCarIcon fontSize="small" />}
                          label={labelVeic}
                          color={selecionado ? 'primary' : 'default'}
                          variant={selecionado ? 'filled' : 'outlined'}
                          clickable
                          onClick={() => handleSelecionarVeiculoPorId(veic.id)}
                        />
                      );
                    })}
                  </Box>
                </Box>
              </Render>

              <Render
                podeExibir={Boolean(
                  clienteSelecionado &&
                    veiculoSelecionado &&
                    modoVeiculoTab === 'selecionar' &&
                    !clienteEstaVinculadoAoVeiculo,
                )}
              >
                <Box sx={{ mb: 2 }}>
                  <Alerta
                    severity={SeveridadeAlertaEnum.WARNING}
                    action={
                      <Button
                        size="small"
                        color="inherit"
                        variant="outlined"
                        startIcon={<LinkIcon />}
                        disabled={vinculandoCliente}
                        onClick={handleVincularClienteAoVeiculoAtual}
                      >
                        {vinculandoCliente ? 'Vinculando...' : 'Vincular Cliente Agora'}
                      </Button>
                    }
                  >
                    O cliente <strong>{clienteSelecionado?.nomeRazaoSocial}</strong> ainda não está vinculado à placa{' '}
                    <strong>{veiculoSelecionado?.placa}</strong>. Vincule-o antes de registrar a venda.
                  </Alerta>
                </Box>
              </Render>

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 2,
                  mb: 2.5,
                }}
              >
                <ToggleButtonGroup
                  value={modoVeiculoTab}
                  exclusive
                  size="small"
                  color="primary"
                  onChange={(_, val) => {
                    if (val) {
                      setModoVeiculoTab(val);
                    }
                  }}
                >
                  <ToggleButton value="selecionar">
                    <SearchIcon sx={{ mr: 0.75, fontSize: 18 }} /> Selecionar Veículo Existente
                  </ToggleButton>
                  <ToggleButton value="novo">
                    <AddCircleOutlineIcon sx={{ mr: 0.75, fontSize: 18 }} /> Cadastrar Novo Veículo
                  </ToggleButton>
                </ToggleButtonGroup>

                <Render podeExibir={Boolean(veiculoSelecionado && modoVeiculoTab === 'selecionar')}>
                  <Button
                    variant="contained"
                    color="primary"
                    endIcon={<ArrowForwardIcon />}
                    onClick={() => setAbaAtiva(2)}
                  >
                    Avançar para Venda
                  </Button>
                </Render>
              </Box>

              <Render podeExibir={modoVeiculoTab === 'selecionar'}>
                <Box>
                  <Box sx={{ mb: 3 }}>
                    <CampoVeiculo
                      size="medium"
                      label="Buscar Veículo Existente (Placa, Marca ou Modelo)"
                      valor={veiculoSelecionado?.id ? String(veiculoSelecionado.id) : ''}
                      veiculoSelecionadoInicial={veiculoSelecionado}
                      onSelecionarVeiculo={(veic) => {
                        if (veic) {
                          setVeiculoSelecionado(veic);
                          setModoFormVeiculo('visualizar');
                          if (!clienteSelecionado && veic.clientes?.length === 1) {
                            setClienteSelecionado(veic.clientes[0]);
                          }
                        } else {
                          setVeiculoSelecionado(null);
                        }
                      }}
                    />
                  </Box>

                  <Render podeExibir={Boolean(veiculoSelecionado?.id)}>
                    <VeiculoDetalhesPage
                      key={`veic-${atendimentoChave}-${veiculoSelecionado?.id}`}
                      embutido={{
                        modo: modoFormVeiculo,
                        veiculoId: veiculoSelecionado?.id,
                        onAlterarModo: setModoFormVeiculo,
                        onSalvo: (veicSalvo) => {
                          if (veicSalvo?.id) {
                            setVeiculoSelecionado(paraVeiculoBusca(veicSalvo));
                          }
                          setModoFormVeiculo('visualizar');
                          setSnackbar({
                            open: true,
                            message: 'Dados do veículo atualizados com sucesso!',
                            severity: SeveridadeAlertaEnum.SUCCESS,
                          });
                        },
                      }}
                    />
                  </Render>
                </Box>
              </Render>

              <Render podeExibir={modoVeiculoTab === 'novo'}>
                <VeiculoDetalhesPage
                  key={`veic-novo-${atendimentoChave}-${placaPendenteCadastro}`}
                  embutido={{
                    modo: 'novo',
                    placaInicial: placaPendenteCadastro,
                    clientesIniciais: clienteSelecionado ? [clienteSelecionado] : [],
                    onCancelarNovo: () => setModoVeiculoTab('selecionar'),
                    onSalvo: (veicSalvo) => {
                      const veic = paraVeiculoBusca(veicSalvo);
                      setVeiculoSelecionado(veic);
                      setPlacaPendenteCadastro('');
                      setModoVeiculoTab('selecionar');
                      setModoFormVeiculo('visualizar');
                      setSnackbar({
                        open: true,
                        message: `Veículo ${veic.placa} cadastrado!`,
                        severity: SeveridadeAlertaEnum.SUCCESS,
                      });
                      setAbaAtiva(2);
                    },
                  }}
                />
              </Render>
            </Box>
          </Render>

          {/* ABA 3: VENDA */}
          <Render podeExibir={abaAtiva === 2}>
            <Box>
              <Render podeExibir={Boolean(!veiculoSelecionado || !clienteSelecionado)}>
                <Box sx={{ mb: 2 }}>
                  <Alerta severity={SeveridadeAlertaEnum.INFO}>
                    Selecione ou cadastre o cliente e o veículo nas abas anteriores (ou busque diretamente a placa abaixo).
                  </Alerta>
                </Box>
              </Render>

              <VendaDetalhesPage
                key={`venda-${atendimentoChave}-${vendaSalvaId || 'nova'}`}
                embutido={{
                  modo: modoFormVenda,
                  vendaId: vendaSalvaId,
                  veiculoInicial: veiculoSelecionado,
                  clienteInicialId: clienteSelecionado?.id || null,
                  onAlterarModo: setModoFormVenda,
                  onCancelarNovo: () => setAbaAtiva(1),
                  onSalvo: (vendaSalva) => {
                    if (vendaSalva?.id) {
                      setVendaSalvaId(Number(vendaSalva.id));
                      setModoFormVenda('visualizar');
                    }
                    setSnackbar({
                      open: true,
                      message:
                        vendaSalva?.status === 'FINALIZADA'
                          ? `Venda #${vendaSalva.id} finalizada com sucesso!`
                          : `Venda #${vendaSalva?.id || ''} registrada com sucesso!`,
                      severity: SeveridadeAlertaEnum.SUCCESS,
                    });
                  },
                }}
              />
            </Box>
          </Render>
        </Box>
      </Paper>

      <NotificacaoSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      />
    </Box>
  );
};

export default AtendimentoRapidoPage;
