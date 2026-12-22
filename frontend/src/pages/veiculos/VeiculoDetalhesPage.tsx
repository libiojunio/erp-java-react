import React, { useState, useEffect, useMemo } from 'react';
import { Box, Paper, Tabs, Tab } from '@mui/material';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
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
import { CardClientesVinculados } from './CardClientesVinculados';
import { FormDadosVeiculo } from './FormDadosVeiculo';
import { TabVendasVeiculo } from './TabVendasVeiculo';
import { useSnackbar } from '../../hooks/useSnackbar';
import { VeiculoForm, ClienteVinculadoVeiculo } from '../../types/veiculo';
import { SituacaoEnum } from '../../enums/SituacaoEnum';
import { TipoPlacaEnum } from '../../enums/TipoPlacaEnum';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { useAuth } from '../../context/AuthContext';
import { obterMensagemErroApi, clonarObjeto } from '../../utils/formatadores';
import { identificarTipoPlaca, mascaraPlaca, placaValida } from '../../utils/mascaras';

const formVazio: VeiculoForm = {
  placa: '',
  placaAnterior: '',
  tipo: '',
  marcaId: '',
  modeloId: '',
  anoFabricacao: '',
  corId: '',
  clientes: [],
};

export interface VeiculoDetalhesEmbutidoProps {
  modo: 'novo' | 'visualizar' | 'editar';
  veiculoId?: number | null;
  placaInicial?: string;
  clientesIniciais?: ClienteVinculadoVeiculo[];
  onAlterarModo?: (modo: 'visualizar' | 'editar') => void;
  onSalvo?: (veiculo: any) => void;
  onCancelarNovo?: () => void;
}

export interface VeiculoDetalhesPageProps {
  embutido?: VeiculoDetalhesEmbutidoProps;
}

export const VeiculoDetalhesPage: React.FC<VeiculoDetalhesPageProps> = ({ embutido }) => {
  const { id: routeId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { temPermissao } = useAuth();
  const { snackbar, mostrarSnackbar, fecharSnackbar } = useSnackbar();

  const ehEmbutido = Boolean(embutido);
  const podeEscrever = temPermissao(
    ehEmbutido ? PermissaoEnum.ATENDIMENTO_RAPIDO_ESCRITA : PermissaoEnum.VEICULOS_ESCRITA,
  );
  const id = ehEmbutido ? (embutido?.veiculoId ? String(embutido.veiculoId) : undefined) : routeId;
  const isNovo = ehEmbutido ? embutido?.modo === 'novo' : location.pathname.includes('/veiculos/novo');
  const isEdicao = ehEmbutido ? embutido?.modo === 'editar' : location.pathname.includes('/veiculos/editar/');
  const isVisualizacao = !isNovo && !isEdicao;

  const [abaAtiva, setAbaAtiva] = useState(0);
  const [totalVendas, setTotalVendas] = useState<number | null>(null);
  const [situacaoVeiculo, setSituacaoVeiculo] = useState<string>(SituacaoEnum.ATIVO);
  const [formData, setFormData] = useState<VeiculoForm>(formVazio);
  const [initialFormData, setInitialFormData] = useState<VeiculoForm | null>(null);
  const [nomeMarcaInicial, setNomeMarcaInicial] = useState<string | undefined>(undefined);
  const [nomeModeloInicial, setNomeModeloInicial] = useState<string | undefined>(undefined);
  const [nomeCorInicial, setNomeCorInicial] = useState<string | undefined>(undefined);
  const [formErro, setFormErro] = useState<string | null>(null);
  const [confirmInativarOpen, setConfirmInativarOpen] = useState(false);

  const { data: veiculoCarregado, isLoading: carregandoQuery, error: erroQuery } = useQuery({
    queryKey: ['veiculo', id],
    queryFn: async () => {
      if (!id || isNovo) {
        return null;
      }
      const res = await api.get(`/veiculos/${id}`);
      return res.data?.dados;
    },
    enabled: !isNovo && Boolean(id),
  });

  useEffect(() => {
    if (isNovo) {
      setAbaAtiva(0);
      setTotalVendas(null);
      const placaInicialLimpa = ehEmbutido ? mascaraPlaca(embutido?.placaInicial || '') : '';
      const tipoDetectado =
        placaInicialLimpa.length === 7 ? identificarTipoPlaca(placaInicialLimpa) || '' : '';
      const clientesPre =
        ehEmbutido && embutido?.clientesIniciais ? clonarObjeto(embutido.clientesIniciais) : [];

      setFormData({
        ...clonarObjeto(formVazio),
        placa: placaInicialLimpa,
        tipo: tipoDetectado,
        clientes: clientesPre,
      });
      setInitialFormData(null);
      setNomeMarcaInicial(undefined);
      setNomeModeloInicial(undefined);
      setNomeCorInicial(undefined);
      setSituacaoVeiculo(SituacaoEnum.ATIVO);
      return;
    }

    if (veiculoCarregado) {
      const carregado: VeiculoForm = {
        placa: veiculoCarregado.placa || '',
        placaAnterior: veiculoCarregado.placaAnterior || '',
        tipo: veiculoCarregado.tipo || '',
        marcaId: veiculoCarregado.marcaId ? String(veiculoCarregado.marcaId) : '',
        modeloId: veiculoCarregado.modeloId ? String(veiculoCarregado.modeloId) : '',
        anoFabricacao: veiculoCarregado.anoFabricacao ? String(veiculoCarregado.anoFabricacao) : '',
        corId: veiculoCarregado.corId ? String(veiculoCarregado.corId) : '',
        versao: veiculoCarregado.versao,
        clientes: veiculoCarregado.clientes || [],
      };
      setFormData(carregado);
      setInitialFormData(clonarObjeto(carregado));
      setNomeMarcaInicial(veiculoCarregado.marcaNome);
      setNomeModeloInicial(veiculoCarregado.modeloNome);
      setNomeCorInicial(veiculoCarregado.corNome);
      setSituacaoVeiculo(veiculoCarregado.situacao || SituacaoEnum.ATIVO);
      setTotalVendas(
        typeof veiculoCarregado.totalVendas === 'number' ? veiculoCarregado.totalVendas : null,
      );
    }
  }, [isNovo, veiculoCarregado, ehEmbutido, embutido?.placaInicial, embutido?.clientesIniciais]);

  const isModified = useMemo(() => {
    if (!initialFormData) {
      return false;
    }
    return JSON.stringify(formData) !== JSON.stringify(initialFormData);
  }, [formData, initialFormData]);

  const placaInformadaInvalida = useMemo(() => {
    const limpa = mascaraPlaca(formData.placa);
    return Boolean(limpa && formData.tipo && limpa.length === 7 && identificarTipoPlaca(limpa) !== formData.tipo);
  }, [formData.placa, formData.tipo]);

  const placaAnteriorInvalida = useMemo(() => {
    const limpa = mascaraPlaca(formData.placaAnterior);
    return Boolean(limpa && limpa.length === 7 && !placaValida(limpa));
  }, [formData.placaAnterior]);

  const formularioValido = useMemo(() => {
    if (!formData.tipo || !placaValida(formData.placa)) {
      return false;
    }
    if (identificarTipoPlaca(formData.placa) !== formData.tipo) {
      return false;
    }
    const antLimpa = mascaraPlaca(formData.placaAnterior);
    if (antLimpa && (antLimpa.length !== 7 || !placaValida(antLimpa))) {
      return false;
    }
    return formData.clientes.length > 0;
  }, [formData]);

  const handleTipoChange = (novoTipo: string) => {
    setFormData((prev) => {
      if (!novoTipo) {
        return { ...prev, tipo: '', placa: '', placaAnterior: '' };
      }
      let proximaPlacaAnterior = prev.placaAnterior;
      if (
        isEdicao &&
        initialFormData?.tipo === TipoPlacaEnum.ANTIGO &&
        novoTipo === TipoPlacaEnum.MERCOSUL &&
        !proximaPlacaAnterior
      ) {
        proximaPlacaAnterior = initialFormData.placa;
      }
      return { ...prev, tipo: novoTipo, placaAnterior: proximaPlacaAnterior };
    });
  };

  const handlePlacaChange = (novoValor: string) => {
    const placaLimpa = mascaraPlaca(novoValor);
    setFormData((prev) => {
      let proximaPlacaAnterior = prev.placaAnterior;
      if (
        isEdicao &&
        initialFormData?.tipo === TipoPlacaEnum.ANTIGO &&
        prev.tipo === TipoPlacaEnum.MERCOSUL &&
        placaLimpa !== initialFormData.placa &&
        !proximaPlacaAnterior
      ) {
        proximaPlacaAnterior = initialFormData.placa;
      }
      return { ...prev, placa: placaLimpa, placaAnterior: proximaPlacaAnterior };
    });
  };

  const salvarMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        placa: mascaraPlaca(formData.placa),
        placaAnterior: mascaraPlaca(formData.placaAnterior) || null,
        tipo: formData.tipo,
        marcaId: formData.marcaId ? Number(formData.marcaId) : null,
        modeloId: formData.modeloId ? Number(formData.modeloId) : null,
        anoFabricacao: formData.anoFabricacao ? Number(formData.anoFabricacao) : null,
        corId: formData.corId ? Number(formData.corId) : null,
        versao: formData.versao,
        clienteIds: formData.clientes.map((c) => c.id),
      };

      if (!isNovo && id) {
        const res = await api.put(`/veiculos/${id}`, payload);
        return res.data;
      }
      const res = await api.post('/veiculos', payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['veiculos'] });
      queryClient.invalidateQueries({ queryKey: ['/veiculos'] });
      const veiculoSalvoId = data.dados?.id || id;
      mostrarSnackbar(data.mensagem || (isNovo ? 'Veículo cadastrado com sucesso!' : 'Veículo atualizado com sucesso!'));

      if (ehEmbutido) {
        embutido?.onSalvo?.(data.dados);
        return;
      }
      navigate(`/veiculos/visualizar/${veiculoSalvoId}`, { replace: true });
    },
    onError: (err: any) => {
      setFormErro(obterMensagemErroApi(err, 'Erro ao salvar o veículo. Verifique os dados informados.'));
    },
  });

  const situacaoMutation = useMutation({
    mutationFn: async ({ novoStatus }: { novoStatus: string }) => {
      const res = await api.patch(`/veiculos/${id}/situacao`, { situacao: novoStatus });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['veiculos'] });
      queryClient.invalidateQueries({ queryKey: ['/veiculos'] });
      setConfirmInativarOpen(false);
      setSituacaoVeiculo((prev) => (prev === SituacaoEnum.ATIVO ? SituacaoEnum.INATIVO : SituacaoEnum.ATIVO));
      mostrarSnackbar(data.mensagem || 'Situação do veículo alterada com sucesso!');
    },
    onError: (err: any) => {
      mostrarSnackbar(obterMensagemErroApi(err, 'Erro ao alterar situação do veículo.'), SeveridadeAlertaEnum.ERROR);
    },
  });

  useEffect(() => {
    if (erroQuery) {
      setFormErro(obterMensagemErroApi(erroQuery, 'Erro ao carregar os dados do veículo.'));
    }
  }, [erroQuery]);

  if (carregandoQuery) {
    return <CarregandoCentralizado />;
  }

  let tituloPagina = 'Novo Cadastro de Veículo';
  let subtituloPagina = 'Preencha os dados do veículo e vincule um ou mais clientes';
  if (isVisualizacao) {
    tituloPagina = `Visualizando: ${formData.placa || `Veículo #${id}`}`;
    subtituloPagina = 'Ficha cadastral completa do veículo';
  } else if (isEdicao) {
    tituloPagina = `Alterando: ${formData.placa || `Veículo #${id}`}`;
    subtituloPagina = 'Atualização dos dados do veículo e vínculos de clientes';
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
      navigate(`/veiculos/visualizar/${id}`, { replace: true });
      return;
    }
    if (ehEmbutido) {
      embutido?.onCancelarNovo?.();
      return;
    }
    navigate('/veiculos');
  };

  const botoesAcao = (
    <BotoesFormularioDetalhes
      podeEscrever={podeEscrever}
      isVisualizacao={isVisualizacao}
      isEdicao={isEdicao}
      isNovo={isNovo}
      situacao={situacaoVeiculo}
      textoInativar="Inativar veículo"
      textoReativar="Reativar veículo"
      textoSalvar="Salvar Veículo"
      corBotaoInativar="error"
      salvando={salvarMutation.isPending}
      desabilitarSalvar={desabilitarSalvar}
      onAbrirDialogoSituacao={() => setConfirmInativarOpen(true)}
      toIrParaEdicao={ehEmbutido ? undefined : `/veiculos/editar/${id}`}
      onIrParaEdicao={() => {
        if (ehEmbutido) {
          embutido?.onAlterarModo?.('editar');
          return;
        }
        navigate(`/veiculos/editar/${id}`, { replace: true });
      }}
      onCancelar={handleCancelar}
      onSalvar={() => salvarMutation.mutate()}
    />
  );

  return (
    <Box>
      <Render podeExibir={!ehEmbutido}>
        <DetalhesHeader
          titulo={tituloPagina}
          subtitulo={subtituloPagina}
          situacao={situacaoVeiculo}
          exibirSituacao={!isNovo}
          corInativo="error"
          voltarPara="/veiculos"
          onVoltar={() => navigate(-1)}
          acoes={abaAtiva === 0 ? botoesAcao : undefined}
        />
      </Render>

      <Render podeExibir={ehEmbutido}>
        <CabecalhoEmbutido
          titulo={tituloPagina}
          situacao={situacaoVeiculo}
          exibirSituacao={!isNovo}
          acoes={abaAtiva === 0 ? botoesAcao : undefined}
        />
      </Render>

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
            <Tab icon={<DirectionsCarIcon />} iconPosition="start" label="Dados do Veículo" />
            <Tab
              icon={<ReceiptLongIcon />}
              iconPosition="start"
              label={!isNovo && totalVendas !== null ? `Vendas Realizadas (${totalVendas})` : 'Vendas Realizadas'}
              disabled={isNovo || isEdicao}
            />
          </Tabs>
        </Box>

        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          <Render podeExibir={formErro}>
            <Box sx={{ mb: 2 }}>
              <Alerta severity={SeveridadeAlertaEnum.ERROR} onClose={() => setFormErro(null)}>
                {formErro}
              </Alerta>
            </Box>
          </Render>

          <Render podeExibir={abaAtiva === 0}>
            <Box>
              <FormDadosVeiculo
                formData={formData}
                isVisualizacao={isVisualizacao}
                salvando={salvarMutation.isPending}
                placaInformadaInvalida={placaInformadaInvalida}
                placaAnteriorInvalida={placaAnteriorInvalida}
                nomeMarcaInicial={nomeMarcaInicial}
                nomeModeloInicial={nomeModeloInicial}
                nomeCorInicial={nomeCorInicial}
                onTipoChange={handleTipoChange}
                onPlacaChange={handlePlacaChange}
                onChange={setFormData}
              />

              <CardClientesVinculados
                visualizando={isVisualizacao}
                obrigatorio
                clientes={formData.clientes}
                disabled={salvarMutation.isPending}
                onAdicionarCliente={(cliente) => {
                  setFormData((prev) =>
                    prev.clientes.some((c) => c.id === cliente.id)
                      ? prev
                      : { ...prev, clientes: [...prev.clientes, cliente] },
                  );
                }}
                onRemoverCliente={(clienteId) => {
                  setFormData((prev) => ({
                    ...prev,
                    clientes: prev.clientes.filter((c) => c.id !== clienteId),
                  }));
                }}
              />
            </Box>
          </Render>

          <Render podeExibir={abaAtiva === 1 && !isNovo && Boolean(id)}>
            <TabVendasVeiculo
              veiculoId={id!}
              placa={formData.placa}
              onTotalChange={setTotalVendas}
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
        entidade="Veículo"
        artigo="o"
        nomeRegistro={formData.placa}
        situacaoAtual={situacaoVeiculo}
        carregando={situacaoMutation.isPending}
        descricaoExtraInativar=" Todos os registros e vínculos serão preservados no banco de dados."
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

export default VeiculoDetalhesPage;
