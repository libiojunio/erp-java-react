import React from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Chip,
  Paper,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import VerifiedIcon from '@mui/icons-material/Verified';
import SpeedIcon from '@mui/icons-material/Speed';
import OilBarrelIcon from '@mui/icons-material/OilBarrel';
import heroTrocaOleo from '../../imagens/site/hero_troca_oleo.jpg';
import logoDelta from '../../imagens/logo/logo_delta.png';
import { CORES_SITE, DADOS_CONTATO_DELTA } from './siteData';

export interface HeroSiteProps {
  onVerServicos: () => void;
  onVerMapa: () => void;
}

export const HeroSite: React.FC<HeroSiteProps> = ({ onVerServicos, onVerMapa }) => {
  return (
    <Box
      id="inicio-site"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        background: `linear-gradient(135deg, ${CORES_SITE.AZUL_DELTA_ESCURO} 0%, ${CORES_SITE.AZUL_DELTA} 56%, ${CORES_SITE.AZUL_DELTA_CLARO} 100%)`,
        color: '#ffffff',
        pt: { xs: 6, md: 9 },
        pb: { xs: 7, md: 10 },
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: -120,
          right: -120,
          width: 420,
          height: 420,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 70%)',
          pointerEvents: 'none',
        }}
      />

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center">
          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
              <Box
                component="img"
                src={logoDelta}
                alt="Logo Delta Lubrificantes"
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: 2,
                  border: '2px solid rgba(255,255,255,0.35)',
                  bgcolor: CORES_SITE.AZUL_DELTA,
                }}
              />
              <Chip
                icon={<LocationOnIcon sx={{ color: '#ffffff !important' }} />}
                label={DADOS_CONTATO_DELTA.enderecoLinha}
                clickable
                onClick={onVerMapa}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.14)',
                  color: '#ffffff',
                  fontWeight: 600,
                  border: '1px solid rgba(255,255,255,0.28)',
                  height: 'auto',
                  py: 0.6,
                  cursor: 'pointer',
                  transition: 'background-color 180ms ease, border-color 180ms ease',
                  '&:hover': {
                    bgcolor: 'rgba(255,255,255,0.24)',
                    borderColor: '#ffffff',
                  },
                  '& .MuiChip-label': { whiteSpace: 'normal' },
                }}
              />
            </Box>

            <Typography
              component="h1"
              variant="h2"
              sx={{
                fontWeight: 900,
                fontSize: { xs: '2.2rem', sm: '3rem', md: '3.35rem' },
                lineHeight: 1.08,
                letterSpacing: '-0.02em',
                mb: 2,
              }}
            >
              Delta Lubrificantes
              <Box
                component="span"
                sx={{
                  display: 'block',
                  color: '#D5DCFF',
                  fontWeight: 700,
                  fontSize: { xs: '1.35rem', sm: '1.75rem', md: '2rem' },
                  mt: 0.75,
                }}
              >
                Super troca de óleo
              </Box>
            </Typography>

            <Typography
              variant="h6"
              sx={{
                color: 'rgba(255,255,255,0.88)',
                fontWeight: 400,
                lineHeight: 1.6,
                fontSize: { xs: '1rem', sm: '1.12rem' },
                mb: 4,
              }}
            >
              Cuidamos do motor do seu carro com lubrificantes originais, filtros de linha premium,
              condicionadores de metais e atendimento rápido no bairro Dom Cabral, em Belo Horizonte.
            </Typography>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.75, mb: 4.5 }}>
              <Button
                component="a"
                href={DADOS_CONTATO_DELTA.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="contained"
                size="large"
                startIcon={<WhatsAppIcon />}
                sx={{
                  bgcolor: CORES_SITE.VERDE_WHATSAPP,
                  color: '#072411',
                  fontWeight: 800,
                  px: 3.25,
                  py: 1.5,
                  borderRadius: 2.5,
                  fontSize: '1rem',
                  boxShadow: '0 10px 26px rgba(37, 211, 102, 0.35)',
                  '&:hover': {
                    bgcolor: '#1ebe5b',
                  },
                }}
              >
                Orçamento no WhatsApp · {DADOS_CONTATO_DELTA.telefoneExibicao}
              </Button>

              <Button
                variant="outlined"
                size="large"
                endIcon={<ArrowDownwardIcon />}
                onClick={onVerServicos}
                sx={{
                  color: '#ffffff',
                  borderColor: 'rgba(255,255,255,0.55)',
                  fontWeight: 700,
                  px: 3,
                  py: 1.5,
                  borderRadius: 2.5,
                  '&:hover': {
                    borderColor: '#ffffff',
                    bgcolor: 'rgba(255,255,255,0.12)',
                  },
                }}
              >
                Conhecer Serviços
              </Button>
            </Box>

            <Grid container spacing={2}>
              {[
                { icone: <SpeedIcon fontSize="small" />, texto: 'Troca rápida sem enrolação' },
                { icone: <VerifiedIcon fontSize="small" />, texto: '15+ marcas de linha original' },
                { icone: <OilBarrelIcon fontSize="small" />, texto: 'Óleos sintéticos e filtros' },
              ].map((selo) => (
                <Grid key={selo.texto} size={{ xs: 12, sm: 4 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      bgcolor: 'rgba(255,255,255,0.1)',
                      px: 1.5,
                      py: 1,
                      borderRadius: 2,
                      border: '1px solid rgba(255,255,255,0.18)',
                    }}
                  >
                    {selo.icone}
                    <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>
                      {selo.texto}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ position: 'relative' }}>
              <Paper
                elevation={8}
                sx={{
                  borderRadius: 4,
                  overflow: 'hidden',
                  border: '3px solid rgba(255,255,255,0.28)',
                  boxShadow: '0 24px 60px rgba(10, 12, 54, 0.45)',
                }}
              >
                <Box
                  component="img"
                  src={heroTrocaOleo}
                  alt="Super troca de óleo na Delta Lubrificantes"
                  sx={{
                    width: '100%',
                    height: { xs: 280, sm: 370, md: 420 },
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              </Paper>

              <Paper
                elevation={6}
                sx={{
                  position: { xs: 'static', sm: 'absolute' },
                  bottom: -20,
                  left: 24,
                  mt: { xs: 2, sm: 0 },
                  px: 2.5,
                  py: 1.5,
                  borderRadius: 3,
                  bgcolor: '#ffffff',
                  color: CORES_SITE.TEXTO_PRINCIPAL,
                  borderLeft: `5px solid ${CORES_SITE.AZUL_DELTA}`,
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: CORES_SITE.AZUL_DELTA }}>
                  Atendimento Especializado em BH
                </Typography>
                <Typography variant="caption" sx={{ color: CORES_SITE.TEXTO_SECUNDARIO, fontWeight: 600 }}>
                  Óleo certo para motores flex, gasolina, turbo e diesel leve
                </Typography>
              </Paper>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default HeroSite;
