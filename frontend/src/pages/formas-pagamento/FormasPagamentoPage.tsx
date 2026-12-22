import React, { useState } from 'react';
import { Box, Chip } from '@mui/material';
import Grid from '@mui/material/Grid2';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { GridColDef } from '@mui/x-data-grid';
import { FormaPagamentoDetalhe } from '../../types/venda';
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
import { CampoTexto, CampoSituacao } from '../../components/form';
import { useEstadoPesquisaTela } from '../../hooks/useEstadoPesquisaTela';
import { usePermissao } from '../../hooks/usePermissao';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { STORAGE_KEYS } from '../../constants/textos';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

interface FormaPagamentoFiltrosState {
  nome: string;
  situacoes: string[];
}

const filtrosVazios: FormaPagamentoFiltrosState = {
  nome: '',
  situacoes: [],
};

function montarParametrosPesquisa(filtros: FormaPagamentoFiltrosState): Record<string, any> {
  const params: Record<string, any> = {};
  if (filtros.nome.trim()) {
    params.nome = filtros.nome.trim();
  }
  if (filtros.situacoes.length > 0) {
    params.situacoes = filtros.situacoes;
  }
  return params;
}

export const FormasPagamentoPage: React.FC = () => {
  const { podeEscrever } = usePermissao(PermissaoEnum.FORMAS_PAGAMENTO_LEITURA, PermissaoEnum.FORMAS_PAGAMENTO_ESCRITA);
  const [recarregarChave, setRecarregarChave] = useState(0);

  const {
    estado,
    setEstado,
    resetTabelaChave,
  } = useEstadoPesquisaTela<FormaPagamentoFiltrosState>({
    storageKey: STORAGE_KEYS.ESTADO_TELA_FORMAS_PAGAMENTO,
    paginationStorageKey: STORAGE_KEYS.PAGINACAO_FORMAS_PAGAMENTO,
    filtrosVazios,
  });

  const {
    filtrosForm,
    filtrosAplicados,
    filtroTermoLocal,
    filtrosAbertos,
    pesquisaAtiva,
  } = estado;

  const columns: GridColDef<FormaPagamentoDetalhe>[] = [
    criarColunaId<FormaPagamentoDetalhe>({
      rotaVisualizacao: (id) => `/formas-pagamento/visualizar/${id}`,
    }),
    criarColunaTexto<FormaPagamentoDetalhe>({
      field: 'nome',
      headerName: 'Forma de Pagamento',
      flex: 1.8,
      minWidth: 150,
    }),
    {
      field: 'parcelamentoResumo',
      headerName: 'Parcelamento',
      flex: 1,
      minWidth: 110,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => (
        <Chip
          label={params.row.parcelamentoResumo || (params.row.permiteParcelamento ? `Até ${params.row.maximoParcelas}x` : 'À vista (1x)')}
          size="small"
          color={params.row.permiteParcelamento ? 'primary' : 'default'}
          variant="outlined"
          sx={{ fontWeight: 600 }}
        />
      ),
    },
    criarColunaSituacao<FormaPagamentoDetalhe>(),
  ];

  return (
    <Box>
      <PageHeader
        title="Cadastro de Formas de Pagamento"
        subtitle="Gerenciamento das formas de pagamento e limites de parcelamento"
        actions={
          <>
            <BotaoTooltip
              titulo="Recarregar Lista"
              icone={<RefreshIcon />}
              onClick={() => setRecarregarChave((prev) => prev + 1)}
              color="primary"
            />
            <Render podeExibir={podeEscrever}>
              <BotaoAcao
                texto="Nova Forma de Pagamento"
                icone={<AddIcon />}
                to="/formas-pagamento/novo"
              />
            </Render>
          </>
        }
      />

      <CardFiltros
        aberto={filtrosAbertos}
        onToggle={(aberto) => setEstado((prev) => ({ ...prev, filtrosAbertos: aberto }))}
        onLimpar={() =>
          setEstado((prev) => ({
            ...prev,
            filtrosForm: filtrosVazios,
            filtrosAplicados: {},
            pesquisaAtiva: true,
          }))
        }
      >
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 7 }}>
            <CampoTexto
              autoFocus
              size="small"
              label="Nome da Forma de Pagamento"
              valor={filtrosForm.nome}
              maxLength={LIMITES_CAMPOS.FORMA_PAGAMENTO}
              onChange={(val) => setEstado((prev) => ({ ...prev, filtrosForm: { ...prev.filtrosForm, nome: val } }))}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 5 }}>
            <CampoSituacao
              multiplo
              size="small"
              label="Situação"
              valor={filtrosForm.situacoes}
              onChange={(vals) => setEstado((prev) => ({ ...prev, filtrosForm: { ...prev.filtrosForm, situacoes: vals } }))}
            />
          </Grid>
        </Grid>
      </CardFiltros>

      <AppDataTable
        key={resetTabelaChave}
        fetchUrl="/formas-pagamento"
        storageKey={STORAGE_KEYS.PAGINACAO_FORMAS_PAGAMENTO}
        columns={columns}
        searchValue={filtroTermoLocal}
        onSearchChange={(val) => setEstado((prev) => ({ ...prev, filtroTermoLocal: val }))}
        extraParams={filtrosAplicados}
        onPesquisar={() =>
          setEstado((prev) => ({
            ...prev,
            filtrosAplicados: montarParametrosPesquisa(prev.filtrosForm),
            pesquisaAtiva: true,
          }))
        }
        iniciarPesquisando={pesquisaAtiva}
        reloadTrigger={recarregarChave}
      />
    </Box>
  );
};

export default FormasPagamentoPage;
