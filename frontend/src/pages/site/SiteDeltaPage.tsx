import React from 'react';
import { Box, Fab, Tooltip } from '@mui/material';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import InstagramIcon from '@mui/icons-material/Instagram';
import { NavbarSite } from './NavbarSite';
import { HeroSite } from './HeroSite';
import { SecaoServicos } from './SecaoServicos';
import { SecaoProdutosMarcas } from './SecaoProdutosMarcas';
import { SecaoSobreAtendimento } from './SecaoSobreAtendimento';
import { SecaoGaleriaInstagram } from './SecaoGaleriaInstagram';
import { SecaoContatoMapa } from './SecaoContatoMapa';
import { CORES_SITE, DADOS_CONTATO_DELTA } from './siteData';

export const SiteDeltaPage: React.FC = () => {
  const rolarParaSecao = (idSecao: string) => {
    const elemento = document.getElementById(idSecao);
    if (elemento) {
      elemento.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: `linear-gradient(135deg, ${CORES_SITE.AZUL_DELTA_ESCURO} 0%, ${CORES_SITE.AZUL_DELTA} 56%, ${CORES_SITE.AZUL_DELTA_CLARO} 100%)`,
        backgroundAttachment: { md: 'fixed' },
        color: '#ffffff',
        scrollBehavior: 'smooth',
      }}
    >
      <NavbarSite onNavegarSecao={rolarParaSecao} />
      <HeroSite
        onVerServicos={() => rolarParaSecao('servicos')}
        onVerMapa={() => rolarParaSecao('mapa-delta')}
      />
      <SecaoServicos />
      <SecaoProdutosMarcas />
      <SecaoSobreAtendimento />
      <SecaoGaleriaInstagram />
      <SecaoContatoMapa />

      <Tooltip title={`Instagram ${DADOS_CONTATO_DELTA.instagramHandle}`} placement="left">
        <Fab
          component="a"
          href={DADOS_CONTATO_DELTA.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Abrir Instagram"
          sx={{
            position: 'fixed',
            bottom: { xs: 84, md: 96 },
            right: { xs: 18, md: 28 },
            bgcolor: CORES_SITE.VERMELHO_INSTAGRAM,
            color: '#ffffff',
            border: '1.5px solid rgba(255,255,255,0.35)',
            zIndex: 1200,
            boxShadow: '0 10px 28px rgba(228, 64, 95, 0.42)',
            '&:hover': {
              bgcolor: CORES_SITE.VERMELHO_INSTAGRAM_HOVER,
            },
          }}
        >
          <InstagramIcon fontSize="large" />
        </Fab>
      </Tooltip>

      <Tooltip title={`WhatsApp ${DADOS_CONTATO_DELTA.telefoneExibicao}`} placement="left">
        <Fab
          component="a"
          href={DADOS_CONTATO_DELTA.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Falar no WhatsApp"
          sx={{
            position: 'fixed',
            bottom: { xs: 18, md: 28 },
            right: { xs: 18, md: 28 },
            bgcolor: CORES_SITE.VERDE_WHATSAPP,
            color: '#082914',
            zIndex: 1200,
            boxShadow: '0 10px 28px rgba(37, 211, 102, 0.42)',
            '&:hover': {
              bgcolor: '#1ebe5b',
            },
          }}
        >
          <WhatsAppIcon fontSize="large" />
        </Fab>
      </Tooltip>
    </Box>
  );
};

export default SiteDeltaPage;
