import React, { useState } from 'react';
import { Box, Container, Typography, Chip, Paper, Stack } from '@mui/material';
import Grid from '@mui/material/Grid2';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import prateleiraLubrificantes from '../../imagens/site/delta_5_tratada.jpg';
import prateleiraFiltros from '../../imagens/site/delta_6_tratada.jpg';
import { BlocoRevelarScroll } from './BlocoRevelarScroll';
import { LightboxImagemSite, DadosLightboxImagem } from './LightboxImagemSite';
import {
  CATEGORIAS_PRODUTOS_DELTA,
  CORES_SITE,
  MARCAS_PARCEIRAS_DELTA,
} from './siteData';

const FOTOS_ESTOQUE: Array<
  DadosLightboxImagem & { legenda: string; aspectRatio: Record<string, string> | string }
> = [
  {
    imagem: prateleiraLubrificantes,
    titulo: 'Estante de lubrificantes, aditivos e fluidos',
    descricao:
      'Óleos sintéticos, semissintéticos, minerais e aditivos para radiador das principais marcas do mercado disponíveis para pronta aplicação.',
    legenda: 'Lubrificantes & Aditivos · Estoque na loja',
    aspectRatio: '16 / 9',
    filtroCss: 'contrast(1.03) saturate(1.05)',
  },
  {
    imagem: prateleiraFiltros,
    titulo: 'Filtros automotivos e linha complementar',
    descricao:
      'Filtros de óleo, ar, combustível e cabine Wega, Tecfil, Fram e Mann-Filter além de lubrificantes e spray automotivos.',
    legenda: 'Filtros Wega, Tecfil, Fram, Mann & Óleos',
    aspectRatio: { xs: '1 / 1', sm: '16 / 10' },
    filtroCss: 'contrast(1.03) saturate(1.05)',
  },
];

export const SecaoProdutosMarcas: React.FC = () => {
  const [fotoSelecionada, setFotoSelecionada] = useState<DadosLightboxImagem | null>(null);

  return (
    <Box
      id="produtos"
      sx={{
        borderTop: `1px solid ${CORES_SITE.BORDA_BRANCA_SUAVE}`,
        py: { xs: 7, md: 10 },
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center">
          <Grid size={{ xs: 12, md: 6 }}>
            <BlocoRevelarScroll>
              <Stack spacing={2.25}>
                {FOTOS_ESTOQUE.map((foto) => (
                  <Paper
                    key={foto.legenda}
                    elevation={0}
                    onClick={() => setFotoSelecionada(foto)}
                    sx={{
                      position: 'relative',
                      borderRadius: 3.5,
                      overflow: 'hidden',
                      cursor: 'pointer',
                      border: `2px solid ${CORES_SITE.BORDA_BRANCA_SUAVE}`,
                      boxShadow: '0 20px 44px rgba(8, 10, 40, 0.4)',
                      transition: 'transform 220ms ease, box-shadow 220ms ease, border-color 220ms ease',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        borderColor: CORES_SITE.BORDA_BRANCA_FORTE,
                        boxShadow: '0 24px 50px rgba(8, 10, 40, 0.5)',
                      },
                      '&:hover .img-estoque': {
                        transform: 'scale(1.03)',
                      },
                    }}
                  >
                    <Box
                      component="img"
                      src={foto.imagem}
                      alt={foto.titulo}
                      className="img-estoque"
                      sx={{
                        width: '100%',
                        aspectRatio: foto.aspectRatio,
                        objectFit: 'cover',
                        objectPosition: 'center center',
                        filter: foto.filtroCss,
                        display: 'block',
                        transition: 'transform 280ms ease',
                      }}
                    />

                    <Box
                      sx={{
                        px: 2,
                        py: 1.15,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1,
                        bgcolor: 'rgba(13, 15, 58, 0.92)',
                        borderTop: `1px solid ${CORES_SITE.BORDA_BRANCA_SUAVE}`,
                        color: '#ffffff',
                      }}
                    >
                      <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: 0.2 }}>
                        {foto.legenda}
                      </Typography>
                      <ZoomInIcon sx={{ fontSize: 17, opacity: 0.9 }} />
                    </Box>
                  </Paper>
                ))}
              </Stack>
            </BlocoRevelarScroll>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <BlocoRevelarScroll atrasoMs={120}>
              <Typography
                variant="overline"
                sx={{
                  color: CORES_SITE.TEXTO_CLARO_DESTAQUE,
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
                  color: '#ffffff',
                  fontSize: { xs: '1.85rem', md: '2.35rem' },
                  mt: 0.75,
                  mb: 2,
                }}
              >
                Lubrificantes e filtros das principais montadoras e marcas
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: CORES_SITE.TEXTO_CLARO_SUAVE, lineHeight: 1.7, mb: 3 }}
              >
                Estoque selecionado com lubrificantes 100% sintéticos, semissintéticos e filtros específicos para linhas Chevrolet, Fiat/Jeep, Ford, Volkswagen, Toyota, Honda, Hyundai e muito mais.
              </Typography>

              <Stack spacing={1.1} sx={{ mb: 3.5 }}>
                {CATEGORIAS_PRODUTOS_DELTA.map((categoria) => (
                  <Box key={categoria} sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                    <CheckCircleOutlineIcon
                      fontSize="small"
                      sx={{ color: CORES_SITE.VERDE_DESTAQUE_CLARO }}
                    />
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 600, color: '#ffffff' }}
                    >
                      {categoria}
                    </Typography>
                  </Box>
                ))}
              </Stack>

              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 800, color: CORES_SITE.TEXTO_CLARO_DESTAQUE, mb: 1.25 }}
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
                      bgcolor: CORES_SITE.FUNDO_ICONE_AZUL,
                      color: '#ffffff',
                      fontWeight: 700,
                      border: `1px solid ${CORES_SITE.BORDA_BRANCA_SUAVE}`,
                    }}
                  />
                ))}
              </Box>
            </BlocoRevelarScroll>
          </Grid>
        </Grid>
      </Container>

      <LightboxImagemSite dados={fotoSelecionada} onFechar={() => setFotoSelecionada(null)} />
    </Box>
  );
};

export default SecaoProdutosMarcas;
