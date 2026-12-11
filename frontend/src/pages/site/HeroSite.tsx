import React, { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Chip,
  Paper,
  IconButton,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import VerifiedIcon from '@mui/icons-material/Verified';
import SpeedIcon from '@mui/icons-material/Speed';
import OilBarrelIcon from '@mui/icons-material/OilBarrel';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import heroCompassPrata from '../../imagens/site/delta_7_tratada.jpg';
import heroCompassPreto from '../../imagens/site/delta_8_tratada.jpg';
import heroCivicBranco from '../../imagens/site/delta_9_tratada.jpg';
import logoDelta from '../../imagens/logo/logo_delta.png';
import { CORES_SITE, DADOS_CONTATO_DELTA } from './siteData';

const FOTOS_HERO = [
  {
    src: heroCompassPrata,
    alt: 'Super troca de óleo em SUV no box da Delta Lubrificantes',
    legenda: 'Atendimento no box · Linha SUV e utilitários',
  },
  {
    src: heroCivicBranco,
    alt: 'Revisão e troca de óleo em sedan na Delta Lubrificantes',
    legenda: 'Troca completa · Óleos sintéticos e filtros',
  },
  {
    src: heroCompassPreto,
    alt: 'Manutenção preventiva no motor na Delta Lubrificantes',
    legenda: 'Especificação original para cada motor',
  },
];

export interface HeroSiteProps {
  onVerServicos: () => void;
  onVerMapa: () => void;
}

export const HeroSite: React.FC<HeroSiteProps> = ({ onVerServicos, onVerMapa }) => {
  const [indiceFoto, setIndiceFoto] = useState(0);
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    if (pausado) return;
    const timer = window.setInterval(() => {
      setIndiceFoto((prev) => (prev + 1) % FOTOS_HERO.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [pausado]);

  const irParaAnterior = () => {
    setIndiceFoto((prev) => (prev - 1 + FOTOS_HERO.length) % FOTOS_HERO.length);
  };

  const irParaProxima = () => {
    setIndiceFoto((prev) => (prev + 1) % FOTOS_HERO.length);
  };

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
            <Box
              sx={{ position: 'relative' }}
              onMouseEnter={() => setPausado(true)}
              onMouseLeave={() => setPausado(false)}
            >
              <Paper
                elevation={8}
                sx={{
                  position: 'relative',
                  borderRadius: 4,
                  overflow: 'hidden',
                  border: '3px solid rgba(255,255,255,0.28)',
                  boxShadow: '0 24px 60px rgba(10, 12, 54, 0.45)',
                  height: { xs: 290, sm: 380, md: 430 },
                  bgcolor: CORES_SITE.AZUL_DELTA_ESCURO,
                }}
              >
                {FOTOS_HERO.map((foto, idx) => (
                  <Box
                    key={foto.alt}
                    component="img"
                    src={foto.src}
                    alt={foto.alt}
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center center',
                      filter: 'contrast(1.03) saturate(1.05)',
                      opacity: idx === indiceFoto ? 1 : 0,
                      transition: 'opacity 550ms ease',
                      pointerEvents: idx === indiceFoto ? 'auto' : 'none',
                    }}
                  />
                ))}

                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(180deg, rgba(17, 19, 64, 0.36) 0%, rgba(17, 19, 64, 0) 35%, rgba(17, 19, 64, 0.25) 100%)',
                    pointerEvents: 'none',
                  }}
                />

                <Box
                  sx={{
                    position: 'absolute',
                    top: 14,
                    left: 14,
                    right: 14,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    zIndex: 2,
                  }}
                >
                  <Chip
                    label={FOTOS_HERO[indiceFoto].legenda}
                    size="small"
                    sx={{
                      bgcolor: 'rgba(17, 19, 64, 0.78)',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      backdropFilter: 'blur(6px)',
                      border: '1px solid rgba(255,255,255,0.22)',
                    }}
                  />

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    {FOTOS_HERO.map((foto, idx) => (
                      <Box
                        key={foto.legenda}
                        component="button"
                        type="button"
                        aria-label={`Mostrar foto ${idx + 1}`}
                        onClick={() => setIndiceFoto(idx)}
                        sx={{
                          width: idx === indiceFoto ? 22 : 8,
                          height: 8,
                          p: 0,
                          border: 'none',
                          borderRadius: 4,
                          cursor: 'pointer',
                          bgcolor: idx === indiceFoto ? '#ffffff' : 'rgba(255,255,255,0.48)',
                          transition: 'all 220ms ease',
                        }}
                      />
                    ))}
                  </Box>
                </Box>

                <IconButton
                  aria-label="Foto anterior"
                  onClick={irParaAnterior}
                  size="small"
                  sx={{
                    position: 'absolute',
                    left: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 2,
                    bgcolor: 'rgba(17, 19, 64, 0.62)',
                    color: '#ffffff',
                    '&:hover': { bgcolor: 'rgba(17, 19, 64, 0.88)' },
                  }}
                >
                  <ChevronLeftIcon />
                </IconButton>

                <IconButton
                  aria-label="Próxima foto"
                  onClick={irParaProxima}
                  size="small"
                  sx={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 2,
                    bgcolor: 'rgba(17, 19, 64, 0.62)',
                    color: '#ffffff',
                    '&:hover': { bgcolor: 'rgba(17, 19, 64, 0.88)' },
                  }}
                >
                  <ChevronRightIcon />
                </IconButton>
              </Paper>

              <Paper
                elevation={6}
                sx={{
                  position: { xs: 'static', sm: 'absolute' },
                  bottom: -20,
                  left: 24,
                  zIndex: 3,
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
