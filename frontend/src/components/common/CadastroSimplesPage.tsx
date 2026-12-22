import React, { useState } from 'react';
import { Box } from '@mui/material';
import Grid from '@mui/material/Grid2';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { GridColDef } from '@mui/x-data-grid';
import { CadastroSimplesItem } from '../../types';
import { AppDataTable } from '../table/AppDataTable';
import {
  criarColunaId,
  criarColunaSituacao,
  criarColunaTexto,
} from '../table/colunasTabela';
import { PageHeader } from '../layout/PageHeader';
import { CardFiltros } from '../layout/CardFiltros';
import { BotaoTooltip } from '../common/BotaoTooltip';
import { BotaoAcao } from '../common/BotaoAcao';
import { CampoTexto } from '../form';
import { useEstadoPesquisaTela } from '../../hooks/useEstadoPesquisaTela';
import { useAuth } from '../../context/AuthContext';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { Render } from './Render';

export interface CadastroSimplesPageProps {
  titulo: string;
  subtitulo: string;
  textoBotaoNovo: string;
  tituloColunaNome: string;
  labelCampoNome?: string;
  maxLengthNome?: number;
  rotaBase: string;
  endpointBase: string;
  storageKeyEstado: string;
  storageKeyPaginacao: string;
  permissaoEscrita?: PermissaoEnum;
  iniciarPesquisando?: boolean;
}

interface CadastroSimplesFiltrosState {
  nome: string;
}

const filtrosVazios: CadastroSimplesFiltrosState = {
  nome: '',
};

function montarParametrosPesquisa(filtros: CadastroSimplesFiltrosState): Record<string, any> {
  const params: Record<string, any> = {};
  if (filtros.nome.trim()) {
    params.nome = filtros.nome.trim();
  }
  return params;
}

export const CadastroSimplesPage: React.FC<CadastroSimplesPageProps> = ({
  titulo,
  subtitulo,
  textoBotaoNovo,
  tituloColunaNome,
  labelCampoNome = 'Nome',
  maxLengthNome = 100,
  rotaBase,
  endpointBase,
  storageKeyEstado,
  storageKeyPaginacao,
  permissaoEscrita,
  iniciarPesquisando = true,
}) => {
  const { temPermissao } = useAuth();
  const podeEscrever = permissaoEscrita ? temPermissao(permissaoEscrita) : true;
  const [recarregarChave, setRecarregarChave] = useState<number>(0);

  const {
    estado,
    setEstado,
    resetTabelaChave,
  } = useEstadoPesquisaTela<CadastroSimplesFiltrosState>({
    storageKey: storageKeyEstado,
    paginationStorageKey: storageKeyPaginacao,
    filtrosVazios,
  });

  const {
    filtrosForm,
    filtrosAplicados,
    filtroTermoLocal,
    filtrosAbertos,
    pesquisaAtiva,
  } = estado;

  const setFiltrosForm = (novoForm: CadastroSimplesFiltrosState) => {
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

  const columns: GridColDef<CadastroSimplesItem>[] = [
    criarColunaId<CadastroSimplesItem>({
      rotaVisualizacao: (id) => `${rotaBase}/visualizar/${id}`,
    }),
    criarColunaTexto<CadastroSimplesItem>({
      field: 'nome',
      headerName: tituloColunaNome,
      flex: 2,
      minWidth: 140,
    }),
    criarColunaSituacao<CadastroSimplesItem>(),
  ];

  return (
    <Box>
      <PageHeader
        title={titulo}
        subtitle={subtitulo}
        actions={
          <>
            <BotaoTooltip
              titulo="Recarregar Lista"
              icone={<RefreshIcon />}
              onClick={() => {
                setRecarregarChave((prev) => prev + 1);
              }}
              color="primary"
            />
            <Render podeExibir={podeEscrever}>
              <BotaoAcao
                texto={textoBotaoNovo}
                icone={<AddIcon />}
                to={`${rotaBase}/novo`}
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
          <Grid size={{ xs: 12 }}>
            <CampoTexto
              autoFocus
              size="small"
              label={labelCampoNome}
              valor={filtrosForm.nome}
              maxLength={maxLengthNome}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, nome: val })}
            />
          </Grid>
        </Grid>
      </CardFiltros>

      <AppDataTable
        key={resetTabelaChave}
        fetchUrl={endpointBase}
        storageKey={storageKeyPaginacao}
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

export default CadastroSimplesPage;
