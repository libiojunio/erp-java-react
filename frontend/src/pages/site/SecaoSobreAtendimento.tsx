import React from 'react';
import { Box, Container, Typography, Paper, Button } from '@mui/material';
import Grid from '@mui/material/Grid2';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import fachadaDeltaReal from '../../imagens/site/delta_1_tratada.jpg';
import { BlocoRevelarScroll } from './BlocoRevelarScroll';
import {
  CORES_SITE,
  DADOS_CONTATO_DELTA,
  DIFERENCIAIS_DELTA,
} from './siteData';

export const SecaoSobreAtendimento: React.FC = () => {
  return (
    <Box
      id="sobre"
      sx={{
        bgcolor: CORES_SITE.FUNDO_CLARO,
        py: { xs: 7, md: 10 },
      }}
    >
      <Container maxWidth="lg">
        <Grid
          container
          spacing={{ xs: 4, md: 6 }}
          alignItems="center"
          direction={{ xs: 'column-reverse', md: 'row' }}
        >
          <Grid size={{ xs: 12, md: 6 }}>
            <BlocoRevelarScroll>
              <Typography
                variant="overline"
                sx={{
                  color: CORES_SITE.AZUL_DELTA,
                  fontWeight: 800,
                  letterSpacing: 1.5,
                  fontSize: '0.85rem',
                }}
              >
                ATENDIMENTO HUMANIZADO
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
                Por que escolher a Delta Lubrificantes?
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: CORES_SITE.TEXTO_SECUNDARIO, lineHeight: 1.7, mb: 3 }}
              >
                Mais do que uma troca de óleo rápida, entregamos confiança em cada revisão. Nossa equipe orienta você na frente do veículo, explicando exatamente o que está sendo aplicado.
              </Typography>

              <Grid container spacing={2} sx={{ mb: 3.5 }}>
                {DIFERENCIAIS_DELTA.map((item) => (
                  <Grid key={item.titulo} size={{ xs: 12, sm: 6 }}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        height: '100%',
                        borderRadius: 2.5,
                        bgcolor: CORES_SITE.FUNDO_BRANCO,
                        border: `1px solid ${CORES_SITE.BORDA_SUAVE}`,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                        <VerifiedUserIcon fontSize="small" sx={{ color: CORES_SITE.AZUL_DELTA }} />
                        <Typography
                          variant="subtitle2"
                          sx={{ fontWeight: 800, color: CORES_SITE.TEXTO_PRINCIPAL }}
                        >
                          {item.titulo}
                        </Typography>
                      </Box>
                      <Typography
                        variant="caption"
                        sx={{ color: CORES_SITE.TEXTO_SECUNDARIO, lineHeight: 1.5, display: 'block' }}
                      >
                        {item.descricao}
                      </Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>

              <Button
                component="a"
                href={DADOS_CONTATO_DELTA.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="contained"
                size="large"
                startIcon={<WhatsAppIcon />}
                sx={{
                  bgcolor: CORES_SITE.AZUL_DELTA,
                  color: '#ffffff',
                  fontWeight: 700,
                  px: 3,
                  py: 1.35,
                  borderRadius: 2.5,
                  '&:hover': {
                    bgcolor: CORES_SITE.AZUL_DELTA_ESCURO,
                  },
                }}
              >
                Falar com um especialista agora
              </Button>
            </BlocoRevelarScroll>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <BlocoRevelarScroll atrasoMs={120}>
              <Paper
                elevation={0}
                sx={{
                  borderRadius: 4,
                  overflow: 'hidden',
                  border: `1px solid ${CORES_SITE.BORDA_SUAVE}`,
                  boxShadow: '0 22px 48px rgba(41, 43, 141, 0.14)',
                  bgcolor: CORES_SITE.FUNDO_BRANCO,
                }}
              >
                <Box
                  component="img"
                  src={fachadaDeltaReal}
                  alt="Fachada da Delta Lubrificantes no Bairro Dom Cabral em Belo Horizonte"
                  sx={{
                    width: '100%',
                    aspectRatio: { xs: '1 / 1', sm: '10 / 9' },
                    maxHeight: { xs: 380, sm: 450, md: 480 },
                    objectFit: 'cover',
                    objectPosition: 'center top',
                    filter: 'contrast(1.04) saturate(1.06)',
                    display: 'block',
                  }}
                />
                <Box
                  sx={{
                    px: 2.25,
                    py: 1.35,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    bgcolor: CORES_SITE.AZUL_DELTA,
                    color: '#ffffff',
                  }}
                >
                  <LocationOnIcon fontSize="small" />
                  <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: 0.2 }}>
                    Nossa loja · {DADOS_CONTATO_DELTA.enderecoLinha}
                  </Typography>
                </Box>
              </Paper>
            </BlocoRevelarScroll>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default SecaoSobreAtendimento;
