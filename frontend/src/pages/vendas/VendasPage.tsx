import React, { useState } from 'react';
import { Box } from '@mui/material';
import Grid from '@mui/material/Grid2';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { GridColDef } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { VendaListagemItem, VendaDadosIniciais } from '../../types/venda';
import { AppDataTable } from '../../components/table/AppDataTable';
import {
  criarColunaId,
  criarColunaTexto,
} from '../../components/table/colunasTabela';
import { PageHeader } from '../../components/layout/PageHeader';
import { CardFiltros } from '../../components/layout/CardFiltros';
import { Alerta } from '../../components/common/Alerta';
import { BotaoTooltip } from '../../components/common/BotaoTooltip';
import { BotaoAcao } from '../../components/common/BotaoAcao';
import { Render } from '../../components/common/Render';
import { StatusVendaChip } from '../../components/common/StatusVendaChip';
import {
  CampoTexto,
  CampoSelectMultiplo,
} from '../../components/form';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { usePermissao } from '../../hooks/usePermissao';
import {
  ROTULO_EMPRESA_ATIVA,
  STORAGE_KEYS,
} from '../../constants/textos';
import {
  formatarDataHoraBr,
  formatarEmpresaComCnpj,
  formatarMoeda,
} from '../../utils/formatadores';
import { useEstadoPesquisaTela } from '../../hooks/useEstadoPesquisaTela';
import { LIMITES_CAMPOS, mascaraPlaca } from '../../utils/mascaras';

interface VendasPageProps {
  iniciarPesquisando?: boolean;
}

interface VendaFiltrosState {
  placa: string;
  clienteNome: string;
  statuses: string[];
  formaPagamentoIds: string[];
}

const filtrosVazios: VendaFiltrosState = {
  placa: '',
  clienteNome: '',
  statuses: [],
  formaPagamentoIds: [],
};

function montarParametrosPesquisa(filtros: VendaFiltrosState): Record<string, any> {
  const params: Record<string, any> = {};
  const placaLimpa = mascaraPlaca(filtros.placa);
  if (placaLimpa) {
    params.placa = placaLimpa;
  }
  if (filtros.clienteNome.trim()) {
    params.clienteNome = filtros.clienteNome.trim();
  }
  if (filtros.statuses.length > 0) {
    params.statuses = filtros.statuses;
  }
  if (filtros.formaPagamentoIds.length > 0) {
    params.formaPagamentoIds = filtros.formaPagamentoIds;
  }
  return params;
}

export const VendasPage: React.FC<VendasPageProps> = ({
  iniciarPesquisando = true,
}) => {
  const { empresaAtiva } = useAuth();
  const { podeEscrever } = usePermissao(PermissaoEnum.VENDAS_LEITURA, PermissaoEnum.VENDAS_ESCRITA);
  const [recarregarChave, setRecarregarChave] = useState<number>(0);

  const {
    estado,
    setEstado,
    resetTabelaChave,
  } = useEstadoPesquisaTela<VendaFiltrosState>({
    storageKey: STORAGE_KEYS.ESTADO_TELA_VENDAS,
    paginationStorageKey: STORAGE_KEYS.PAGINACAO_VENDAS,
    filtrosVazios,
  });

  const {
    filtrosForm,
    filtrosAplicados,
    filtroTermoLocal,
    filtrosAbertos,
    pesquisaAtiva,
  } = estado;

  const setFiltrosForm = (novoForm: VendaFiltrosState) => {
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

  const { data: dadosIniciais } = useQuery<VendaDadosIniciais>({
    queryKey: ['vendas-dados-iniciais'],
    queryFn: async () => {
      const res = await api.get('/vendas/dadosIniciais');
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
    }));
  };

  const handleLimparFiltros = () => {
    setEstado((prev) => ({
      ...prev,
      filtrosForm: filtrosVazios,
      filtrosAplicados: {},
      pesquisaAtiva: true,
    }));
  };

  const columns: GridColDef<VendaListagemItem>[] = [
    criarColunaId<VendaListagemItem>({
      rotaVisualizacao: (vendaId) => `/vendas/visualizar/${vendaId}`,
      tooltip: 'Clique para visualizar os detalhes da venda',
      flex: 0.45,
      minWidth: 55,
    }),
    criarColunaTexto<VendaListagemItem>({
      field: 'dataVenda',
      headerName: 'Data / Hora',
      flex: 0.95,
      minWidth: 115,
      align: 'center',
      valueGetter: (_, row) => formatarDataHoraBr(row.dataVenda),
    }),
    criarColunaTexto<VendaListagemItem>({
      field: 'veiculoDescricao',
      headerName: 'Placa / Veículo',
      flex: 1.35,
      minWidth: 120,
    }),
    criarColunaTexto<VendaListagemItem>({
      field: 'clienteNome',
      headerName: 'Cliente',
      flex: 1.5,
      minWidth: 130,
    }),
    criarColunaTexto<VendaListagemItem>({
      field: 'quantidadeItens',
      headerName: 'Itens',
      flex: 0.5,
      minWidth: 55,
      align: 'center',
    }),
    criarColunaTexto<VendaListagemItem>({
      field: 'pagamentoParcelamentoResumo',
      headerName: 'Pagamento',
      flex: 1,
      minWidth: 100,
    }),
    criarColunaTexto<VendaListagemItem>({
      field: 'valorTotal',
      headerName: 'Total',
      flex: 0.85,
      minWidth: 90,
      align: 'right',
      valueGetter: (_, row) => formatarMoeda(row.valorTotal),
    }),
    {
      field: 'status',
      headerName: 'Status',
      flex: 0.85,
      minWidth: 95,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => (
        <StatusVendaChip
          status={params.row.status}
          descricao={params.row.statusDescricao}
        />
      ),
    },
  ];

  if (!empresaAtiva) {
    return (
      <Box sx={{ p: 3 }}>
        <Alerta
          severity={SeveridadeAlertaEnum.WARNING}
          rotulo="Atenção:"
          texto="Nenhuma empresa ativa selecionada no contexto."
        />
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="Cadastro de Vendas"
        subtitle="Vendas de produtos vinculadas ao veículo (placa) e cliente — Delta Lubrificantes"
        actions={
          <>
            <BotaoTooltip
              titulo="Recarregar vendas"
              icone={<RefreshIcon />}
              onClick={() => {
                setRecarregarChave((prev) => prev + 1);
              }}
              color="primary"
            />
            <Render podeExibir={podeEscrever}>
              <BotaoAcao
                texto="Nova Venda"
                icone={<AddIcon />}
                to="/vendas/novo"
              />
            </Render>
          </>
        }
      />

      <Alerta
        rotulo={ROTULO_EMPRESA_ATIVA}
        texto={formatarEmpresaComCnpj(empresaAtiva)}
      />

      <CardFiltros
        aberto={filtrosAbertos}
        onToggle={setFiltrosAbertos}
        onLimpar={handleLimparFiltros}
      >
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 3 }}>
            <CampoTexto
              autoFocus
              size="small"
              label="Placa"
              valor={filtrosForm.placa}
              formatador={mascaraPlaca}
              maxLength={LIMITES_CAMPOS.PLACA}
              placeholder="ABC1D23"
              onChange={(val) => setFiltrosForm({ ...filtrosForm, placa: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <CampoTexto
              size="small"
              label="Nome do Cliente"
              valor={filtrosForm.clienteNome}
              maxLength={LIMITES_CAMPOS.RAZAO_SOCIAL}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, clienteNome: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <CampoSelectMultiplo
              size="small"
              label="Status"
              valor={filtrosForm.statuses}
              opcoes={dadosIniciais?.statuses || []}
              onChange={(vals) => setFiltrosForm({ ...filtrosForm, statuses: vals })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <CampoSelectMultiplo
              size="small"
              label="Forma de Pagamento"
              valor={filtrosForm.formaPagamentoIds}
              opcoes={dadosIniciais?.formasPagamento || []}
              rotaPesquisa="/formas-pagamento"
              textoLinkPesquisa="Abrir tela de formas de pagamento"
              tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de formas de pagamento"
              onChange={(vals) => setFiltrosForm({ ...filtrosForm, formaPagamentoIds: vals })}
            />
          </Grid>
        </Grid>
      </CardFiltros>

      <AppDataTable
        key={resetTabelaChave}
        fetchUrl="/vendas"
        storageKey={STORAGE_KEYS.PAGINACAO_VENDAS}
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

export default VendasPage;
