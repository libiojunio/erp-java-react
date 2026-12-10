import React from 'react';
import { Box, Chip, Typography } from '@mui/material';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import { GridColDef } from '@mui/x-data-grid';
import { AppDataTable } from '../../components/table/AppDataTable';
import { criarColunaId, criarColunaTexto } from '../../components/table/colunasTabela';
import { TipoMovimentacaoChip } from '../../components/common/TipoMovimentacaoChip';
import { DashboardItemEstoque } from '../../types/dashboard';
import { STORAGE_KEYS } from '../../constants/textos';
import { formatarDataHoraBr, formatarQuantidade } from '../../utils/formatadores';

export interface TabelaEstoqueAlteradoHojeProps {
  itens: DashboardItemEstoque[];
  loading: boolean;
}

export const TabelaEstoqueAlteradoHoje: React.FC<TabelaEstoqueAlteradoHojeProps> = ({
  itens,
  loading,
}) => {
  const colunas: GridColDef<DashboardItemEstoque>[] = [
    criarColunaId<DashboardItemEstoque>({
      rotaVisualizacao: (id) => `/produtos/visualizar/${id}`,
      tooltip: 'Clique para visualizar o produto em nova aba',
      novaAba: true,
      flex: 0.45,
      minWidth: 65,
    }),
    criarColunaTexto<DashboardItemEstoque>({
      field: 'codigo',
      headerName: 'Código / SKU',
      flex: 0.75,
      minWidth: 95,
    }),
    criarColunaTexto<DashboardItemEstoque>({
      field: 'nome',
      headerName: 'Produto',
      flex: 1.5,
      minWidth: 150,
    }),
    {
      field: 'ultimaMovimentacaoTipo',
      headerName: 'Última Movimentação',
      flex: 1.05,
      minWidth: 130,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => (
        <TipoMovimentacaoChip
          tipo={params.row.ultimaMovimentacaoTipo}
          descricao={params.row.ultimaMovimentacaoTipoDescricao}
        />
      ),
    },
    criarColunaTexto<DashboardItemEstoque>({
      field: 'quantidadeMovimentacoes',
      headerName: 'Mov. Hoje',
      flex: 0.65,
      minWidth: 80,
      align: 'center',
    }),
    {
      field: 'variacaoHoje',
      headerName: 'Variação Hoje',
      flex: 0.85,
      minWidth: 100,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => {
        const valor = Number(params.row.variacaoHoje ?? 0);
        const unidade = params.row.unidadeMedidaNome ? ` ${params.row.unidadeMedidaNome}` : '';
        let prefixo = '';
        let corTexto = 'text.secondary';
        if (valor > 0) {
          prefixo = '+';
          corTexto = 'success.main';
        } else if (valor < 0) {
          corTexto = 'error.main';
        }
        return (
          <Typography variant="body2" sx={{ fontWeight: 700, color: corTexto }}>
            {`${prefixo}${formatarQuantidade(valor)}${unidade}`}
          </Typography>
        );
      },
    },
    criarColunaTexto<DashboardItemEstoque>({
      field: 'saldoInicialDia',
      headerName: 'Saldo (Início -> Atual)',
      flex: 1.05,
      minWidth: 125,
      align: 'center',
      valueGetter: (_, row) =>
        `${formatarQuantidade(row.saldoInicialDia)} -> ${formatarQuantidade(row.estoqueAtual)}`,
    }),
    criarColunaTexto<DashboardItemEstoque>({
      field: 'estoqueAtual',
      headerName: 'Estoque Atual',
      flex: 0.85,
      minWidth: 95,
      align: 'right',
      valueGetter: (_, row) => {
        const unidade = row.unidadeMedidaNome ? ` ${row.unidadeMedidaNome}` : '';
        return `${formatarQuantidade(row.estoqueAtual)}${unidade}`;
      },
    }),
    criarColunaTexto<DashboardItemEstoque>({
      field: 'ultimaMovimentacaoEm',
      headerName: 'Última Alteração',
      flex: 1.05,
      minWidth: 120,
      align: 'center',
      valueGetter: (_, row) => formatarDataHoraBr(row.ultimaMovimentacaoEm),
    }),
  ];

  const totalItensChip =
    itens.length === 1 ? '1 item alterado' : `${itens.length} itens alterados`;

  return (
    <Box sx={{ mt: 4 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
          mb: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Inventory2OutlinedIcon color="primary" />
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
              Itens no Estoque Alterados Hoje
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Produtos que tiveram movimentação de estoque na data de hoje
            </Typography>
          </Box>
        </Box>
        <Chip
          label={totalItensChip}
          size="small"
          color={itens.length > 0 ? 'primary' : 'default'}
          variant="outlined"
          sx={{ fontWeight: 600 }}
        />
      </Box>

      <AppDataTable<DashboardItemEstoque>
        rows={itens}
        columns={colunas}
        loading={loading}
        paginationMode="client"
        storageKey={STORAGE_KEYS.PAGINACAO_DASHBOARD_ESTOQUE}
        searchPlaceholder="Pesquisar por código, produto ou movimentação..."
        minHeight={360}
        onRowClick={(row) => window.open(`/produtos/visualizar/${row.id}`, '_blank', 'noopener,noreferrer')}
      />
    </Box>
  );
};

export default TabelaEstoqueAlteradoHoje;
