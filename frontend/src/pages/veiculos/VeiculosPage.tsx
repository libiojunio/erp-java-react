import React, { useState } from 'react';
import { Box } from '@mui/material';
import Grid from '@mui/material/Grid2';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { GridColDef } from '@mui/x-data-grid';
import { useAuth } from '../../context/AuthContext';
import { VeiculoItem, ClienteVinculadoVeiculo } from '../../types';
import { AppDataTable } from '../../components/table/AppDataTable';
import {
  criarColunaChip,
  criarColunaId,
  criarColunaListaOuDrawer,
  criarColunaTexto,
} from '../../components/table/colunasTabela';
import { PageHeader } from '../../components/layout/PageHeader';
import { CardFiltros } from '../../components/layout/CardFiltros';
import { Alerta } from '../../components/common/Alerta';
import { BotaoTooltip } from '../../components/common/BotaoTooltip';
import { BotaoAcao } from '../../components/common/BotaoAcao';
import { Render } from '../../components/common/Render';
import { DrawerClientes } from '../../components/common/DrawerClientes';
import {
  CampoTexto,
  CampoTipoPlaca,
} from '../../components/form';
import { TipoPlacaEnum } from '../../enums/TipoPlacaEnum';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { usePermissao } from '../../hooks/usePermissao';
import {
  ROTULO_EMPRESA_ATIVA,
  STORAGE_KEYS,
} from '../../constants/textos';
import { formatarEmpresaComCnpj } from '../../utils/formatadores';
import { useEstadoPesquisaTela } from '../../hooks/useEstadoPesquisaTela';
import { LIMITES_CAMPOS, mascaraPlaca } from '../../utils/mascaras';

interface VeiculosPageProps {
  iniciarPesquisando?: boolean;
}

interface VeiculoFiltrosState {
  tipos: string[];
  placa: string;
}

const filtrosVazios: VeiculoFiltrosState = {
  tipos: [],
  placa: '',
};

function montarParametrosPesquisa(filtros: VeiculoFiltrosState): Record<string, any> {
  const params: Record<string, any> = {};

  if (filtros.tipos.length > 0) {
    params.tipos = filtros.tipos;
  }
  const placaLimpa = mascaraPlaca(filtros.placa);
  if (placaLimpa) {
    params.placa = placaLimpa;
  }

  return params;
}

export const VeiculosPage: React.FC<VeiculosPageProps> = ({
  iniciarPesquisando = true,
}) => {
  const { empresaAtiva } = useAuth();
  const { podeEscrever } = usePermissao(PermissaoEnum.VEICULOS_LEITURA, PermissaoEnum.VEICULOS_ESCRITA);
  const [recarregarChave, setRecarregarChave] = useState<number>(0);
  const [veiculoDrawer, setVeiculoDrawer] = useState<VeiculoItem | null>(null);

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

  const columns: GridColDef<VeiculoItem>[] = [
    criarColunaId<VeiculoItem>({
      rotaVisualizacao: (veiculoId) => `/veiculos/visualizar/${veiculoId}`,
      tooltip: 'Clique para visualizar o veículo',
      flex: 0.5,
      minWidth: 55,
    }),
    criarColunaChip<VeiculoItem>({
      field: 'tipo',
      headerName: 'Tipo',
      flex: 0.8,
      minWidth: 75,
      obterCor: (valor) => {
        if (valor === TipoPlacaEnum.MERCOSUL) {
          return 'primary';
        }
        return 'default';
      },
    }),
    criarColunaTexto<VeiculoItem>({
      field: 'placa',
      headerName: 'Placa',
      flex: 0.75,
      minWidth: 70,
    }),
    criarColunaTexto<VeiculoItem>({
      field: 'marcaNome',
      headerName: 'Marca',
      flex: 0.9,
      minWidth: 65,
      maxCaracteres: 22,
    }),
    criarColunaTexto<VeiculoItem>({
      field: 'modeloNome',
      headerName: 'Modelo',
      flex: 1,
      minWidth: 70,
      maxCaracteres: 22,
    }),
    criarColunaTexto<VeiculoItem>({
      field: 'anoFabricacao',
      headerName: 'Ano',
      flex: 0.5,
      minWidth: 50,
      align: 'center',
      headerAlign: 'center',
    }),
    criarColunaTexto<VeiculoItem>({
      field: 'corNome',
      headerName: 'Cor',
      flex: 0.7,
      minWidth: 60,
      maxCaracteres: 18,
    }),
    criarColunaListaOuDrawer<VeiculoItem, ClienteVinculadoVeiculo>({
      field: 'clientes',
      headerName: 'Cliente',
      flex: 1.4,
      minWidth: 100,
      maxCaracteres: 30,
      labelChip: 'Ver clientes',
      obterItens: (row) => row.clientes || [],
      obterTextoItemUnico: (cli) => cli.nomeRazaoSocial,
      onAbrirDrawer: (row) => setVeiculoDrawer(row),
    }),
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

  let subtituloDrawer: string | undefined = undefined;
  if (veiculoDrawer) {
    subtituloDrawer = `Veículo placa ${veiculoDrawer.placa}`;
  }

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
            <Render podeExibir={podeEscrever}>
              <BotaoAcao
                texto="Novo Veículo"
                icone={<AddIcon />}
                to="/veiculos/novo"
              />
            </Render>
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
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTipoPlaca
              multiplo
              size="small"
              label="Tipo de Placa"
              valor={filtrosForm.tipos}
              onChange={(vals) => setFiltrosForm({ ...filtrosForm, tipos: vals })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              autoFocus
              size="small"
              label="Placa"
              valor={filtrosForm.placa}
              formatador={mascaraPlaca}
              maxLength={LIMITES_CAMPOS.PLACA}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, placa: val })}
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

      <DrawerClientes
        open={Boolean(veiculoDrawer)}
        onClose={() => setVeiculoDrawer(null)}
        titulo="Clientes Vinculados"
        subtitulo={subtituloDrawer}
        clientes={veiculoDrawer?.clientes || []}
      />
    </Box>
  );
};

export default VeiculosPage;
