import React, { useState } from 'react';
import { Box, Button, Paper, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { GridColDef } from '@mui/x-data-grid';
import { useNavigate } from 'react-router-dom';
import { AppDataTable } from '../../components/table/AppDataTable';
import { IdChip } from '../../components/table/IdChip';
import { StatusVendaChip } from '../../components/common/StatusVendaChip';
import { criarColunaTexto } from '../../components/table/colunasTabela';
import { STORAGE_KEYS } from '../../constants/textos';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { useAuth } from '../../context/AuthContext';
import { Render } from '../../components/common/Render';
import { VendaListagemItem } from '../../types/venda';
import { formatarDataHoraBr, formatarMoeda } from '../../utils/formatadores';

interface TabVendasVeiculoProps {
  veiculoId: number | string;
  placa: string;
  onTotalChange?: (total: number) => void;
}

export const TabVendasVeiculo: React.FC<TabVendasVeiculoProps> = ({
  veiculoId,
  placa,
  onTotalChange,
}) => {
  const navigate = useNavigate();
  const { temPermissao } = useAuth();
  const podeCriarVenda = temPermissao(PermissaoEnum.VENDAS_ESCRITA);
  const [totalVendas, setTotalVendas] = useState<number>(0);

  const columns: GridColDef<VendaListagemItem>[] = [
    {
      field: 'id',
      headerName: 'Venda',
      flex: 0.55,
      minWidth: 75,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => {
        const dataFmt = formatarDataHoraBr(params.row.dataVenda);
        const tooltip = `Clique para abrir a venda #${params.row.id} – ${params.row.clienteNome || ''} – ${dataFmt}`;
        return (
          <IdChip
            id={params.row.id}
            to={`/vendas/visualizar/${params.row.id}`}
            novaAba
            tooltip={tooltip}
          />
        );
      },
    },
    criarColunaTexto<VendaListagemItem>({
      field: 'clienteNome',
      headerName: 'Cliente',
      flex: 1.7,
      minWidth: 140,
    }),
    criarColunaTexto<VendaListagemItem>({
      field: 'dataVenda',
      headerName: 'Data / Hora',
      flex: 1.05,
      minWidth: 120,
      align: 'center',
      valueGetter: (_, row) => formatarDataHoraBr(row.dataVenda),
    }),
    criarColunaTexto<VendaListagemItem>({
      field: 'pagamentoParcelamentoResumo',
      headerName: 'Pagamento',
      flex: 1.15,
      minWidth: 110,
    }),
    criarColunaTexto<VendaListagemItem>({
      field: 'valorTotal',
      headerName: 'Total',
      flex: 0.85,
      minWidth: 90,
      align: 'right',
      valueGetter: (_, row) => formatarMoeda(row.valorTotal),
    }),
    {
      field: 'status',
      headerName: 'Status',
      flex: 0.85,
      minWidth: 95,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => (
        <StatusVendaChip
          status={params.row.status}
          descricao={params.row.statusDescricao}
        />
      ),
    },
  ];

  return (
    <Box>
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          mb: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
          <Typography variant="body2" color="text.secondary">
            Placa: <strong style={{ color: 'inherit' }}>{placa || '-'}</strong>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Total de Vendas: <strong>{totalVendas}</strong>
          </Typography>
        </Box>

        <Render podeExibir={podeCriarVenda}>
          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            onClick={() => navigate(`/vendas/novo?veiculoId=${veiculoId}`)}
          >
            Nova Venda para este Veículo
          </Button>
        </Render>
      </Paper>

      <AppDataTable<VendaListagemItem>
        fetchUrl="/vendas"
        extraParams={{ veiculoId: Number(veiculoId) }}
        storageKey={STORAGE_KEYS.PAGINACAO_VENDAS_VEICULO}
        columns={columns}
        showSearchBar={false}
        minHeight={360}
        textoPadraoVazio="Nenhuma venda registrada para este veículo."
        onDataLoaded={(dados) => {
          const total = Number(dados?.totalElements ?? (Array.isArray(dados?.content) ? dados.content.length : 0));
          setTotalVendas(total);
          onTotalChange?.(total);
        }}
        onRowClick={(row) => window.open(`/vendas/visualizar/${row.id}`, '_blank', 'noopener,noreferrer')}
      />
    </Box>
  );
};

export default TabVendasVeiculo;
