import React from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  Divider,
  Stack,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import InstagramIcon from '@mui/icons-material/Instagram';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import DirectionsIcon from '@mui/icons-material/Directions';
import logoDelta from '../../imagens/logo/logo_delta.png';
import { BlocoRevelarScroll } from './BlocoRevelarScroll';
import { CORES_SITE, DADOS_CONTATO_DELTA } from './siteData';

export const SecaoContatoMapa: React.FC = () => {
  return (
    <>
      <Box
        id="contato"
        sx={{
          bgcolor: CORES_SITE.FUNDO_FAIXA_ESCURA,
          borderTop: `1px solid ${CORES_SITE.BORDA_BRANCA_SUAVE}`,
          py: { xs: 7, md: 10 },
        }}
      >
        <Container maxWidth="lg">
          <BlocoRevelarScroll>
            <Paper
              elevation={0}
              sx={{
                borderRadius: 4,
                overflow: 'hidden',
                bgcolor: CORES_SITE.FUNDO_CARD_AZUL,
                backdropFilter: 'blur(8px)',
                border: `1.5px solid ${CORES_SITE.BORDA_BRANCA_SUAVE}`,
                color: '#ffffff',
                boxShadow: '0 24px 60px rgba(8, 10, 40, 0.45)',
              }}
            >
              <Grid container>
                <Grid size={{ xs: 12, md: 6 }} sx={{ p: { xs: 3.5, sm: 5 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                    <Box
                      component="img"
                      src={logoDelta}
                      alt={DADOS_CONTATO_DELTA.nomeEmpresa}
                      sx={{
                        width: 64,
                        height: 64,
                        borderRadius: 2,
                        border: '2px solid rgba(255,255,255,0.4)',
                        bgcolor: CORES_SITE.AZUL_DELTA,
                      }}
                    />
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 900, lineHeight: 1.1 }}>
                        {DADOS_CONTATO_DELTA.nomeEmpresa}
                      </Typography>
                      <Typography variant="subtitle1" sx={{ color: '#D5DCFF', fontWeight: 700 }}>
                        {DADOS_CONTATO_DELTA.slogan}
                      </Typography>
                    </Box>
                  </Box>

                  <Stack spacing={1.5} sx={{ mb: 4 }}>
                    <Box
                      component="a"
                      href={DADOS_CONTATO_DELTA.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 1.5,
                        p: 1.25,
                        mx: -1.25,
                        borderRadius: 2,
                        color: '#ffffff',
                        textDecoration: 'none',
                        transition: 'background-color 180ms ease',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
                      }}
                    >
                      <WhatsAppIcon sx={{ color: CORES_SITE.VERDE_WHATSAPP, mt: 0.25 }} />
                      <Box>
                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.75)', display: 'block' }}>
                          WhatsApp / Telefone (clique para conversar)
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 800 }}>
                          {DADOS_CONTATO_DELTA.telefoneExibicao}
                        </Typography>
                      </Box>
                    </Box>

                    <Box
                      component="a"
                      href={DADOS_CONTATO_DELTA.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 1.5,
                        p: 1.25,
                        mx: -1.25,
                        borderRadius: 2,
                        color: '#ffffff',
                        textDecoration: 'none',
                        transition: 'background-color 180ms ease',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
                      }}
                    >
                      <InstagramIcon sx={{ color: CORES_SITE.VERMELHO_INSTAGRAM, mt: 0.25 }} />
                      <Box>
                        <Typography variant="caption" sx={{ color: CORES_SITE.VERMELHO_INSTAGRAM, fontWeight: 700, display: 'block' }}>
                          Instagram Oficial (clique para abrir)
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: CORES_SITE.VERMELHO_INSTAGRAM }}>
                          {DADOS_CONTATO_DELTA.instagramHandle}
                        </Typography>
                      </Box>
                    </Box>

                    <Box
                      component="a"
                      href={DADOS_CONTATO_DELTA.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 1.5,
                        p: 1.25,
                        mx: -1.25,
                        borderRadius: 2,
                        color: '#ffffff',
                        textDecoration: 'none',
                        transition: 'background-color 180ms ease',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
                      }}
                    >
                      <LocationOnIcon sx={{ color: '#ffffff', mt: 0.25 }} />
                      <Box>
                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.75)', display: 'block' }}>
                          Endereço
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 700 }}>
                          {DADOS_CONTATO_DELTA.enderecoLinha}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.78)' }}>
                          {DADOS_CONTATO_DELTA.cidadeEstado}
                        </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, pt: 0.5 }}>
                      <AccessTimeIcon sx={{ color: '#ffffff', mt: 0.25 }} />
                      <Box>
                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.75)', display: 'block' }}>
                          Horário de Atendimento
                        </Typography>
                        {DADOS_CONTATO_DELTA.horarioFuncionamento.map((horario) => (
                          <Typography key={horario} variant="body2" sx={{ fontWeight: 600 }}>
                            {horario}
                          </Typography>
                        ))}
                      </Box>
                    </Box>
                  </Stack>

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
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
                        borderRadius: 2.5,
                        '&:hover': { bgcolor: '#1ebe5b' },
                      }}
                    >
                      Chamar no WhatsApp
                    </Button>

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
                        fontWeight: 800,
                        borderRadius: 2.5,
                        '&:hover': {
                          bgcolor: CORES_SITE.VERMELHO_INSTAGRAM_HOVER,
                        },
                      }}
                    >
                      Instagram
                    </Button>

                    <Button
                      component="a"
                      href={DADOS_CONTATO_DELTA.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="outlined"
                      size="large"
                      startIcon={<DirectionsIcon />}
                      sx={{
                        color: '#ffffff',
                        borderColor: 'rgba(255,255,255,0.55)',
                        fontWeight: 700,
                        borderRadius: 2.5,
                        '&:hover': {
                          borderColor: '#ffffff',
                          bgcolor: 'rgba(255,255,255,0.12)',
                        },
                      }}
                    >
                      Google Maps
                    </Button>
                  </Box>
                </Grid>

                <Grid id="mapa-delta" size={{ xs: 12, md: 6 }} sx={{ minHeight: { xs: 300, md: 460 } }}>
                  <Box
                    component="iframe"
                    title="Mapa Delta Lubrificantes - Dom Cabral BH"
                    src={DADOS_CONTATO_DELTA.mapsEmbedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    sx={{
                      width: '100%',
                      height: '100%',
                      minHeight: { xs: 300, md: 460 },
                      border: 0,
                      display: 'block',
                    }}
                  />
                </Grid>
              </Grid>
            </Paper>
          </BlocoRevelarScroll>
        </Container>
      </Box>

      <Box
        component="footer"
        sx={{
          bgcolor: 'rgba(13, 15, 58, 0.9)',
          color: '#ffffff',
          py: 4,
          borderTop: `1px solid ${CORES_SITE.BORDA_BRANCA_SUAVE}`,
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                {DADOS_CONTATO_DELTA.nomeEmpresa} · {DADOS_CONTATO_DELTA.slogan}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.75)' }}>
                {DADOS_CONTATO_DELTA.enderecoLinha}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25 }}>
              <Button
                component="a"
                href={DADOS_CONTATO_DELTA.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                startIcon={<WhatsAppIcon />}
                sx={{ color: CORES_SITE.VERDE_WHATSAPP, fontWeight: 700 }}
              >
                {DADOS_CONTATO_DELTA.telefoneExibicao}
              </Button>
              <Button
                component="a"
                href={DADOS_CONTATO_DELTA.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                startIcon={<InstagramIcon />}
                sx={{ color: CORES_SITE.VERMELHO_INSTAGRAM, fontWeight: 700 }}
              >
                {DADOS_CONTATO_DELTA.instagramHandle}
              </Button>
            </Box>
          </Box>

          <Divider sx={{ borderColor: 'rgba(255,255,255,0.12)', my: 2.5 }} />

          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.65)', display: 'block' }}>
            © {new Date().getFullYear()} {DADOS_CONTATO_DELTA.nomeEmpresa}. Todos os direitos reservados.
          </Typography>
        </Container>
      </Box>
    </>
  );
};

export default SecaoContatoMapa;
