import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Card,
  CardHeader,
  CardContent,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { Alerta } from '../components/common/Alerta';
import { Render } from '../components/common/Render';
import { DialogoConfirmacao } from '../components/common/DialogoConfirmacao';
import { NotificacaoSnackbar } from '../components/common/NotificacaoSnackbar';
import { BotoesFormularioDetalhes } from '../components/common/BotoesFormularioDetalhes';
import { DetalhesHeader } from '../components/layout/DetalhesHeader';
import {
  CampoTexto,
  CampoSelect,
  CampoMarcaModelo,
  CampoAno,
  CampoCor,
  CardClientesVinculados,
} from '../components/form';
import {
  VeiculoForm,
  VeiculoDadosIniciais,
  ClienteVinculadoVeiculo,
} from '../types/veiculo';
import { SituacaoEnum } from '../enums/SituacaoEnum';
import { TipoPlacaEnum } from '../enums/TipoPlacaEnum';
import { SeveridadeAlertaEnum } from '../enums/SeveridadeAlertaEnum';
import { obterMensagemErroApi, clonarObjeto } from '../utils/formatadores';
import {
  LIMITES_CAMPOS,
  identificarTipoPlaca,
  mascaraPlaca,
  placaValida,
} from '../utils/mascaras';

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

export const VeiculoDetalhesPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const isNovo = location.pathname.includes('/veiculos/novo');
  const isEdicao = location.pathname.includes('/veiculos/editar/');
  const isVisualizacao = !isNovo && !isEdicao;

  const [carregando, setCarregando] = useState(false);
  const [situacaoVeiculo, setSituacaoVeiculo] = useState<string>(SituacaoEnum.ATIVO);
  const [formData, setFormData] = useState<VeiculoForm>(formVazio);
  const [initialFormData, setInitialFormData] = useState<VeiculoForm | null>(null);
  const [nomeMarcaInicial, setNomeMarcaInicial] = useState<string | undefined>(undefined);
  const [nomeModeloInicial, setNomeModeloInicial] = useState<string | undefined>(undefined);
  const [nomeCorInicial, setNomeCorInicial] = useState<string | undefined>(undefined);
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

  const { data: dadosIniciais } = useQuery<VeiculoDadosIniciais>({
    queryKey: ['veiculos-dados-iniciais'],
    queryFn: async () => {
      const res = await api.get('/veiculos/dadosIniciais');
      return res.data?.dados;
    },
  });

  const {
    data: veiculoCarregado,
    isLoading: carregandoQuery,
  } = useQuery({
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
      setFormData(clonarObjeto(formVazio));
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
    }
  }, [isNovo, veiculoCarregado]);

  useEffect(() => {
    setCarregando(carregandoQuery);
  }, [carregandoQuery]);

  const isModified = useMemo(() => {
    if (!initialFormData) {
      return false;
    }
    return JSON.stringify(formData) !== JSON.stringify(initialFormData);
  }, [formData, initialFormData]);

  const placaInformadaInvalida = useMemo(() => {
    const limpa = mascaraPlaca(formData.placa);
    if (!limpa || !formData.tipo) {
      return false;
    }
    if (limpa.length === 7) {
      return identificarTipoPlaca(limpa) !== formData.tipo;
    }
    return false;
  }, [formData.placa, formData.tipo]);

  const placaAnteriorInvalida = useMemo(() => {
    const limpa = mascaraPlaca(formData.placaAnterior);
    if (!limpa) {
      return false;
    }
    if (limpa.length === 7) {
      return !placaValida(limpa);
    }
    return false;
  }, [formData.placaAnterior]);

  const formularioValido = useMemo(() => {
    if (!formData.tipo || !placaValida(formData.placa)) {
      return false;
    }
    if (identificarTipoPlaca(formData.placa) !== formData.tipo) {
      return false;
    }
    const antLimpa = mascaraPlaca(formData.placaAnterior);
    if (antLimpa) {
      if (antLimpa.length !== 7 || !placaValida(antLimpa)) {
        return false;
      }
    }
    if (formData.clientes.length === 0) {
      return false;
    }
    return true;
  }, [formData]);

  const handleTipoChange = (novoTipo: string) => {
    setFormData((prev) => {
      if (!novoTipo) {
        return {
          ...prev,
          tipo: '',
          placa: '',
          placaAnterior: '',
        };
      }

      let proximaPlacaAnterior = prev.placaAnterior;
      if (
        isEdicao &&
        initialFormData &&
        initialFormData.tipo === TipoPlacaEnum.ANTIGO &&
        novoTipo === TipoPlacaEnum.MERCOSUL &&
        !proximaPlacaAnterior
      ) {
        proximaPlacaAnterior = initialFormData.placa;
      }

      return {
        ...prev,
        tipo: novoTipo,
        placaAnterior: proximaPlacaAnterior,
      };
    });
  };

  const handlePlacaChange = (novoValor: string) => {
    const placaLimpa = mascaraPlaca(novoValor);

    setFormData((prev) => {
      let proximaPlacaAnterior = prev.placaAnterior;
      if (
        isEdicao &&
        initialFormData &&
        initialFormData.tipo === TipoPlacaEnum.ANTIGO &&
        prev.tipo === TipoPlacaEnum.MERCOSUL &&
        placaLimpa !== initialFormData.placa &&
        !proximaPlacaAnterior
      ) {
        proximaPlacaAnterior = initialFormData.placa;
      }

      return {
        ...prev,
        placa: placaLimpa,
        placaAnterior: proximaPlacaAnterior,
      };
    });
  };

  const handleAdicionarCliente = (cliente: ClienteVinculadoVeiculo) => {
    setFormData((prev) => {
      if (prev.clientes.some((c) => c.id === cliente.id)) {
        return prev;
      }
      return {
        ...prev,
        clientes: [...prev.clientes, cliente],
      };
    });
  };

  const handleRemoverCliente = (clienteId: number) => {
    setFormData((prev) => ({
      ...prev,
      clientes: prev.clientes.filter((c) => c.id !== clienteId),
    }));
  };

  const salvarMutation = useMutation({
    mutationFn: async () => {
      let marcaId: number | null = null;
      if (formData.marcaId) {
        marcaId = Number(formData.marcaId);
      }

      let modeloId: number | null = null;
      if (formData.modeloId) {
        modeloId = Number(formData.modeloId);
      }

      let anoFabricacao: number | null = null;
      if (formData.anoFabricacao) {
        anoFabricacao = Number(formData.anoFabricacao);
      }

      let corId: number | null = null;
      if (formData.corId) {
        corId = Number(formData.corId);
      }

      const payload = {
        placa: mascaraPlaca(formData.placa),
        placaAnterior: mascaraPlaca(formData.placaAnterior) || null,
        tipo: formData.tipo,
        marcaId,
        modeloId,
        anoFabricacao,
        corId,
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

      let mensagemPadrao = 'Veículo atualizado com sucesso!';
      if (isNovo) {
        mensagemPadrao = 'Veículo cadastrado com sucesso!';
      }

      setSnackbar({
        open: true,
        message: data.mensagem || mensagemPadrao,
        severity: SeveridadeAlertaEnum.SUCCESS,
      });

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

      let novoStatus = SituacaoEnum.ATIVO;
      if (situacaoVeiculo === SituacaoEnum.ATIVO) {
        novoStatus = SituacaoEnum.INATIVO;
      }
      setSituacaoVeiculo(novoStatus);

      setSnackbar({
        open: true,
        message: data.mensagem || 'Situação do veículo alterada com sucesso!',
        severity: SeveridadeAlertaEnum.SUCCESS,
      });
    },
    onError: (err: any) => {
      setSnackbar({
        open: true,
        message: obterMensagemErroApi(err, 'Erro ao alterar situação do veículo.'),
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

  let tituloPagina = 'Novo Cadastro de Veículo';
  let subtituloPagina = 'Preencha os dados do veículo e vincule um ou mais clientes';
  if (isVisualizacao) {
    tituloPagina = `Visualizando: ${formData.placa || `Veículo #${id}`}`;
    subtituloPagina = 'Ficha cadastral completa do veículo';
  } else if (isEdicao) {
    tituloPagina = `Alterando: ${formData.placa || `Veículo #${id}`}`;
    subtituloPagina = 'Atualização dos dados do veículo e vínculos de clientes';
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
      navigate(`/veiculos/visualizar/${id}`, { replace: true });
      return;
    }
    navigate('/veiculos');
  };

  let helperPlaca = 'Selecione o tipo da placa para digitar';
  if (formData.tipo === TipoPlacaEnum.ANTIGO) {
    helperPlaca = 'Padrão antigo: 7 caracteres (ex: ABC1234)';
  } else if (formData.tipo === TipoPlacaEnum.MERCOSUL) {
    helperPlaca = 'Padrão Mercosul: 7 caracteres (ex: ABC1D23)';
  }
  if (placaInformadaInvalida) {
    helperPlaca = `Placa inválida para o tipo ${formData.tipo}.`;
  }

  let helperPlacaAnterior: string | undefined = 'Selecione o tipo da placa para digitar';
  if (formData.tipo) {
    helperPlacaAnterior = 'Histórico na conversão Antigo → Mercosul';
  }
  if (placaAnteriorInvalida) {
    helperPlacaAnterior = 'Deve seguir o padrão ABC1234 ou ABC1D23.';
  }

  let tituloDialogoSituacao = 'Reativar Veículo';
  let textoConfirmarDialogo = 'Confirmar Reativação';
  let corConfirmarDialogo: 'error' | 'success' = 'success';
  let conteudoDialogoSituacao: React.ReactNode = (
    <Typography variant="body1">
      Deseja reativar o veículo <strong>{formData.placa}</strong>?
    </Typography>
  );

  if (situacaoVeiculo === SituacaoEnum.ATIVO) {
    tituloDialogoSituacao = 'Inativar Veículo';
    textoConfirmarDialogo = 'Confirmar Inativação';
    corConfirmarDialogo = 'error';
    conteudoDialogoSituacao = (
      <Typography variant="body1">
        Deseja inativar o veículo <strong>{formData.placa}</strong>? Todos os registros e vínculos serão preservados no banco de dados.
      </Typography>
    );
  }

  const handleConfirmarAlteracaoSituacao = () => {
    let novoStatus = SituacaoEnum.ATIVO;
    if (situacaoVeiculo === SituacaoEnum.ATIVO) {
      novoStatus = SituacaoEnum.INATIVO;
    }
    situacaoMutation.mutate({ novoStatus });
  };

  const botoesAcao = (
    <BotoesFormularioDetalhes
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
      toIrParaEdicao={`/veiculos/editar/${id}`}
      onIrParaEdicao={() => navigate(`/veiculos/editar/${id}`, { replace: true })}
      onCancelar={handleCancelar}
      onSalvar={() => salvarMutation.mutate()}
    />
  );

  return (
    <Box>
      <DetalhesHeader
        titulo={tituloPagina}
        subtitulo={subtituloPagina}
        situacao={situacaoVeiculo}
        exibirSituacao={!isNovo}
        corInativo="error"
        voltarPara="/veiculos"
        onVoltar={() => navigate(-1)}
        acoes={botoesAcao}
      />

      <Render podeExibir={formErro}>
        <Box sx={{ mb: 2 }}>
          <Alerta severity={SeveridadeAlertaEnum.ERROR} onClose={() => setFormErro(null)}>
            {formErro}
          </Alerta>
        </Box>
      </Render>

      <Card elevation={1} sx={{ mb: 3 }}>
        <CardHeader
          avatar={<DirectionsCarIcon color="primary" />}
          title="Dados do Veículo"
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
            <Grid size={{ xs: 12, sm: 4 }}>
              <CampoSelect
                visualizando={isVisualizacao}
                required
                label="Tipo da Placa"
                valor={formData.tipo}
                opcoes={dadosIniciais?.tiposPlaca || []}
                disabled={salvarMutation.isPending}
                exibirDescricaoNaVisualizacao
                onChange={handleTipoChange}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <CampoTexto
                visualizando={isVisualizacao}
                required
                label="Placa"
                placeholder="ABC1D23"
                valor={formData.placa}
                formatador={mascaraPlaca}
                maxLength={LIMITES_CAMPOS.PLACA}
                error={placaInformadaInvalida}
                helperText={helperPlaca}
                helperTextErro={!formData.tipo}
                disabled={salvarMutation.isPending || !formData.tipo}
                onChange={handlePlacaChange}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <CampoTexto
                visualizando={isVisualizacao}
                label="Placa Anterior"
                placeholder="ABC1234"
                valor={formData.placaAnterior}
                formatador={mascaraPlaca}
                maxLength={LIMITES_CAMPOS.PLACA}
                error={placaAnteriorInvalida}
                helperText={helperPlacaAnterior}
                helperTextErro={!formData.tipo}
                disabled={salvarMutation.isPending || !formData.tipo}
                onChange={(val) => setFormData((prev) => ({ ...prev, placaAnterior: mascaraPlaca(val) }))}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <CampoMarcaModelo
                visualizando={isVisualizacao}
                labelMarca="Marca"
                labelModelo="Modelo"
                nomeMarcaInicial={nomeMarcaInicial}
                nomeModeloInicial={nomeModeloInicial}
                marcaId={formData.marcaId}
                modeloId={formData.modeloId}
                disabled={salvarMutation.isPending}
                onChange={({ marcaId, modeloId }) => {
                  setFormData((prev) => ({ ...prev, marcaId, modeloId }));
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <CampoAno
                visualizando={isVisualizacao}
                label="Ano de Fabricação"
                anoInicio={1990}
                anoFim={2026}
                valor={formData.anoFabricacao}
                disabled={salvarMutation.isPending}
                onChange={(val) => setFormData((prev) => ({ ...prev, anoFabricacao: val }))}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <CampoCor
                visualizando={isVisualizacao}
                nomeInicial={nomeCorInicial}
                valor={formData.corId}
                disabled={salvarMutation.isPending}
                onChange={(val) => setFormData((prev) => ({ ...prev, corId: val }))}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <CardClientesVinculados
        visualizando={isVisualizacao}
        obrigatorio
        clientes={formData.clientes}
        disabled={salvarMutation.isPending}
        onAdicionarCliente={handleAdicionarCliente}
        onRemoverCliente={handleRemoverCliente}
      />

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

export default VeiculoDetalhesPage;
