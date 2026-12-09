import React, { useEffect, useState } from 'react';
import {
  Typography,
  Box,
  Card,
  CardContent,
  Chip,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import PointOfSaleIcon from '@mui/icons-material/PointOfSale';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import { GridColDef } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { buscarResumoDashboard } from '../services/dashboardService';
import { DashboardItemEstoque } from '../types/dashboard';
import { TipoMovimentacaoPecaEnum } from '../enums/TipoMovimentacaoPecaEnum';
import { Alerta } from '../components/common/Alerta';
import { AppDataTable } from '../components/table/AppDataTable';
import { criarColunaId, criarColunaTexto } from '../components/table/colunasTabela';
import { SeveridadeAlertaEnum } from '../enums/SeveridadeAlertaEnum';
import { STORAGE_KEYS } from '../constants/textos';
import {
  formatarDataHoraBr,
  formatarEmpresaComCnpj,
  formatarQuantidade,
  obterNomeExibicaoEmpresa,
} from '../utils/formatadores';

export const DashboardPage: React.FC = () => {
  const { usuario, empresaAtiva } = useAuth();
  const [backendStatus, setBackendStatus] = useState<'UP' | 'DOWN' | 'CHECKING'>('CHECKING');

  useEffect(() => {
    api.get('/status')
      .then(() => {
        setBackendStatus('UP');
      })
      .catch(() => {
        setBackendStatus('DOWN');
      });
  }, []);

  const { data: resumo, isLoading: isLoadingResumo } = useQuery({
    queryKey: ['dashboard', 'resumo', empresaAtiva?.id],
    queryFn: buscarResumoDashboard,
    enabled: !!empresaAtiva,
  });

  const clientesHoje = resumo?.clientesCadastradosHoje ?? 0;
  const veiculosHoje = resumo?.veiculosCadastradosHoje ?? 0;
  const vendasHoje = resumo?.vendasRealizadasHoje ?? 0;
  const itensEstoqueHoje = resumo?.itensEstoqueAlteradosHoje ?? [];

  const labelEmpresaChip = formatarEmpresaComCnpj(empresaAtiva);
  const nomeEmpresa = empresaAtiva ? obterNomeExibicaoEmpresa(empresaAtiva) : 'Delta Lubrificantes';
  const subtituloEmpresa = empresaAtiva ? `Na empresa ${nomeEmpresa}` : 'Delta Lubrificantes';

  let corStatusIcone = 'warning.light';
  if (backendStatus === 'UP') {
    corStatusIcone = 'success.light';
  }

  let alertaStatusApi: React.ReactNode = null;
  if (backendStatus === 'DOWN') {
    alertaStatusApi = (
      <Alerta severity={SeveridadeAlertaEnum.WARNING} sx={{ mb: 3 }}>
        O backend Spring Boot (porta 8080) ainda não está em execução. O frontend está utilizando dados locais de inicialização.
      </Alerta>
    );
  } else if (backendStatus === 'UP') {
    alertaStatusApi = (
      <Alerta severity={SeveridadeAlertaEnum.SUCCESS} sx={{ mb: 3 }}>
        Conexão com a API Spring Boot estabelecida com sucesso!
      </Alerta>
    );
  }

  const colunasEstoqueHoje: GridColDef<DashboardItemEstoque>[] = [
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
      renderCell: (params) => {
        let cor: 'success' | 'warning' | 'error' | 'info' = 'info';
        if (params.row.ultimaMovimentacaoTipo === TipoMovimentacaoPecaEnum.ENTRADA) {
          cor = 'success';
        } else if (params.row.ultimaMovimentacaoTipo === TipoMovimentacaoPecaEnum.SAIDA_VENDA) {
          cor = 'warning';
        } else if (params.row.ultimaMovimentacaoTipo === TipoMovimentacaoPecaEnum.BAIXA_MANUAL) {
          cor = 'error';
        }
        return (
          <Chip
            label={params.row.ultimaMovimentacaoTipoDescricao || params.row.ultimaMovimentacaoTipo}
            size="small"
            color={cor}
            variant="outlined"
            sx={{ fontWeight: 600 }}
          />
        );
      },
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
    itensEstoqueHoje.length === 1 ? '1 item alterado' : `${itensEstoqueHoje.length} itens alterados`;

  return (
    <Box>
      <Box sx={{ mb: { xs: 2.5, sm: 4 } }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, fontSize: { xs: '1.5rem', sm: '2.125rem' } }}>
          Painel de Controle
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Bem-vindo, <strong>{usuario?.nome}</strong>. Você está operando na empresa:{' '}
          <Chip
            label={labelEmpresaChip}
            color="primary"
            variant="outlined"
            size="small"
            sx={{ fontWeight: 600, maxWidth: '100%', mt: { xs: 0.5, sm: 0 } }}
          />
        </Typography>
      </Box>

      {alertaStatusApi}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Card elevation={2}>
            <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
              <Box
                sx={{
                  p: 2,
                  bgcolor: (theme) => {
                    if (theme.palette.mode === 'dark') {
                      return backendStatus === 'UP' ? 'success.dark' : 'warning.dark';
                    }
                    return corStatusIcone;
                  },
                  borderRadius: 2,
                  color: '#ffffff',
                  mr: 2,
                }}
              >
                <CheckCircleIcon fontSize="large" />
              </Box>
              <Box>
                <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 600 }}>
                  Status da API
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {backendStatus}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Proxy /api configurado
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Card elevation={2}>
            <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
              <Box
                sx={{
                  p: 2,
                  bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'primary.dark' : 'primary.main'),
                  borderRadius: 2,
                  color: '#ffffff',
                  mr: 2,
                }}
              >
                <PeopleAltIcon fontSize="large" />
              </Box>
              <Box>
                <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 600 }}>
                  Clientes Cadastrados Hoje
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {clientesHoje}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {subtituloEmpresa}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Card elevation={2}>
            <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
              <Box
                sx={{
                  p: 2,
                  bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'info.dark' : 'info.main'),
                  borderRadius: 2,
                  color: '#ffffff',
                  mr: 2,
                }}
              >
                <DirectionsCarIcon fontSize="large" />
              </Box>
              <Box>
                <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 600 }}>
                  Veículos Cadastrados Hoje
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {veiculosHoje}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {subtituloEmpresa}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Card elevation={2}>
            <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
              <Box
                sx={{
                  p: 2,
                  bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'success.dark' : 'success.main'),
                  borderRadius: 2,
                  color: '#ffffff',
                  mr: 2,
                }}
              >
                <PointOfSaleIcon fontSize="large" />
              </Box>
              <Box>
                <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 600 }}>
                  Vendas Realizadas Hoje
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {vendasHoje}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Vendas finalizadas hoje
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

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
            color={itensEstoqueHoje.length > 0 ? 'primary' : 'default'}
            variant="outlined"
            sx={{ fontWeight: 600 }}
          />
        </Box>

        <AppDataTable<DashboardItemEstoque>
          rows={itensEstoqueHoje}
          columns={colunasEstoqueHoje}
          loading={isLoadingResumo}
          paginationMode="client"
          storageKey={STORAGE_KEYS.PAGINACAO_DASHBOARD_ESTOQUE}
          searchPlaceholder="Pesquisar por código, produto ou movimentação..."
          minHeight={360}
          onRowClick={(row) => window.open(`/produtos/visualizar/${row.id}`, '_blank', 'noopener,noreferrer')}
        />
      </Box>
    </Box>
  );
};

export default DashboardPage;
