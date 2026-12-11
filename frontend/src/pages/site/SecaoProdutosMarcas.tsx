import React from 'react';
import { Box, Container, Typography, Chip, Paper, Stack } from '@mui/material';
import Grid from '@mui/material/Grid2';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import produtosLubrificantes from '../../imagens/site/produtos_lubrificantes.jpg';
import { BlocoRevelarScroll } from './BlocoRevelarScroll';
import {
  CATEGORIAS_PRODUTOS_DELTA,
  CORES_SITE,
  MARCAS_PARCEIRAS_DELTA,
} from './siteData';

export const SecaoProdutosMarcas: React.FC = () => {
  return (
    <Box
      id="produtos"
      sx={{
        bgcolor: CORES_SITE.FUNDO_BRANCO,
        py: { xs: 7, md: 10 },
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center">
          <Grid size={{ xs: 12, md: 6 }}>
            <BlocoRevelarScroll>
              <Paper
                elevation={0}
                sx={{
                  borderRadius: 4,
                  overflow: 'hidden',
                  border: `1px solid ${CORES_SITE.BORDA_SUAVE}`,
                  boxShadow: '0 22px 48px rgba(41, 43, 141, 0.14)',
                }}
              >
                <Box
                  component="img"
                  src={produtosLubrificantes}
                  alt="Lubrificantes e filtros disponíveis na Delta Lubrificantes"
                  sx={{
                    width: '100%',
                    height: { xs: 270, sm: 360, md: 420 },
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              </Paper>
            </BlocoRevelarScroll>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <BlocoRevelarScroll atrasoMs={120}>
              <Typography
                variant="overline"
                sx={{
                  color: CORES_SITE.AZUL_DELTA,
                  fontWeight: 800,
                  letterSpacing: 1.5,
                  fontSize: '0.85rem',
                }}
              >
                LINHA COMPLETA DE PRODUTOS
              </Typography>
              <Typography
                variant="h3"
                sx={{
                  fontWeight: 800,
                  color: CORES_SITE.TEXTO_PRINCIPAL,
                  fontSize: { xs: '1.85rem', md: '2.35rem' },
                  mt: 0.75,
                  mb: 2,
                }}
              >
                Lubrificantes e filtros das principais montadoras e marcas
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: CORES_SITE.TEXTO_SECUNDARIO, lineHeight: 1.7, mb: 3 }}
              >
                Estoque selecionado com lubrificantes 100% sintéticos, semissintéticos e filtros específicos para linhas Chevrolet, Fiat/Jeep, Ford, Volkswagen, Toyota, Honda, Hyundai e muito mais.
              </Typography>

              <Stack spacing={1.1} sx={{ mb: 3.5 }}>
                {CATEGORIAS_PRODUTOS_DELTA.map((categoria) => (
                  <Box key={categoria} sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                    <CheckCircleOutlineIcon
                      fontSize="small"
                      sx={{ color: CORES_SITE.AZUL_DELTA }}
                    />
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 600, color: CORES_SITE.TEXTO_PRINCIPAL }}
                    >
                      {categoria}
                    </Typography>
                  </Box>
                ))}
              </Stack>

              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 800, color: CORES_SITE.AZUL_DELTA, mb: 1.25 }}
              >
                Marcas disponíveis:
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {MARCAS_PARCEIRAS_DELTA.map((marca) => (
                  <Chip
                    key={marca}
                    label={marca}
                    size="small"
                    sx={{
                      bgcolor: CORES_SITE.AZUL_ACENTO_SUAVE,
                      color: CORES_SITE.AZUL_DELTA_ESCURO,
                      fontWeight: 700,
                      border: `1px solid ${CORES_SITE.BORDA_SUAVE}`,
                    }}
                  />
                ))}
              </Box>
            </BlocoRevelarScroll>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default SecaoProdutosMarcas;
