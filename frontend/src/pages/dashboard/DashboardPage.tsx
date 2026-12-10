import React, { useEffect, useState } from 'react';
import { Typography, Box, Chip } from '@mui/material';
import Grid from '@mui/material/Grid2';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import PointOfSaleIcon from '@mui/icons-material/PointOfSale';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { buscarResumoDashboard } from '../../services/dashboardService';
import { Alerta } from '../../components/common/Alerta';
import { CardIndicadorDashboard } from './CardIndicadorDashboard';
import { TabelaEstoqueAlteradoHoje } from './TabelaEstoqueAlteradoHoje';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import {
  formatarEmpresaComCnpj,
  obterNomeExibicaoEmpresa,
} from '../../utils/formatadores';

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

  const labelEmpresaChip = formatarEmpresaComCnpj(empresaAtiva);
  const nomeEmpresa = empresaAtiva ? obterNomeExibicaoEmpresa(empresaAtiva) : 'Delta Lubrificantes';
  const subtituloEmpresa = empresaAtiva ? `Na empresa ${nomeEmpresa}` : 'Delta Lubrificantes';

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
          <CardIndicadorDashboard
            titulo="Status da API"
            valor={backendStatus}
            subtitulo="Proxy /api configurado"
            icone={<CheckCircleIcon fontSize="large" />}
            corClaro={backendStatus === 'UP' ? 'success.light' : 'warning.light'}
            corEscuro={backendStatus === 'UP' ? 'success.dark' : 'warning.dark'}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <CardIndicadorDashboard
            titulo="Clientes Cadastrados Hoje"
            valor={resumo?.clientesCadastradosHoje ?? 0}
            subtitulo={subtituloEmpresa}
            icone={<PeopleAltIcon fontSize="large" />}
            corClaro="primary.main"
            corEscuro="primary.dark"
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <CardIndicadorDashboard
            titulo="Veículos Cadastrados Hoje"
            valor={resumo?.veiculosCadastradosHoje ?? 0}
            subtitulo={subtituloEmpresa}
            icone={<DirectionsCarIcon fontSize="large" />}
            corClaro="info.main"
            corEscuro="info.dark"
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <CardIndicadorDashboard
            titulo="Vendas Realizadas Hoje"
            valor={resumo?.vendasRealizadasHoje ?? 0}
            subtitulo="Vendas finalizadas hoje"
            icone={<PointOfSaleIcon fontSize="large" />}
            corClaro="success.main"
            corEscuro="success.dark"
          />
        </Grid>
      </Grid>

      <TabelaEstoqueAlteradoHoje
        itens={resumo?.itensEstoqueAlteradosHoje ?? []}
        loading={isLoadingResumo}
      />
    </Box>
  );
};

export default DashboardPage;
