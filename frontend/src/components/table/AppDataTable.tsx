import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Paper,
  Box,
  TextField,
  InputAdornment,
  Button,
  Typography,
  SxProps,
  Theme,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import SearchIcon from '@mui/icons-material/Search';
import { DataGrid, GridColDef, GridValidRowModel } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';
import { dataGridPtBR } from '../../utils/dataGridPtBR';
import { CustomPaginationActions } from '../common/CustomPaginationActions';
import { Alerta } from '../common/Alerta';
import { Render } from '../common/Render';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { PaginationModel } from '../../types/comum';
import { useTablePagination } from '../../hooks/useTablePagination';
import { api } from '../../services/api';
import { LABEL_PESQUISAR, TEXTO_PADRAO_VAZIO } from '../../constants/textos';
import { LARGURA_MINIMA_COLUNA_TABELA_PX } from '../../constants/estilos';
import { obterMensagemErroApi, valorOuPadrao } from '../../utils/formatadores';
import { TextoExpansivel } from '../common/TextoExpansivel';

export interface AppDataTableProps<T extends GridValidRowModel = any> {
  fetchUrl?: string;
  rows?: T[];
  columns: GridColDef<T>[];
  loading?: boolean;
  rowCount?: number;

  paginationMode?: 'server' | 'client';
  paginationModel?: PaginationModel;
  onPaginationModelChange?: (model: PaginationModel, isDataLoadingOrEmpty?: boolean) => void;
  storageKey?: string;
  pageSizeOptions?: number[];
  minHeight?: number | string;
  sx?: SxProps<Theme>;

  showSearchBar?: boolean;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  extraFilters?: React.ReactNode;
  extraParams?: Record<string, any>;
  onPesquisar?: (termo?: string) => void;

  iniciarPesquisando?: boolean;
  textoPadraoVazio?: string;
  maxCaracteresCelula?: number;

  reloadTrigger?: any;
  onDataLoaded?: (data: any) => void;
  onRowClick?: (row: T) => void;
}

function registroContemTermo(valor: unknown, termoLower: string, termoLimpoAlfanum: string): boolean {
  if (valor === null || valor === undefined) {
    return false;
  }
  if (typeof valor === 'string' || typeof valor === 'number' || typeof valor === 'boolean') {
    const texto = String(valor).toLowerCase();
    if (texto.includes(termoLower)) {
      return true;
    }
    if (termoLimpoAlfanum.length >= 1) {
      const textoAlfanum = texto.replace(/[^a-z0-9]/g, '');
      if (textoAlfanum.includes(termoLimpoAlfanum)) {
        return true;
      }
    }
    return false;
  }
  if (Array.isArray(valor)) {
    return valor.some((item) => registroContemTermo(item, termoLower, termoLimpoAlfanum));
  }
  if (typeof valor === 'object') {
    return Object.values(valor as Record<string, unknown>).some((prop) =>
      registroContemTermo(prop, termoLower, termoLimpoAlfanum),
    );
  }
  return false;
}

export const AppDataTable = <T extends GridValidRowModel>({
  fetchUrl,
  rows: externalRows,
  columns,
  loading: externalLoading = false,
  rowCount: externalRowCount,
  paginationMode = 'server',
  paginationModel: externalPaginationModel,
  onPaginationModelChange: externalOnPaginationModelChange,
  storageKey = 'app_data_table_pagination',
  minHeight = 640,
  pageSizeOptions = [10, 20, 50, 100],
  sx,
  showSearchBar = true,
  searchPlaceholder = 'Pesquisa nos dados carregados na tabela...',
  searchValue,
  onSearchChange,
  extraFilters,
  extraParams,
  onPesquisar,
  iniciarPesquisando = true,
  textoPadraoVazio = TEXTO_PADRAO_VAZIO,
  maxCaracteresCelula = 45,
  reloadTrigger,
  onDataLoaded,
  onRowClick,
}: AppDataTableProps<T>) => {
  const [pesquisaAtiva, setPesquisaAtiva] = useState<boolean>(iniciarPesquisando);
  const [termoLocal, setTermoLocal] = useState<string>('');
  const [pesquisaTrigger, setPesquisaTrigger] = useState<number>(0);

  useEffect(() => {
    if (iniciarPesquisando !== undefined) {
      setPesquisaAtiva(iniciarPesquisando);
    }
  }, [iniciarPesquisando]);

  const internalPagination = useTablePagination(storageKey, 10);

  let activePaginationModel = internalPagination.paginationModel;
  if (externalPaginationModel !== undefined) {
    activePaginationModel = externalPaginationModel;
  }

  const handleActivePaginationChange = useCallback(
    (newModel: PaginationModel, isDataLoadingOrEmpty = false) => {
      if (externalOnPaginationModelChange) {
        externalOnPaginationModelChange(newModel, isDataLoadingOrEmpty);
      } else {
        internalPagination.handlePaginationModelChange(newModel, isDataLoadingOrEmpty);
      }
    },
    [externalOnPaginationModelChange, internalPagination],
  );

  let termoAtual = termoLocal;
  if (searchValue !== undefined) {
    termoAtual = searchValue;
  }

  const handleTextoChange = (val: string) => {
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setTermoLocal(val);
    }
  };

  const {
    data: queryResponse,
    isLoading: queryLoading,
    isFetching: queryFetching,
    isError: queryIsError,
    error: queryError,
  } = useQuery({
    queryKey: [
      fetchUrl,
      activePaginationModel.page,
      activePaginationModel.pageSize,
      extraParams,
      reloadTrigger,
      pesquisaTrigger,
    ],
    queryFn: async () => {
      if (!fetchUrl) {
        return null;
      }
      const params: Record<string, any> = {
        page: activePaginationModel.page,
        size: activePaginationModel.pageSize,
        sortProperty: 'id',
        sortDirection: 'DESC',
        ...(extraParams || {}),
      };

      const response = await api.get(fetchUrl, {
        params,
        paramsSerializer: (rawParams) => {
          const searchParams = new URLSearchParams();
          Object.entries(rawParams).forEach(([key, value]) => {
            if (value === undefined || value === null || value === '') {
              return;
            }
            if (Array.isArray(value)) {
              value.forEach((item) => {
                if (item !== undefined && item !== null && item !== '') {
                  searchParams.append(key, String(item));
                }
              });
              return;
            }
            searchParams.append(key, String(value));
          });
          return searchParams.toString();
        },
      });
      const dados = response.data?.dados;
      if (onDataLoaded) {
        onDataLoaded(dados);
      }
      return dados;
    },
    enabled: Boolean(fetchUrl && pesquisaAtiva),
  });

  const handleExecutarPesquisa = () => {
    if (!pesquisaAtiva) {
      setPesquisaAtiva(true);
    }
    if (!externalPaginationModel && activePaginationModel.page > 0) {
      internalPagination.resetPage();
    }
    if (onPesquisar) {
      onPesquisar(termoAtual);
    }
    if (termoAtual !== '') {
      handleTextoChange('');
    }
    setPesquisaTrigger((prev) => prev + 1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleExecutarPesquisa();
    }
  };

  const rowsResolvidas = useMemo<T[]>(() => {
    if (fetchUrl) {
      const dados = queryResponse;
      if (Array.isArray(dados)) {
        return dados;
      }
      if (dados && Array.isArray(dados.content)) {
        return dados.content;
      }
      if (dados && Array.isArray(dados.conteudo)) {
        return dados.conteudo;
      }
      return [];
    }
    return externalRows || [];
  }, [fetchUrl, queryResponse, externalRows]);

  // Pesquisa exclusivamente local nos registros já carregados, iniciando a partir de 1 caractere
  const rowsExibidas = useMemo(() => {
    const termo = termoAtual.trim().toLowerCase();
    if (termo.length < 1) {
      return rowsResolvidas;
    }
    const termoLimpoAlfanum = termo.replace(/[^a-z0-9]/g, '');
    return rowsResolvidas.filter((row: any) => {
      return Object.values(row).some((val) => {
        return registroContemTermo(val, termo, termoLimpoAlfanum);
      });
    });
  }, [rowsResolvidas, termoAtual]);

  const totalLinhas = useMemo<number>(() => {
    if (fetchUrl) {
      const dados = queryResponse;
      if (dados && typeof dados.totalElements === 'number') {
        return dados.totalElements;
      }
      return rowsResolvidas.length;
    }
    if (externalRowCount !== undefined) {
      return externalRowCount;
    }
    return rowsExibidas.length;
  }, [fetchUrl, queryResponse, rowsResolvidas.length, externalRowCount, rowsExibidas.length]);

  const columnsPadronizadas = useMemo<GridColDef<T>[]>(() => {
    return columns.map((col) => {
      const colNormalizada: GridColDef<T> = { ...col };

      if (colNormalizada.flex === undefined) {
        let baseWidth = LARGURA_MINIMA_COLUNA_TABELA_PX;
        if (typeof colNormalizada.width === 'number') {
          baseWidth = Math.max(colNormalizada.width, LARGURA_MINIMA_COLUNA_TABELA_PX);
        }
        colNormalizada.flex = Math.max(Number((baseWidth / 100).toFixed(2)), 0.5);
        delete colNormalizada.width;
      }

      colNormalizada.minWidth = Math.max(
        colNormalizada.minWidth ?? 0,
        LARGURA_MINIMA_COLUNA_TABELA_PX,
      );

      if (colNormalizada.renderCell) {
        return colNormalizada;
      }

      const formatterOriginal = colNormalizada.valueFormatter;
      const alinhamento = colNormalizada.align || 'left';
      return {
        ...colNormalizada,
        valueFormatter: (value, row, column, apiRef) => {
          if (formatterOriginal) {
            const formatado = formatterOriginal(value, row, column, apiRef);
            return valorOuPadrao(formatado as string | number | null | undefined, textoPadraoVazio);
          }
          return valorOuPadrao(value as string | number | null | undefined, textoPadraoVazio);
        },
        renderCell: (params) => {
          let valorExibicao = params.formattedValue;
          if (valorExibicao === undefined) {
            valorExibicao = params.value;
          }
          return (
            <TextoExpansivel
              texto={valorExibicao as string | number | null | undefined}
              maxCaracteres={maxCaracteresCelula}
              textoVazio={textoPadraoVazio}
              sx={{ textAlign: alinhamento }}
            />
          );
        },
      };
    });
  }, [columns, textoPadraoVazio, maxCaracteresCelula]);

  let isLoadingTotal = Boolean(externalLoading);
  if (fetchUrl) {
    isLoadingTotal = Boolean(queryLoading || queryFetching);
  }

  let tamanhoCampoBuscaSm = 10;
  if (extraFilters) {
    tamanhoCampoBuscaSm = 7;
  }

  let conteudoTabela: React.ReactNode = (
    <Box sx={{ p: 4, textAlign: 'center' }}>
      <Typography variant="body1" color="text.secondary">
        Clique no botão <strong>{LABEL_PESQUISAR}</strong> para carregar os registros.
      </Typography>
    </Box>
  );

  if (pesquisaAtiva) {
    conteudoTabela = (
      <DataGrid
        autoHeight
        getRowHeight={() => 'auto'}
        rows={rowsExibidas}
        columns={columnsPadronizadas}
        loading={isLoadingTotal}
        localeText={dataGridPtBR}
        paginationMode={paginationMode}
        rowCount={totalLinhas}
        paginationModel={activePaginationModel}
        onPaginationModelChange={(newModel) => {
          handleActivePaginationChange(newModel, isLoadingTotal || rowsExibidas.length === 0);
        }}
        onRowClick={onRowClick ? (params) => onRowClick(params.row) : undefined}
        sx={{
          minHeight: { xs: 420, sm: minHeight },
          border: 'none',
          '& .MuiDataGrid-row': onRowClick ? { cursor: 'pointer' } : undefined,
          '--DataGrid-containerBackground': (theme: Theme) =>
            theme.palette.mode === 'dark' ? '#1b1d1e' : theme.palette.background.paper,
          '& .MuiDataGrid-columnHeaders, & .MuiDataGrid-container--top [role="row"], & .MuiDataGrid-columnHeader': {
            bgcolor: (theme: Theme) =>
              theme.palette.mode === 'dark' ? '#1b1d1e' : undefined,
          },
          '& .MuiDataGrid-withBorderColor': {
            borderColor: 'divider',
          },
          '& .MuiDataGrid-cell': {
            display: 'flex',
            alignItems: 'center',
            py: 1.25,
            whiteSpace: 'normal',
            wordBreak: 'break-word',
            lineHeight: 1.4,
          },
          '& .MuiDataGrid-cell--textCenter': {
            justifyContent: 'center',
          },
          '& .MuiDataGrid-cell--textRight': {
            justifyContent: 'flex-end',
          },
          '& .MuiDataGrid-virtualScroller': {
            overflowX: 'auto',
            overflowY: 'hidden',
            WebkitOverflowScrolling: 'touch',
          },
          '& .MuiTablePagination-toolbar': {
            paddingLeft: { xs: 1, sm: 2 },
            paddingRight: { xs: 1, sm: 2 },
            flexWrap: 'wrap',
            justifyContent: { xs: 'center', sm: 'flex-start' },
            rowGap: 1,
            py: { xs: 1, sm: 0 },
          },
          '& .MuiTablePagination-spacer': {
            flex: { xs: '0 0 0px', sm: '1 1 auto' },
            display: { xs: 'none', sm: 'block' },
            order: 2,
          },
          '& .MuiTablePagination-selectLabel': {
            order: 0,
            margin: 0,
            marginRight: 1,
          },
          '& .MuiTablePagination-input': {
            order: 1,
            marginRight: { xs: 1, sm: 2 },
          },
          '& .MuiTablePagination-displayedRows': {
            order: 3,
            marginRight: '5px',
          },
          '& .MuiTablePagination-actions': {
            order: 4,
          },
          ...sx,
        }}
        slotProps={{
          pagination: {
            labelRowsPerPage: 'Registros por página:',
            ActionsComponent: CustomPaginationActions,
          },
        }}
        initialState={{
          sorting: { sortModel: [{ field: 'id', sort: 'desc' }] },
        }}
        pageSizeOptions={pageSizeOptions}
        disableRowSelectionOnClick
      />
    );
  }

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }} elevation={1}>
      <Render podeExibir={showSearchBar}>
        <Box sx={{ p: { xs: 1.5, sm: 2 }, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, sm: tamanhoCampoBuscaSm, md: tamanhoCampoBuscaSm }}>
              <TextField
                fullWidth
                size="small"
                placeholder={searchPlaceholder}
                value={termoAtual}
                onChange={(e) => {
                  handleTextoChange(e.target.value);
                }}
                onKeyDown={handleKeyDown}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Grid>

            <Render podeExibir={extraFilters}>
              <Grid size={{ xs: 12, sm: 3, md: 3 }}>
                {extraFilters}
              </Grid>
            </Render>

            <Grid size={{ xs: 12, sm: 2, md: 2 }}>
              <Button
                fullWidth
                variant="contained"
                color="primary"
                startIcon={<SearchIcon />}
                onClick={handleExecutarPesquisa}
                sx={{ height: 40 }}
              >
                {LABEL_PESQUISAR}
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Render>

      {fetchUrl && queryIsError && (
        <Alerta severity={SeveridadeAlertaEnum.ERROR} sx={{ m: 2 }}>
          {obterMensagemErroApi(queryError, 'Erro ao carregar os registros da tabela.')}
        </Alerta>
      )}

      {conteudoTabela}
    </Paper>
  );
};

export default AppDataTable;
