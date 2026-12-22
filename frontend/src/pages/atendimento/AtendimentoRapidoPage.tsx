import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Paper,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import BoltIcon from '@mui/icons-material/Bolt';
import PersonIcon from '@mui/icons-material/Person';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { buscarVeiculosPorPlaca } from '../../services/veiculoService';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { NotificacaoSnackbar } from '../../components/common/NotificacaoSnackbar';
import {
  CardConsultaPlaca,
  AvisoConsultaPlaca,
} from './CardConsultaPlaca';
import { AbaClienteAtendimento } from './AbaClienteAtendimento';
import { AbaVeiculoAtendimento } from './AbaVeiculoAtendimento';
import { VendaDetalhesPage } from '../vendas/VendaDetalhesPage';
import { useSnackbar } from '../../hooks/useSnackbar';
import { usePermissao } from '../../hooks/usePermissao';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { ClienteVinculadoVeiculo, VeiculoItem } from '../../types/veiculo';
import { VeiculoBuscaItem } from '../../types/venda';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { SituacaoEnum } from '../../enums/SituacaoEnum';
import { obterMensagemErroApi } from '../../utils/formatadores';
import { mascaraPlaca } from '../../utils/mascaras';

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
  const { snackbar, mostrarSnackbar, fecharSnackbar } = useSnackbar();
  const { podeEscrever } = usePermissao(
    PermissaoEnum.ATENDIMENTO_RAPIDO_LEITURA,
    PermissaoEnum.ATENDIMENTO_RAPIDO_ESCRITA,
  );

  const [atendimentoChave, setAtendimentoChave] = useState<number>(1);
  const [abaAtiva, setAbaAtiva] = useState<number>(0);

  const [placaBusca, setPlacaBusca] = useState<string>('');
  const [placaPendenteCadastro, setPlacaPendenteCadastro] = useState<string>('');
  const [consultandoPlaca, setConsultandoPlaca] = useState<boolean>(false);
  const [avisoConsulta, setAvisoConsulta] = useState<AvisoConsultaPlaca | null>(null);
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
          // Mantém estado atual em fallback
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
      const exato = encontrados.find((v) => mascaraPlaca(v.placa) === limpa);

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
      setPlacaPendenteCadastro(podeEscrever ? limpa : '');
      setModoClienteTab('selecionar');
      setModoVeiculoTab('selecionar');
      setAbaAtiva(0);
      setAvisoConsulta({
        severidade: SeveridadeAlertaEnum.WARNING,
        texto: podeEscrever
          ? `Nenhum veículo encontrado com a placa ${limpa}. Identifique ou cadastre o cliente na Aba 1 e em seguida finalize o veículo na Aba 2 (a placa já será pré-preenchida).`
          : `Nenhum veículo encontrado com a placa ${limpa}.`,
      });
      if (podeEscrever) {
        setModoVeiculoTab('novo');
      }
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
        setVeiculoSelecionado(paraVeiculoBusca(dados));
        setModoVeiculoTab('selecionar');
        setModoFormVeiculo('visualizar');
      }
    } catch (err: any) {
      mostrarSnackbar(
        obterMensagemErroApi(err, 'Erro ao carregar dados do veículo selecionado.'),
        SeveridadeAlertaEnum.ERROR,
      );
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
      mostrarSnackbar(
        `Cliente "${clienteSelecionado.nomeRazaoSocial}" vinculado ao veículo ${detalhes.placa} com sucesso!`,
      );
    } catch (err: any) {
      mostrarSnackbar(
        obterMensagemErroApi(err, 'Erro ao vincular o cliente ao veículo.'),
        SeveridadeAlertaEnum.ERROR,
      );
    } finally {
      setVinculandoCliente(false);
    }
  };

  const renderLabelTab = (titulo: string, concluido: boolean) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
      <span>{titulo}</span>
      <Render podeExibir={concluido}>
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

      <CardConsultaPlaca
        placaBusca={placaBusca}
        consultandoPlaca={consultandoPlaca}
        avisoConsulta={avisoConsulta}
        sugestoesParciais={sugestoesParciais}
        clienteSelecionado={clienteSelecionado}
        veiculoSelecionado={veiculoSelecionado}
        descricaoVeiculoResumo={descricaoVeiculoResumo}
        abaAtiva={abaAtiva}
        onChangePlaca={setPlacaBusca}
        onVerificarPlaca={handleVerificarPlaca}
        onLimparAtendimento={limparAtendimento}
        onFecharAviso={() => setAvisoConsulta(null)}
        onSelecionarSugestao={aplicarVeiculoEncontrado}
        onIrParaAba={setAbaAtiva}
      />

      <Paper elevation={1} sx={{ mb: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: { xs: 1, sm: 3 }, pt: 1 }}>
          <Tabs
            value={abaAtiva}
            onChange={(_, val) => setAbaAtiva(val)}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
          >
            <Tab icon={<PersonIcon />} iconPosition="start" label={renderLabelTab('1. Cliente', Boolean(clienteSelecionado))} />
            <Tab icon={<DirectionsCarIcon />} iconPosition="start" label={renderLabelTab('2. Veículo', Boolean(veiculoSelecionado))} />
            <Tab icon={<ReceiptLongIcon />} iconPosition="start" label={renderLabelTab('3. Venda', Boolean(vendaSalvaId))} />
          </Tabs>
        </Box>

        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          <Render podeExibir={abaAtiva === 0}>
            <AbaClienteAtendimento
              atendimentoChave={atendimentoChave}
              podeEscrever={podeEscrever}
              placaVeiculo={veiculoSelecionado?.placa}
              clientesDaPlaca={clientesDaPlaca}
              clienteSelecionado={clienteSelecionado}
              modoTab={modoClienteTab}
              modoForm={modoFormCliente}
              onChangeModoTab={setModoClienteTab}
              onChangeModoForm={setModoFormCliente}
              onSelecionarCliente={setClienteSelecionado}
              onClienteCadastrado={(cliSalvo) => {
                const vinculado = paraClienteVinculado(cliSalvo);
                setClienteSelecionado(vinculado);
                setModoClienteTab('selecionar');
                setModoFormCliente('visualizar');
                mostrarSnackbar(`Cliente "${vinculado.nomeRazaoSocial}" cadastrado!`);
                if (!veiculoSelecionado) {
                  setModoVeiculoTab('novo');
                }
                setAbaAtiva(1);
              }}
              onClienteAtualizado={(cliSalvo) => {
                if (cliSalvo?.id) {
                  setClienteSelecionado(paraClienteVinculado(cliSalvo));
                }
                setModoFormCliente('visualizar');
                mostrarSnackbar('Dados do cliente atualizados com sucesso!');
              }}
              onAvancarParaVeiculo={() => {
                if (!veiculoSelecionado && placaPendenteCadastro) {
                  setModoVeiculoTab('novo');
                }
                setAbaAtiva(1);
              }}
            />
          </Render>

          <Render podeExibir={abaAtiva === 1}>
            <AbaVeiculoAtendimento
              atendimentoChave={atendimentoChave}
              podeEscrever={podeEscrever}
              placaPendenteCadastro={placaPendenteCadastro}
              clienteSelecionado={clienteSelecionado}
              veiculosDoCliente={veiculosDoCliente}
              veiculoSelecionado={veiculoSelecionado}
              clienteEstaVinculadoAoVeiculo={clienteEstaVinculadoAoVeiculo}
              vinculandoCliente={vinculandoCliente}
              modoTab={modoVeiculoTab}
              modoForm={modoFormVeiculo}
              onChangeModoTab={setModoVeiculoTab}
              onChangeModoForm={setModoFormVeiculo}
              onSelecionarVeiculoPorId={handleSelecionarVeiculoPorId}
              onSelecionarVeiculoBusca={(veic) => {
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
              onVincularClienteAoVeiculo={handleVincularClienteAoVeiculoAtual}
              onVeiculoCadastrado={(veicSalvo) => {
                const veic = paraVeiculoBusca(veicSalvo);
                setVeiculoSelecionado(veic);
                setPlacaPendenteCadastro('');
                setModoVeiculoTab('selecionar');
                setModoFormVeiculo('visualizar');
                mostrarSnackbar(`Veículo ${veic.placa} cadastrado!`);
                setAbaAtiva(2);
              }}
              onVeiculoAtualizado={(veicSalvo) => {
                if (veicSalvo?.id) {
                  setVeiculoSelecionado(paraVeiculoBusca(veicSalvo));
                }
                setModoFormVeiculo('visualizar');
                mostrarSnackbar('Dados do veículo atualizados com sucesso!');
              }}
              onAvancarParaVenda={() => setAbaAtiva(2)}
            />
          </Render>

          <Render podeExibir={abaAtiva === 2}>
            <Box>
              <Render podeExibir={Boolean(!veiculoSelecionado || !clienteSelecionado)}>
                <Box sx={{ mb: 2 }}>
                  <Alerta severity={SeveridadeAlertaEnum.INFO}>
                    Selecione ou cadastre o cliente e o veículo nas abas anteriores (ou busque diretamente a placa abaixo).
                  </Alerta>
                </Box>
              </Render>

              {podeEscrever || vendaSalvaId ? (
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
                      mostrarSnackbar(
                        vendaSalva?.status === 'FINALIZADA'
                          ? `Venda #${vendaSalva.id} finalizada com sucesso!`
                          : `Venda #${vendaSalva?.id || ''} registrada com sucesso!`,
                      );
                    },
                  }}
                />
              ) : (
                <Alerta severity={SeveridadeAlertaEnum.INFO}>
                  Modo somente leitura: você pode consultar clientes e veículos, mas não possui permissão de escrita para registrar novas vendas no atendimento rápido.
                </Alerta>
              )}
            </Box>
          </Render>
        </Box>
      </Paper>

      <NotificacaoSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={fecharSnackbar}
      />
    </Box>
  );
};

export default AtendimentoRapidoPage;
