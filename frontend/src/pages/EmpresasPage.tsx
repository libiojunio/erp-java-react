import React, { useState } from 'react';
import { Box } from '@mui/material';
import Grid from '@mui/material/Grid2';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { GridColDef } from '@mui/x-data-grid';
import { EmpresaItem } from '../types';
import { AppDataTable } from '../components/table/AppDataTable';
import { IdChip } from '../components/table/IdChip';
import { PageHeader } from '../components/layout/PageHeader';
import { CardFiltros } from '../components/layout/CardFiltros';
import { BotaoTooltip } from '../components/common/BotaoTooltip';
import { BotaoAcao } from '../components/common/BotaoAcao';
import { SituacaoChip } from '../components/common/SituacaoChip';
import { TextoExpansivel } from '../components/common/TextoExpansivel';
import { CampoTexto } from '../components/form';
import {
  LABEL_CNPJ,
  LABEL_SITUACAO,
  STORAGE_KEYS,
} from '../constants/textos';
import { formatarCnpj } from '../utils/documentos';
import { useEstadoPesquisaTela } from '../hooks/useEstadoPesquisaTela';
import {
  LIMITES_CAMPOS,
  limparCnpjAlfanumerico,
} from '../utils/mascaras';

interface EmpresasPageProps {
  iniciarPesquisando?: boolean;
}

interface EmpresaFiltrosState {
  razaoSocial: string;
  cnpj: string;
}

const filtrosVazios: EmpresaFiltrosState = {
  razaoSocial: '',
  cnpj: '',
};

function montarParametrosPesquisa(filtros: EmpresaFiltrosState): Record<string, any> {
  const params: Record<string, any> = {};

  if (filtros.razaoSocial.trim()) {
    params.razaoSocial = filtros.razaoSocial.trim();
  }
  const cnpjLimpo = limparCnpjAlfanumerico(filtros.cnpj);
  if (cnpjLimpo) {
    params.cnpj = cnpjLimpo;
  }

  return params;
}

export const EmpresasPage: React.FC<EmpresasPageProps> = ({
  iniciarPesquisando = true,
}) => {
  const [recarregarChave, setRecarregarChave] = useState<number>(0);

  const {
    estado,
    setEstado,
    resetTabelaChave,
  } = useEstadoPesquisaTela<EmpresaFiltrosState>({
    storageKey: STORAGE_KEYS.ESTADO_TELA_EMPRESAS,
    paginationStorageKey: STORAGE_KEYS.PAGINACAO_EMPRESAS,
    filtrosVazios,
  });

  const {
    filtrosForm,
    filtrosAplicados,
    filtroTermoLocal,
    filtrosAbertos,
    pesquisaAtiva,
  } = estado;

  const setFiltrosForm = (novoForm: EmpresaFiltrosState) => {
    setEstado((prev) => ({
      ...prev,
      filtrosForm: novoForm,
    }));
  };

  const setFiltroTermoLocal = (valor: string) => {
    setEstado((prev) => ({
      ...prev,
      filtroTermoLocal: valor,
    }));
  };

  const setFiltrosAbertos = (aberto: boolean) => {
    setEstado((prev) => ({
      ...prev,
      filtrosAbertos: aberto,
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

  const columns: GridColDef<EmpresaItem>[] = [
    {
      field: 'id',
      headerName: 'ID',
      flex: 0.45,
      minWidth: 58,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => (
        <IdChip
          id={params.value}
          to={`/empresas/visualizar/${params.row.id}`}
          tooltip="Clique para visualizar a empresa"
        />
      ),
    },
    {
      field: 'cnpj',
      headerName: LABEL_CNPJ,
      flex: 1,
      minWidth: 100,
      valueGetter: (_, row) => {
        return formatarCnpj(row.cnpj);
      },
    },
    {
      field: 'razaoSocial',
      headerName: 'Razão Social',
      flex: 2,
      minWidth: 130,
      renderCell: (params) => (
        <TextoExpansivel texto={params.value} />
      ),
    },
    {
      field: 'situacao',
      headerName: LABEL_SITUACAO,
      flex: 0.65,
      minWidth: 75,
      renderCell: (params) => (
        <SituacaoChip situacao={params.value} corInativo="error" />
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Gerenciamento de Empresas"
        subtitle="Administração das filiais e unidades organizacionais (Acesso Restrito ao Perfil ADMIN)"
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
            <BotaoAcao
              texto="Nova Empresa"
              icone={<AddIcon />}
              to="/empresas/novo"
            />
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
              size="small"
              label="Razão Social"
              valor={filtrosForm.razaoSocial}
              maxLength={LIMITES_CAMPOS.RAZAO_SOCIAL}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, razaoSocial: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              size="small"
              label={LABEL_CNPJ}
              valor={filtrosForm.cnpj}
              formatador={formatarCnpj}
              maxLength={LIMITES_CAMPOS.CNPJ}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, cnpj: val })}
            />
          </Grid>
        </Grid>
      </CardFiltros>

      <AppDataTable
        key={resetTabelaChave}
        fetchUrl="/empresas"
        storageKey={STORAGE_KEYS.PAGINACAO_EMPRESAS}
        columns={columns}
        searchValue={filtroTermoLocal}
        onSearchChange={setFiltroTermoLocal}
        extraParams={filtrosAplicados}
        onPesquisar={handleAplicarFiltros}
        iniciarPesquisando={iniciarPesquisando || pesquisaAtiva}
        reloadTrigger={recarregarChave}
      />
    </Box>
  );
};

export default EmpresasPage;
