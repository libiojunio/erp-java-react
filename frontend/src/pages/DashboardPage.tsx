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
import BusinessIcon from '@mui/icons-material/Business';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Alerta } from '../components/common/Alerta';
import { SeveridadeAlertaEnum } from '../enums/SeveridadeAlertaEnum';
import { formatarEmpresaComCnpj, obterNomeExibicaoEmpresa } from '../utils/formatadores';

function extrairTotalElementos(dados: any, padrao = 0): number {
  if (dados && typeof dados.totalElements === 'number') {
    return dados.totalElements;
  }
  if (Array.isArray(dados)) {
    return dados.length;
  }
  if (dados && Array.isArray(dados.content)) {
    if (typeof dados.totalElements === 'number') {
      return dados.totalElements;
    }
    return dados.content.length;
  }
  return padrao;
}

export const DashboardPage: React.FC = () => {
  const { usuario, empresaAtiva, empresas } = useAuth();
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

  const { data: totalClientes = 0 } = useQuery({
    queryKey: ['clientes', 'total', empresaAtiva?.id],
    queryFn: async () => {
      if (!empresaAtiva) {
        return 0;
      }
      try {
        const response = await api.get('/clientes?size=1');
        return extrairTotalElementos(response.data?.dados, 0);
      } catch (err) {
        return 0;
      }
    },
    enabled: !!empresaAtiva,
  });

  const quantidadeEmpresasPadrao = empresas?.length || 1;
  const { data: totalEmpresas = quantidadeEmpresasPadrao } = useQuery({
    queryKey: ['empresas', 'total'],
    queryFn: async () => {
      try {
        const response = await api.get('/empresas?size=1');
        return extrairTotalElementos(response.data?.dados, quantidadeEmpresasPadrao);
      } catch (err) {
        return quantidadeEmpresasPadrao;
      }
    },
  });

  const labelEmpresaChip = formatarEmpresaComCnpj(empresaAtiva);

  let subtituloCardClientes = 'Delta Lubrificantes';
  if (empresaAtiva) {
    subtituloCardClientes = `Na empresa ${obterNomeExibicaoEmpresa(empresaAtiva)}`;
  }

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
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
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
                  Clientes Cadastrados
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {totalClientes}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {subtituloCardClientes}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card elevation={2}>
            <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
              <Box
                sx={{
                  p: 2,
                  bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'secondary.dark' : 'secondary.light'),
                  borderRadius: 2,
                  color: '#ffffff',
                  mr: 2,
                }}
              >
                <BusinessIcon fontSize="large" />
              </Box>
              <Box>
                <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 600 }}>
                  Empresas Habilitadas
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {totalEmpresas}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Delta Lubrificantes
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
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
      </Grid>
    </Box>
  );
};

export default DashboardPage;
