import React, { useState } from 'react';
import {
  Box,
  Chip,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { GridColDef } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { VeiculoItem, VeiculoDadosIniciais } from '../types';
import { AppDataTable } from '../components/table/AppDataTable';
import { IdChip } from '../components/table/IdChip';
import { PageHeader } from '../components/layout/PageHeader';
import { CardFiltros } from '../components/layout/CardFiltros';
import { Alerta } from '../components/common/Alerta';
import { BotaoTooltip } from '../components/common/BotaoTooltip';
import { BotaoAcao } from '../components/common/BotaoAcao';
import { SituacaoChip } from '../components/common/SituacaoChip';
import {
  CampoTexto,
  CampoNumero,
  CampoSelectMultiplo,
  CampoMarcaModelo,
  CampoAno,
  CampoCor,
  CampoCliente,
} from '../components/form';
import { TipoPlacaEnum } from '../enums/TipoPlacaEnum';
import { SeveridadeAlertaEnum } from '../enums/SeveridadeAlertaEnum';
import {
  LABEL_SITUACAO,
  ROTULO_EMPRESA_ATIVA,
  STORAGE_KEYS,
} from '../constants/textos';
import { formatarEmpresaComCnpj } from '../utils/formatadores';
import { useEstadoPesquisaTela } from '../hooks/useEstadoPesquisaTela';
import { LIMITES_CAMPOS, mascaraPlaca } from '../utils/mascaras';

interface VeiculosPageProps {
  iniciarPesquisando?: boolean;
}

interface VeiculoFiltrosState {
  id: string;
  placa: string;
  placaAnterior: string;
  tipos: string[];
  marcaIds: string[];
  modeloIds: string[];
  anosFabricacao: string[];
  corIds: string[];
  situacoes: string[];
  clienteId: string;
}

const filtrosVazios: VeiculoFiltrosState = {
  id: '',
  placa: '',
  placaAnterior: '',
  tipos: [],
  marcaIds: [],
  modeloIds: [],
  anosFabricacao: [],
  corIds: [],
  situacoes: [],
  clienteId: '',
};

function montarParametrosPesquisa(filtros: VeiculoFiltrosState): Record<string, any> {
  const params: Record<string, any> = {};

  if (filtros.id.trim()) {
    params.id = Number(filtros.id.trim());
  }
  const placaLimpa = mascaraPlaca(filtros.placa);
  if (placaLimpa) {
    params.placa = placaLimpa;
  }
  const placaAntLimpa = mascaraPlaca(filtros.placaAnterior);
  if (placaAntLimpa) {
    params.placaAnterior = placaAntLimpa;
  }
  if (filtros.tipos.length > 0) {
    params.tipos = filtros.tipos;
  }
  if (filtros.marcaIds.length > 0) {
    params.marcaIds = filtros.marcaIds.map((m) => Number(m));
  }
  if (filtros.modeloIds.length > 0) {
    params.modeloIds = filtros.modeloIds.map((m) => Number(m));
  }
  if (filtros.anosFabricacao.length > 0) {
    params.anosFabricacao = filtros.anosFabricacao.map((a) => Number(a));
  }
  if (filtros.corIds.length > 0) {
    params.corIds = filtros.corIds.map((c) => Number(c));
  }
  if (filtros.situacoes.length > 0) {
    params.situacoes = filtros.situacoes;
  }
  if (filtros.clienteId.trim()) {
    params.clienteId = Number(filtros.clienteId.trim());
  }

  return params;
}

export const VeiculosPage: React.FC<VeiculosPageProps> = ({
  iniciarPesquisando = false,
}) => {
  const { empresaAtiva } = useAuth();
  const [recarregarChave, setRecarregarChave] = useState<number>(0);

  const {
    estado,
    setEstado,
    resetTabelaChave,
  } = useEstadoPesquisaTela<VeiculoFiltrosState>({
    storageKey: STORAGE_KEYS.ESTADO_TELA_VEICULOS,
    paginationStorageKey: STORAGE_KEYS.PAGINACAO_VEICULOS,
    filtrosVazios,
  });

  const {
    filtrosForm,
    filtrosAplicados,
    filtroTermoLocal,
    filtrosAbertos,
    pesquisaAtiva,
  } = estado;

  const setFiltrosForm = (novoForm: VeiculoFiltrosState) => {
    setEstado((prev) => ({
      ...prev,
      filtrosForm: novoForm,
    }));
  };

  const setFiltrosAbertos = (aberto: boolean) => {
    setEstado((prev) => ({
      ...prev,
      filtrosAbertos: aberto,
    }));
  };

  const { data: dadosIniciais } = useQuery<VeiculoDadosIniciais>({
    queryKey: ['veiculos-dados-iniciais'],
    queryFn: async () => {
      const res = await api.get('/veiculos/dadosIniciais');
      return res.data?.dados;
    },
  });

  const handleFiltroTermoLocalChange = (valor: string) => {
    setEstado((prev) => ({
      ...prev,
      filtroTermoLocal: valor,
    }));
  };

  const handleAplicarFiltros = () => {
    setEstado((prev) => ({
      ...prev,
      filtrosAplicados: montarParametrosPesquisa(prev.filtrosForm),
      pesquisaAtiva: true,
      filtrosAbertos: false,
    }));
  };

  const handleLimparFiltros = () => {
    setEstado((prev) => ({
      ...prev,
      filtrosForm: filtrosVazios,
      filtrosAplicados: {},
      pesquisaAtiva: false,
    }));
  };

  const columns: GridColDef<VeiculoItem>[] = [
    {
      field: 'id',
      headerName: 'ID',
      width: 80,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => (
        <IdChip
          id={params.value}
          to={`/veiculos/visualizar/${params.row.id}`}
          tooltip="Clique para visualizar o veículo"
        />
      ),
    },
    {
      field: 'placa',
      headerName: 'Placa',
      width: 115,
    },
    {
      field: 'tipo',
      headerName: 'Tipo',
      width: 115,
      renderCell: (params) => {
        let corTipo: 'primary' | 'default' = 'default';
        if (params.value === TipoPlacaEnum.MERCOSUL) {
          corTipo = 'primary';
        }
        return (
          <Chip
            label={params.value}
            size="small"
            color={corTipo}
            variant="outlined"
            sx={{ fontWeight: 600 }}
          />
        );
      },
    },
    { field: 'marcaNome', headerName: 'Marca', width: 140 },
    { field: 'modeloNome', headerName: 'Modelo', width: 150 },
    {
      field: 'anoFabricacao',
      headerName: 'Ano',
      width: 85,
      align: 'center',
      headerAlign: 'center',
    },
    { field: 'corNome', headerName: 'Cor', width: 110 },
    {
      field: 'clientesResumo',
      headerName: 'Clientes Vinculados',
      flex: 1,
      minWidth: 200,
    },
    {
      field: 'situacao',
      headerName: LABEL_SITUACAO,
      width: 110,
      renderCell: (params) => (
        <SituacaoChip situacao={params.value} corInativo="error" />
      ),
    },
  ];

  if (!empresaAtiva) {
    return (
      <Box sx={{ p: 3 }}>
        <Alerta
          severity={SeveridadeAlertaEnum.WARNING}
          rotulo="Atenção:"
          texto="Nenhuma empresa ativa selecionada no contexto. Por favor, selecione uma empresa no cabeçalho superior para gerenciar os veículos."
        />
      </Box>
    );
  }

  const textoEmpresaAtiva = formatarEmpresaComCnpj(empresaAtiva);

  return (
    <Box>
      <PageHeader
        title="Cadastro de Veículos"
        subtitle="Gestão de veículos da empresa ativa e vínculos com clientes"
        actions={
          <>
            <BotaoTooltip
              titulo="Recarregar veículos"
              icone={<RefreshIcon />}
              onClick={() => {
                setRecarregarChave((prev) => prev + 1);
              }}
              color="primary"
            />
            <BotaoAcao
              texto="Novo Veículo"
              icone={<AddIcon />}
              to="/veiculos/novo"
            />
          </>
        }
      />

      <Alerta
        rotulo={ROTULO_EMPRESA_ATIVA}
        texto={textoEmpresaAtiva}
      />

      <CardFiltros
        aberto={filtrosAbertos}
        onToggle={setFiltrosAbertos}
        onLimpar={handleLimparFiltros}
      >
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 3 }}>
            <CampoNumero
              size="small"
              label="ID"
              min={1}
              valor={filtrosForm.id}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, id: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <CampoTexto
              size="small"
              label="Placa"
              valor={filtrosForm.placa}
              formatador={mascaraPlaca}
              maxLength={LIMITES_CAMPOS.PLACA}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, placa: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <CampoTexto
              size="small"
              label="Placa Anterior"
              valor={filtrosForm.placaAnterior}
              formatador={mascaraPlaca}
              maxLength={LIMITES_CAMPOS.PLACA}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, placaAnterior: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <CampoSelectMultiplo
              size="small"
              label="Tipo de Placa"
              valor={filtrosForm.tipos}
              opcoes={dadosIniciais?.tiposPlaca || []}
              onChange={(vals) => setFiltrosForm({ ...filtrosForm, tipos: vals })}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <CampoMarcaModelo
              multiplo
              size="small"
              marcaIds={filtrosForm.marcaIds}
              modeloIds={filtrosForm.modeloIds}
              onChange={({ marcaIds, modeloIds }) => {
                setFiltrosForm({ ...filtrosForm, marcaIds, modeloIds });
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 4 }}>
            <CampoAno
              multiplo
              size="small"
              label="Ano de Fabricação"
              anoInicio={1990}
              anoFim={2026}
              valor={filtrosForm.anosFabricacao}
              onChange={(vals) => setFiltrosForm({ ...filtrosForm, anosFabricacao: vals })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <CampoCor
              multiplo
              size="small"
              valor={filtrosForm.corIds}
              onChange={(vals) => setFiltrosForm({ ...filtrosForm, corIds: vals })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <CampoSelectMultiplo
              size="small"
              label={LABEL_SITUACAO}
              valor={filtrosForm.situacoes}
              opcoes={dadosIniciais?.situacoes || []}
              onChange={(vals) => setFiltrosForm({ ...filtrosForm, situacoes: vals })}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <CampoCliente
              size="small"
              label="Cliente Vinculado"
              valor={filtrosForm.clienteId}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, clienteId: val })}
            />
          </Grid>
        </Grid>
      </CardFiltros>

      <AppDataTable
        key={resetTabelaChave}
        fetchUrl="/veiculos"
        storageKey={STORAGE_KEYS.PAGINACAO_VEICULOS}
        columns={columns}
        searchValue={filtroTermoLocal}
        onSearchChange={handleFiltroTermoLocalChange}
        extraParams={filtrosAplicados}
        onPesquisar={handleAplicarFiltros}
        iniciarPesquisando={iniciarPesquisando || pesquisaAtiva}
        reloadTrigger={recarregarChave}
      />
    </Box>
  );
};

export default VeiculosPage;
