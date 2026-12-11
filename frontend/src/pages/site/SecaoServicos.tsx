import React from 'react';
import { Box, Container, Typography, Card, CardContent } from '@mui/material';
import Grid from '@mui/material/Grid2';
import OilBarrelIcon from '@mui/icons-material/OilBarrel';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import BuildCircleIcon from '@mui/icons-material/BuildCircle';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import DirectionsCarFilledIcon from '@mui/icons-material/DirectionsCarFilled';
import { BlocoRevelarScroll } from './BlocoRevelarScroll';
import { CORES_SITE, SERVICOS_DELTA } from './siteData';

const ICONES_SERVICOS = [
  <OilBarrelIcon fontSize="medium" />,
  <FilterAltIcon fontSize="medium" />,
  <AutoAwesomeIcon fontSize="medium" />,
  <BuildCircleIcon fontSize="medium" />,
  <FactCheckIcon fontSize="medium" />,
  <DirectionsCarFilledIcon fontSize="medium" />,
];

export const SecaoServicos: React.FC = () => {
  return (
    <Box
      id="servicos"
      sx={{
        bgcolor: CORES_SITE.FUNDO_CLARO,
        py: { xs: 7, md: 10 },
      }}
    >
      <Container maxWidth="lg">
        <BlocoRevelarScroll>
          <Box sx={{ textAlign: 'center', maxWidth: 680, mx: 'auto', mb: 6 }}>
            <Typography
              variant="overline"
              sx={{
                color: CORES_SITE.AZUL_DELTA,
                fontWeight: 800,
                letterSpacing: 1.5,
                fontSize: '0.85rem',
              }}
            >
              NOSSOS SERVIÇOS
            </Typography>
            <Typography
              variant="h3"
              sx={{
                fontWeight: 800,
                color: CORES_SITE.TEXTO_PRINCIPAL,
                fontSize: { xs: '1.85rem', md: '2.45rem' },
                mt: 0.75,
                mb: 1.5,
              }}
            >
              Tudo o que seu veículo precisa na hora da troca de óleo
            </Typography>
            <Typography variant="body1" sx={{ color: CORES_SITE.TEXTO_SECUNDARIO }}>
              Execução cuidadosa, peças de procedência e registro completo da manutenção do seu carro.
            </Typography>
          </Box>
        </BlocoRevelarScroll>

        <Grid container spacing={3}>
          {SERVICOS_DELTA.map((servico, idx) => (
            <Grid key={servico.titulo} size={{ xs: 12, sm: 6, md: 4 }}>
              <BlocoRevelarScroll atrasoMs={(idx % 3) * 100} sx={{ height: '100%' }}>
                <Card
                  elevation={0}
                  sx={{
                    height: '100%',
                    borderRadius: 3,
                    bgcolor: CORES_SITE.FUNDO_BRANCO,
                    border: `1px solid ${CORES_SITE.BORDA_SUAVE}`,
                    transition: 'transform 220ms ease, box-shadow 220ms ease, border-color 220ms ease',
                    '&:hover': {
                      transform: 'translateY(-6px)',
                      borderColor: CORES_SITE.AZUL_DELTA,
                      boxShadow: '0 16px 36px rgba(41, 43, 141, 0.12)',
                    },
                  }}
                >
                  <CardContent sx={{ p: 3.25 }}>
                    <Box
                      sx={{
                        width: 50,
                        height: 50,
                        borderRadius: 2.5,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: CORES_SITE.AZUL_DELTA,
                        color: '#ffffff',
                        mb: 2.25,
                      }}
                    >
                      {ICONES_SERVICOS[idx % ICONES_SERVICOS.length]}
                    </Box>

                    <Typography
                      variant="h6"
                      sx={{ fontWeight: 800, color: CORES_SITE.TEXTO_PRINCIPAL, mb: 1 }}
                    >
                      {servico.titulo}
                    </Typography>

                    <Typography
                      variant="body2"
                      sx={{ color: CORES_SITE.TEXTO_SECUNDARIO, lineHeight: 1.65, mb: 2 }}
                    >
                      {servico.descricao}
                    </Typography>

                    <Typography
                      variant="caption"
                      sx={{
                        display: 'inline-block',
                        px: 1.25,
                        py: 0.45,
                        borderRadius: 1.5,
                        bgcolor: CORES_SITE.AZUL_ACENTO_SUAVE,
                        color: CORES_SITE.AZUL_DELTA,
                        fontWeight: 700,
                      }}
                    >
                      {servico.destaque}
                    </Typography>
                  </CardContent>
                </Card>
              </BlocoRevelarScroll>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
};

export default SecaoServicos;
