import React from 'react';
import { Box, Button, Container, Paper, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import logoDelta from '../../imagens/logo/logo_delta.png';
import { CORES_SITE } from '../site/siteData';

export const PaginaNaoEncontradaPage: React.FC = () => {
  const navigate = useNavigate();
  const linkCompleto = window.location.href;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 6,
        px: 2,
        background: `linear-gradient(135deg, ${CORES_SITE.AZUL_DELTA_ESCURO} 0%, ${CORES_SITE.AZUL_DELTA} 56%, ${CORES_SITE.AZUL_DELTA_CLARO} 100%)`,
        color: '#ffffff',
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3.5, sm: 5 },
            borderRadius: 4,
            textAlign: 'center',
            bgcolor: CORES_SITE.FUNDO_CARD_AZUL,
            backdropFilter: 'blur(10px)',
            border: `1.5px solid ${CORES_SITE.BORDA_BRANCA_SUAVE}`,
            boxShadow: '0 24px 60px rgba(8, 10, 40, 0.45)',
            color: '#ffffff',
          }}
        >
          <Box
            component="img"
            src={logoDelta}
            alt="Delta Lubrificantes"
            sx={{
              width: 64,
              height: 64,
              borderRadius: 2,
              border: `2px solid ${CORES_SITE.BORDA_BRANCA_SUAVE}`,
              bgcolor: CORES_SITE.AZUL_DELTA,
              mb: 2.5,
            }}
          />

          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '3.5rem', sm: '4.5rem' },
              fontWeight: 900,
              lineHeight: 1,
              letterSpacing: '-0.03em',
              color: CORES_SITE.TEXTO_CLARO_DESTAQUE,
              mb: 1,
            }}
          >
            404
          </Typography>

          <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
            A página ou rota não foi encontrada.
          </Typography>

          <Box sx={{ mb: 3.5 }}>
            <Box
              component="code"
              sx={{
                display: 'inline-block',
                maxWidth: '100%',
                px: 1.5,
                py: 0.6,
                borderRadius: 1.5,
                bgcolor: 'rgba(255, 255, 255, 0.14)',
                border: `1px solid ${CORES_SITE.BORDA_BRANCA_SUAVE}`,
                color: '#ffffff',
                fontSize: '0.9rem',
                wordBreak: 'break-all',
              }}
            >
              {linkCompleto}
            </Box>
          </Box>

          <Button
            variant="contained"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(-1)}
            sx={{
              bgcolor: '#ffffff',
              color: CORES_SITE.AZUL_DELTA_ESCURO,
              fontWeight: 800,
              borderRadius: 2.5,
              px: 3,
              py: 1,
              '&:hover': {
                bgcolor: CORES_SITE.TEXTO_CLARO_DESTAQUE,
              },
            }}
          >
            Voltar
          </Button>
        </Paper>
      </Container>
    </Box>
  );
};

export default PaginaNaoEncontradaPage;
