import { Chip, ChipProps } from '@mui/material';
import { GridColDef, GridValidRowModel } from '@mui/x-data-grid';
import { IdChip } from './IdChip';
import { ChipDrawer } from './ChipDrawer';
import { SituacaoChip } from '../common/SituacaoChip';
import { TextoExpansivel } from '../common/TextoExpansivel';
import { LABEL_SITUACAO, TEXTO_PADRAO_VAZIO } from '../../constants/textos';
import { LARGURA_MINIMA_COLUNA_TABELA_PX } from '../../constants/estilos';

export interface CriarColunaIdOpcoes {
  rotaVisualizacao: (id: number | string) => string;
  tooltip?: string;
  novaAba?: boolean;
  flex?: number;
  minWidth?: number;
}

export function criarColunaId<T extends GridValidRowModel>({
  rotaVisualizacao,
  tooltip = 'Clique para visualizar detalhes do registro',
  novaAba = false,
  flex = 0.45,
  minWidth = LARGURA_MINIMA_COLUNA_TABELA_PX,
}: CriarColunaIdOpcoes): GridColDef<T> {
  return {
    field: 'id',
    headerName: 'ID',
    flex,
    minWidth,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params) => (
      <IdChip
        id={params.value}
        to={rotaVisualizacao(params.row.id)}
        novaAba={novaAba}
        tooltip={tooltip}
      />
    ),
  };
}

export interface CriarColunaTextoOpcoes<T extends GridValidRowModel> {
  field: string;
  headerName: string;
  flex?: number;
  minWidth?: number;
  maxCaracteres?: number;
  align?: 'left' | 'center' | 'right';
  headerAlign?: 'left' | 'center' | 'right';
  valueGetter?: GridColDef<T>['valueGetter'];
}

export function criarColunaTexto<T extends GridValidRowModel>({
  field,
  headerName,
  flex = 1,
  minWidth = LARGURA_MINIMA_COLUNA_TABELA_PX,
  maxCaracteres = 45,
  align = 'left',
  headerAlign,
  valueGetter,
}: CriarColunaTextoOpcoes<T>): GridColDef<T> {
  return {
    field,
    headerName,
    flex,
    minWidth,
    align,
    headerAlign: headerAlign || align,
    valueGetter,
    renderCell: (params) => (
      <TextoExpansivel
        texto={params.value}
        maxCaracteres={maxCaracteres}
        sx={{ textAlign: align }}
      />
    ),
  };
}

export interface CriarColunaChipOpcoes {
  field: string;
  headerName: string;
  flex?: number;
  minWidth?: number;
  obterCor?: (valor: any) => ChipProps['color'];
}

export function criarColunaChip<T extends GridValidRowModel>({
  field,
  headerName,
  flex = 0.65,
  minWidth = LARGURA_MINIMA_COLUNA_TABELA_PX,
  obterCor,
}: CriarColunaChipOpcoes): GridColDef<T> {
  return {
    field,
    headerName,
    flex,
    minWidth,
    renderCell: (params) => {
      let cor: ChipProps['color'] = 'default';
      if (obterCor) {
        cor = obterCor(params.value);
      }
      return (
        <Chip
          label={params.value || TEXTO_PADRAO_VAZIO}
          size="small"
          color={cor}
          variant="outlined"
          sx={{ fontWeight: 600 }}
        />
      );
    },
  };
}

export interface CriarColunaSituacaoOpcoes {
  field?: string;
  headerName?: string;
  flex?: number;
  minWidth?: number;
}

export function criarColunaSituacao<T extends GridValidRowModel>(
  opcoes: CriarColunaSituacaoOpcoes = {},
): GridColDef<T> {
  const {
    field = 'situacao',
    headerName = LABEL_SITUACAO,
    flex = 0.65,
    minWidth = LARGURA_MINIMA_COLUNA_TABELA_PX,
  } = opcoes;

  return {
    field,
    headerName,
    flex,
    minWidth,
    renderCell: (params) => (
      <SituacaoChip situacao={params.value} corInativo="error" />
    ),
  };
}

export interface CriarColunaListaOuDrawerOpcoes<T extends GridValidRowModel, TItem> {
  field: string;
  headerName: string;
  flex?: number;
  minWidth?: number;
  maxCaracteres?: number;
  labelChip?: string;
  tooltipChip?: string;
  obterItens: (row: T) => TItem[];
  obterTextoItemUnico: (item: TItem) => string;
  onAbrirDrawer: (row: T) => void;
}

export function criarColunaListaOuDrawer<T extends GridValidRowModel, TItem>({
  field,
  headerName,
  flex = 1.4,
  minWidth = LARGURA_MINIMA_COLUNA_TABELA_PX,
  maxCaracteres = 30,
  labelChip = 'Ver itens',
  tooltipChip,
  obterItens,
  obterTextoItemUnico,
  onAbrirDrawer,
}: CriarColunaListaOuDrawerOpcoes<T, TItem>): GridColDef<T> {
  return {
    field,
    headerName,
    flex,
    minWidth,
    renderCell: (params) => {
      const lista = obterItens(params.row) || [];
      if (lista.length === 0) {
        return <TextoExpansivel texto={null} />;
      }
      if (lista.length === 1) {
        return (
          <TextoExpansivel
            texto={obterTextoItemUnico(lista[0])}
            maxCaracteres={maxCaracteres}
          />
        );
      }
      return (
        <ChipDrawer
          label={labelChip}
          tooltip={tooltipChip}
          onClick={() => onAbrirDrawer(params.row)}
        />
      );
    },
  };
}
