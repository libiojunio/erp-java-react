import React, { useState } from 'react';
import { Box } from '@mui/material';
import Grid from '@mui/material/Grid2';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { GridColDef } from '@mui/x-data-grid';
import { ModeloItem } from '../../types';
import { AppDataTable } from '../../components/table/AppDataTable';
import {
  criarColunaId,
  criarColunaSituacao,
  criarColunaTexto,
} from '../../components/table/colunasTabela';
import { PageHeader } from '../../components/layout/PageHeader';
import { CardFiltros } from '../../components/layout/CardFiltros';
import { BotaoTooltip } from '../../components/common/BotaoTooltip';
import { BotaoAcao } from '../../components/common/BotaoAcao';
import { Render } from '../../components/common/Render';
import { CampoMarca, CampoTexto } from '../../components/form';
import { STORAGE_KEYS } from '../../constants/textos';
import { useEstadoPesquisaTela } from '../../hooks/useEstadoPesquisaTela';
import { usePermissao } from '../../hooks/usePermissao';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

interface ModelosPageProps {
  iniciarPesquisando?: boolean;
}

interface ModeloFiltrosState {
  marcaIds: string[];
  nome: string;
}

const filtrosVazios: ModeloFiltrosState = {
  marcaIds: [],
  nome: '',
};

function montarParametrosPesquisa(filtros: ModeloFiltrosState): Record<string, any> {
  const params: Record<string, any> = {};

  if (filtros.marcaIds.length > 0) {
    params.marcaIds = filtros.marcaIds.map((id) => Number(id));
  }
  if (filtros.nome.trim()) {
    params.nome = filtros.nome.trim();
  }

  return params;
}

export const ModelosPage: React.FC<ModelosPageProps> = ({
  iniciarPesquisando = true,
}) => {
  const { podeEscrever } = usePermissao(PermissaoEnum.MODELOS_LEITURA, PermissaoEnum.MODELOS_ESCRITA);
  const [recarregarChave, setRecarregarChave] = useState<number>(0);

  const {
    estado,
    setEstado,
    resetTabelaChave,
  } = useEstadoPesquisaTela<ModeloFiltrosState>({
    storageKey: STORAGE_KEYS.ESTADO_TELA_MODELOS,
    paginationStorageKey: STORAGE_KEYS.PAGINACAO_MODELOS,
    filtrosVazios,
  });

  const {
    filtrosForm,
    filtrosAplicados,
    filtroTermoLocal,
    filtrosAbertos,
    pesquisaAtiva,
  } = estado;

  const setFiltrosForm = (novoForm: ModeloFiltrosState) => {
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

  const columns: GridColDef<ModeloItem>[] = [
    criarColunaId<ModeloItem>({
      rotaVisualizacao: (id) => `/modelos/visualizar/${id}`,
      tooltip: 'Clique para visualizar o modelo',
    }),
    criarColunaTexto<ModeloItem>({
      field: 'marcaNome',
      headerName: 'Marca',
      flex: 1,
      minWidth: 100,
    }),
    criarColunaTexto<ModeloItem>({
      field: 'nome',
      headerName: 'Modelo',
      flex: 1.5,
      minWidth: 120,
    }),
    criarColunaSituacao<ModeloItem>(),
  ];

  return (
    <Box>
      <PageHeader
        title="Cadastro de Modelos"
        subtitle="Gerenciamento dos modelos de veículos vinculados às marcas"
        actions={
          <>
            <BotaoTooltip
              titulo="Recarregar Modelos"
              icone={<RefreshIcon />}
              onClick={() => {
                setRecarregarChave((prev) => prev + 1);
              }}
              color="primary"
            />
            <Render podeExibir={podeEscrever}>
              <BotaoAcao
                texto="Novo Modelo"
                icone={<AddIcon />}
                to="/modelos/novo"
              />
            </Render>
          </>
        }
      />

      <CardFiltros
        aberto={filtrosAbertos}
        onToggle={setFiltrosAbertos}
        onLimpar={handleLimparFiltros}
      >
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoMarca
              multiplo
              size="small"
              label="Marca"
              valor={filtrosForm.marcaIds}
              onChange={(vals) => setFiltrosForm({ ...filtrosForm, marcaIds: vals })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              autoFocus
              size="small"
              label="Nome do Modelo"
              valor={filtrosForm.nome}
              maxLength={LIMITES_CAMPOS.NOME_MODELO}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, nome: val })}
            />
          </Grid>
        </Grid>
      </CardFiltros>

      <AppDataTable
        key={resetTabelaChave}
        fetchUrl="/modelos"
        storageKey={STORAGE_KEYS.PAGINACAO_MODELOS}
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

export default ModelosPage;
