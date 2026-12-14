import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  Chip,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import InstagramIcon from '@mui/icons-material/Instagram';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import postMotorAgradece from '../../imagens/site/delta_4.png';
import postOleoVelho from '../../imagens/site/delta_2.png';
import postClassicos from '../../imagens/site/delta_3_tratada.png';
import { BlocoRevelarScroll } from './BlocoRevelarScroll';
import { LightboxImagemSite, DadosLightboxImagem } from './LightboxImagemSite';
import { CORES_SITE, DADOS_CONTATO_DELTA } from './siteData';

interface ItemGaleriaInstagram {
  id: string;
  imagem: string;
  titulo: string;
  descricao: string;
  tag: string;
  fundoCarta: string;
  filtroCss: string;
}

const POSTS_INSTAGRAM: ItemGaleriaInstagram[] = [
  {
    id: 'motor-agradece',
    imagem: postMotorAgradece,
    titulo: 'Seu motor agradece a troca em dia',
    descricao:
      'Lubrificante novo garante proteção contra desgaste, melhor desempenho e menor consumo de combustível.',
    tag: 'Dica Delta',
    fundoCarta: '#111622',
    filtroCss: 'contrast(1.05) saturate(1.08)',
  },
  {
    id: 'oleo-velho-risco',
    imagem: postOleoVelho,
    titulo: 'Óleo vencido coloca o motor em risco',
    descricao:
      'Não espere passar da quilometragem: faça a revisão rápida na Av. Ver. Cícero Idelfonso, 65 - Dom Cabral.',
    tag: 'Prevenção',
    fundoCarta: '#F2F4F8',
    filtroCss: 'contrast(1.04) saturate(1.06)',
  },
  {
    id: 'classicos-lendas',
    imagem: postClassicos,
    titulo: 'Clássicos não envelhecem, viram lendas',
    descricao:
      'Cuidamos desde carros populares e utilitários até clássicos e colecionáveis com a viscosidade correta.',
    tag: 'Linha Completa',
    fundoCarta: '#2D3091',
    filtroCss: 'contrast(1.03) saturate(1.05)',
  },
];

export const SecaoGaleriaInstagram: React.FC = () => {
  const [postSelecionado, setPostSelecionado] = useState<DadosLightboxImagem | null>(null);

  return (
    <Box
      id="galeria"
      sx={{
        borderTop: `1px solid ${CORES_SITE.BORDA_BRANCA_SUAVE}`,
        py: { xs: 7, md: 10 },
      }}
    >
      <Container maxWidth="lg">
        <BlocoRevelarScroll>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: { xs: 'flex-start', md: 'flex-end' },
              justifyContent: 'space-between',
              gap: 2.5,
              mb: 5,
            }}
          >
            <Box sx={{ maxWidth: 660 }}>
              <Typography
                variant="overline"
                sx={{
                  color: CORES_SITE.VERMELHO_INSTAGRAM,
                  fontWeight: 800,
                  letterSpacing: 1.5,
                  fontSize: '0.85rem',
                }}
              >
                DIRETO DO NOSSO INSTAGRAM
              </Typography>
              <Typography
                variant="h3"
                sx={{
                  fontWeight: 800,
                  color: '#ffffff',
                  fontSize: { xs: '1.85rem', md: '2.35rem' },
                  mt: 0.75,
                  mb: 1,
                }}
              >
                Conteúdos e cuidados para o seu veículo
              </Typography>
              <Typography variant="body1" sx={{ color: CORES_SITE.TEXTO_CLARO_SUAVE }}>
                Dicas práticas sobre troca de óleo, conservação do motor e novidades da nossa loja no Dom Cabral.
              </Typography>
            </Box>

            <Button
              component="a"
              href={DADOS_CONTATO_DELTA.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="contained"
              size="large"
              startIcon={<InstagramIcon />}
              sx={{
                bgcolor: CORES_SITE.VERMELHO_INSTAGRAM,
                color: '#ffffff',
                fontWeight: 700,
                borderRadius: 2.5,
                px: 2.75,
                py: 1.2,
                whiteSpace: 'nowrap',
                boxShadow: '0 8px 22px rgba(228, 64, 95, 0.35)',
                '&:hover': {
                  bgcolor: CORES_SITE.VERMELHO_INSTAGRAM_HOVER,
                },
              }}
            >
              Seguir @deltalubrificantes
            </Button>
          </Box>
        </BlocoRevelarScroll>

        <Grid container spacing={3}>
          {POSTS_INSTAGRAM.map((post, idx) => (
            <Grid key={post.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <BlocoRevelarScroll atrasoMs={idx * 100} sx={{ height: '100%' }}>
                <Paper
                  elevation={0}
                  onClick={() => setPostSelecionado(post)}
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 3.5,
                    overflow: 'hidden',
                    cursor: 'pointer',
                    bgcolor: CORES_SITE.FUNDO_CARD_AZUL,
                    backdropFilter: 'blur(8px)',
                    border: `1px solid ${CORES_SITE.BORDA_BRANCA_SUAVE}`,
                    transition: 'transform 220ms ease, box-shadow 220ms ease, border-color 220ms ease',
                    '&:hover': {
                      transform: 'translateY(-6px)',
                      borderColor: CORES_SITE.BORDA_BRANCA_FORTE,
                      boxShadow: '0 20px 42px rgba(8, 10, 40, 0.45)',
                    },
                    '&:hover .img-post': {
                      transform: 'scale(1.03)',
                    },
                    '&:hover .zoom-pill': {
                      opacity: 1,
                    },
                  }}
                >
                  <Box
                    sx={{
                      position: 'relative',
                      width: '100%',
                      aspectRatio: '4 / 5',
                      bgcolor: post.fundoCarta,
                      borderBottom: `1px solid ${CORES_SITE.BORDA_BRANCA_SUAVE}`,
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      component="img"
                      src={post.imagem}
                      alt={post.titulo}
                      className="img-post"
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        display: 'block',
                        filter: post.filtroCss,
                        transition: 'transform 280ms ease',
                      }}
                    />

                    <Chip
                      icon={<ZoomInIcon sx={{ fontSize: 16, color: '#ffffff !important' }} />}
                      label={post.tag}
                      size="small"
                      className="zoom-pill"
                      sx={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        bgcolor: 'rgba(20, 23, 56, 0.82)',
                        color: '#ffffff',
                        fontWeight: 700,
                        border: `1px solid ${CORES_SITE.BORDA_BRANCA_SUAVE}`,
                        backdropFilter: 'blur(4px)',
                        opacity: { xs: 0.95, md: 0.88 },
                        transition: 'opacity 200ms ease',
                      }}
                    />
                  </Box>

                  <Box sx={{ p: 2.5, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: 800, color: '#ffffff', mb: 0.75 }}
                    >
                      {post.titulo}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ color: CORES_SITE.TEXTO_CLARO_SUAVE, lineHeight: 1.55 }}
                    >
                      {post.descricao}
                    </Typography>
                  </Box>
                </Paper>
              </BlocoRevelarScroll>
            </Grid>
          ))}
        </Grid>
      </Container>

      <LightboxImagemSite dados={postSelecionado} onFechar={() => setPostSelecionado(null)} />
    </Box>
  );
};

export default SecaoGaleriaInstagram;
