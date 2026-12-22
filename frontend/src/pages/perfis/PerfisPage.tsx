import React, { useState } from 'react';
import { Box } from '@mui/material';
import Grid from '@mui/material/Grid2';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { GridColDef } from '@mui/x-data-grid';
import { PerfilItem } from '../../types';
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
import { CampoTexto } from '../../components/form';
import { STORAGE_KEYS } from '../../constants/textos';
import { useEstadoPesquisaTela } from '../../hooks/useEstadoPesquisaTela';
import { usePermissao } from '../../hooks/usePermissao';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { Render } from '../../components/common/Render';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

interface PerfisPageProps {
  iniciarPesquisando?: boolean;
}

interface PerfilFiltrosState {
  nome: string;
}

const filtrosVazios: PerfilFiltrosState = {
  nome: '',
};

function montarParametrosPesquisa(filtros: PerfilFiltrosState): Record<string, any> {
  const params: Record<string, any> = {};
  if (filtros.nome.trim()) {
    params.nome = filtros.nome.trim();
  }
  return params;
}

export const PerfisPage: React.FC<PerfisPageProps> = ({
  iniciarPesquisando = true,
}) => {
  const { podeEscrever } = usePermissao(PermissaoEnum.PERFIS_LEITURA, PermissaoEnum.PERFIS_ESCRITA);
  const [recarregarChave, setRecarregarChave] = useState<number>(0);

  const {
    estado,
    setEstado,
    resetTabelaChave,
  } = useEstadoPesquisaTela<PerfilFiltrosState>({
    storageKey: STORAGE_KEYS.ESTADO_TELA_PERFIS,
    paginationStorageKey: STORAGE_KEYS.PAGINACAO_PERFIS,
    filtrosVazios,
  });

  const {
    filtrosForm,
    filtrosAplicados,
    filtroTermoLocal,
    filtrosAbertos,
    pesquisaAtiva,
  } = estado;

  const setFiltrosForm = (novoForm: PerfilFiltrosState) => {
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

  const columns: GridColDef<PerfilItem>[] = [
    criarColunaId<PerfilItem>({
      rotaVisualizacao: (id) => `/sistema/perfis/visualizar/${id}`,
      tooltip: 'Clique para visualizar o perfil',
    }),
    criarColunaTexto<PerfilItem>({
      field: 'nome',
      headerName: 'Código',
      flex: 1,
      minWidth: 110,
    }),
    criarColunaTexto<PerfilItem>({
      field: 'descricao',
      headerName: 'Descrição',
      flex: 1.5,
      minWidth: 130,
    }),
    criarColunaTexto<PerfilItem>({
      field: 'permissoes',
      headerName: 'Permissões',
      flex: 1,
      minWidth: 130,
    }),
    criarColunaSituacao<PerfilItem>(),
  ];

  return (
    <Box>
      <PageHeader
        title="Cadastro de Perfis"
        subtitle="Gerenciamento dos perfis de acesso e permissões do sistema"
        actions={
          <>
            <BotaoTooltip
              titulo="Recarregar Perfis"
              icone={<RefreshIcon />}
              onClick={() => {
                setRecarregarChave((prev) => prev + 1);
              }}
              color="primary"
            />
            <Render podeExibir={podeEscrever}>
              <BotaoAcao
                texto="Novo Perfil"
                icone={<AddIcon />}
                to="/sistema/perfis/novo"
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
            <CampoTexto
              autoFocus
              size="small"
              label="Código ou Descrição do Perfil"
              valor={filtrosForm.nome}
              maxLength={LIMITES_CAMPOS.NOME_PERFIL}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, nome: val })}
            />
          </Grid>
        </Grid>
      </CardFiltros>

      <AppDataTable
        key={resetTabelaChave}
        fetchUrl="/perfis"
        storageKey={STORAGE_KEYS.PAGINACAO_PERFIS}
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

export default PerfisPage;
