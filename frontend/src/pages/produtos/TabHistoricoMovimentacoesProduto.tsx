import React from 'react';
import { Box, Button, Chip } from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import RemoveShoppingCartIcon from '@mui/icons-material/RemoveShoppingCart';
import { GridColDef } from '@mui/x-data-grid';
import { useNavigate } from 'react-router-dom';
import { CampoVisualizacao } from '../../components/common/CampoVisualizacao';
import { TipoMovimentacaoChip } from '../../components/common/TipoMovimentacaoChip';
import { AppDataTable } from '../../components/table/AppDataTable';
import { IdChip } from '../../components/table/IdChip';
import { criarColunaTexto } from '../../components/table/colunasTabela';
import { TipoMovimentacaoPecaEnum } from '../../enums/TipoMovimentacaoPecaEnum';
import { STORAGE_KEYS } from '../../constants/textos';
import { PecaMovimentacaoItem } from '../../types/peca';
import {
  formatarDataHoraBr,
  formatarMoeda,
  formatarQuantidade,
} from '../../utils/formatadores';

export interface TabHistoricoMovimentacoesProdutoProps {
  pecaId: string;
  estoqueAtual: number;
  ultimoCusto: number;
  unidadeNomeAtual: string;
  recarregarChave: number;
  onAbrirAdicionarEstoque: () => void;
  onAbrirSubtrairEstoque: () => void;
}

export const TabHistoricoMovimentacoesProduto: React.FC<TabHistoricoMovimentacoesProdutoProps> = ({
  pecaId,
  estoqueAtual,
  ultimoCusto,
  unidadeNomeAtual,
  recarregarChave,
  onAbrirAdicionarEstoque,
  onAbrirSubtrairEstoque,
}) => {
  const navigate = useNavigate();

  const colunasHistorico: GridColDef<PecaMovimentacaoItem>[] = [
    criarColunaTexto<PecaMovimentacaoItem>({
      field: 'dataMovimentacao',
      headerName: 'Data / Hora',
      flex: 1.1,
      minWidth: 115,
      valueGetter: (_, row) => formatarDataHoraBr(row.dataMovimentacao),
    }),
    {
      field: 'tipo',
      headerName: 'Movimentação',
      flex: 1,
      minWidth: 110,
      renderCell: (params) => (
        <TipoMovimentacaoChip
          tipo={params.row.tipo}
          descricao={params.row.tipoDescricao}
        />
      ),
    },
    criarColunaTexto<PecaMovimentacaoItem>({
      field: 'quantidade',
      headerName: 'Qtd',
      flex: 0.65,
      minWidth: 65,
      align: 'center',
      valueGetter: (_, row) => {
        const ehSaida =
          row.tipo === TipoMovimentacaoPecaEnum.SAIDA_VENDA ||
          row.tipo === TipoMovimentacaoPecaEnum.BAIXA_MANUAL;
        const sinal = ehSaida ? '-' : '+';
        return `${sinal}${formatarQuantidade(row.quantidade)}`;
      },
    }),
    criarColunaTexto<PecaMovimentacaoItem>({
      field: 'saldoPosterior',
      headerName: 'Saldo (Ant -> Novo)',
      flex: 1,
      minWidth: 110,
      align: 'center',
      valueGetter: (_, row) =>
        `${formatarQuantidade(row.saldoAnterior)} -> ${formatarQuantidade(row.saldoPosterior)}`,
    }),
    criarColunaTexto<PecaMovimentacaoItem>({
      field: 'precoCustoUnitario',
      headerName: 'Preço Pago Unit.',
      flex: 0.9,
      minWidth: 95,
      align: 'right',
      valueGetter: (_, row) => formatarMoeda(row.precoCustoUnitario),
    }),
    criarColunaTexto<PecaMovimentacaoItem>({
      field: 'valorTotal',
      headerName: 'Valor Total',
      flex: 0.85,
      minWidth: 90,
      align: 'right',
      valueGetter: (_, row) => formatarMoeda(row.valorTotal),
    }),
    {
      field: 'vendaId',
      headerName: 'Origem / Motivo',
      flex: 1.3,
      minWidth: 120,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => {
        if (params.row.vendaId) {
          return (
            <IdChip
              id={params.row.vendaId}
              to={`/vendas/visualizar/${params.row.vendaId}`}
              tooltip="Clique para visualizar a venda"
            />
          );
        }
        if (params.row.motivoBaixaNome) {
          return (
            <Chip
              label={params.row.motivoBaixaNome}
              size="small"
              color="error"
              variant="outlined"
              sx={{ maxWidth: '100%' }}
            />
          );
        }
        if (params.row.fornecedorNome) {
          return (
            <Chip
              label={params.row.fornecedorNome}
              size="small"
              color="primary"
              variant="outlined"
              onClick={() => {
                if (params.row.fornecedorId) {
                  navigate(`/fornecedores/visualizar/${params.row.fornecedorId}`);
                }
              }}
              sx={{ maxWidth: '100%', cursor: params.row.fornecedorId ? 'pointer' : 'default' }}
            />
          );
        }
        return '-';
      },
    },
    criarColunaTexto<PecaMovimentacaoItem>({
      field: 'observacao',
      headerName: 'Observação',
      flex: 1.5,
      minWidth: 130,
    }),
  ];

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          mb: 2,
        }}
      >
        <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
          <CampoVisualizacao
            label="Estoque Atual"
            valor={`${formatarQuantidade(estoqueAtual)} ${unidadeNomeAtual}`.trim()}
          />
          <CampoVisualizacao
            label="Último Custo Pago"
            valor={formatarMoeda(ultimoCusto)}
          />
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            color="error"
            startIcon={<RemoveShoppingCartIcon />}
            disabled={estoqueAtual <= 0}
            onClick={onAbrirSubtrairEstoque}
          >
            Subtrair Estoque
          </Button>
          <Button
            variant="contained"
            color="success"
            startIcon={<AddShoppingCartIcon />}
            onClick={onAbrirAdicionarEstoque}
          >
            Adicionar Estoque
          </Button>
        </Box>
      </Box>

      <AppDataTable
        fetchUrl={`/pecas/${pecaId}/movimentacoes`}
        storageKey={STORAGE_KEYS.PAGINACAO_MOVIMENTACOES_PECA}
        columns={colunasHistorico}
        showSearchBar={false}
        minHeight={360}
        reloadTrigger={recarregarChave}
      />
    </Box>
  );
};

export default TabHistoricoMovimentacoesProduto;
