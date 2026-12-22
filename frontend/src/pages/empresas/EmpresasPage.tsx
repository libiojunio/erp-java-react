import React, { useState } from 'react';
import { Box } from '@mui/material';
import Grid from '@mui/material/Grid2';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { GridColDef } from '@mui/x-data-grid';
import { EmpresaItem } from '../../types';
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
import { CampoTexto } from '../../components/form';
import { usePermissao } from '../../hooks/usePermissao';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import {
  LABEL_CNPJ,
  STORAGE_KEYS,
} from '../../constants/textos';
import { formatarCnpj } from '../../utils/documentos';
import { useEstadoPesquisaTela } from '../../hooks/useEstadoPesquisaTela';
import {
  LIMITES_CAMPOS,
  limparCnpjAlfanumerico,
} from '../../utils/mascaras';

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
  const { podeEscrever } = usePermissao(PermissaoEnum.EMPRESAS_LEITURA, PermissaoEnum.EMPRESAS_ESCRITA);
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
    criarColunaId<EmpresaItem>({
      rotaVisualizacao: (empresaId) => `/empresas/visualizar/${empresaId}`,
      tooltip: 'Clique para visualizar a empresa',
    }),
    criarColunaTexto<EmpresaItem>({
      field: 'cnpj',
      headerName: LABEL_CNPJ,
      flex: 1,
      minWidth: 100,
      valueGetter: (_, row) => {
        return formatarCnpj(row.cnpj);
      },
    }),
    criarColunaTexto<EmpresaItem>({
      field: 'razaoSocial',
      headerName: 'Razão Social',
      flex: 2,
      minWidth: 130,
    }),
    criarColunaSituacao<EmpresaItem>(),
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
            <Render podeExibir={podeEscrever}>
              <BotaoAcao
                texto="Nova Empresa"
                icone={<AddIcon />}
                to="/empresas/novo"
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
