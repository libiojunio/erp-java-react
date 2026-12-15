import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Box,
  Container,
  Typography,
  Button,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Divider,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import InstagramIcon from '@mui/icons-material/Instagram';
import CloseIcon from '@mui/icons-material/Close';
import logoDelta from '../../imagens/logo/logo_delta.png';
import {
  CORES_SITE,
  DADOS_CONTATO_DELTA,
  ITENS_MENU_SITE,
} from './siteData';

export interface NavbarSiteProps {
  onNavegarSecao: (idSecao: string) => void;
}

export const NavbarSite: React.FC<NavbarSiteProps> = ({ onNavegarSecao }) => {
  const [drawerAberto, setDrawerAberto] = useState(false);
  const navigate = useNavigate();

  const handleCliqueSecao = (idSecao: string) => {
    setDrawerAberto(false);
    onNavegarSecao(idSecao);
  };

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: 'rgba(27, 29, 104, 0.96)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.14)',
        }}
      >
        <Box
          aria-hidden="true"
          onClick={() => navigate('/inicio')}
          sx={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            width: { xs: 16, sm: 24, md: 36 },
            cursor: 'default',
            userSelect: 'none',
            zIndex: 1,
          }}
        />
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2 }}>
          <Toolbar disableGutters sx={{ minHeight: { xs: 68, md: 76 }, gap: 2 }}>
            <Box
              onClick={() => handleCliqueSecao('inicio-site')}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                cursor: 'pointer',
                flexGrow: { xs: 1, lg: 0 },
              }}
            >
              <Box
                component="img"
                src={logoDelta}
                alt={DADOS_CONTATO_DELTA.nomeEmpresa}
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: 1.5,
                  objectFit: 'cover',
                  bgcolor: CORES_SITE.AZUL_DELTA,
                  border: '1px solid rgba(255,255,255,0.28)',
                }}
              />
              <Box>
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 800, color: '#ffffff', lineHeight: 1.1, letterSpacing: 0.3 }}
                >
                  {DADOS_CONTATO_DELTA.nomeEmpresa}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: 'rgba(255,255,255,0.82)', fontWeight: 500, display: 'block' }}
                >
                  {DADOS_CONTATO_DELTA.slogan}
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                display: { xs: 'none', lg: 'flex' },
                alignItems: 'center',
                justifyContent: 'center',
                flexGrow: 1,
                gap: 0.5,
              }}
            >
              {ITENS_MENU_SITE.map((item) => (
                <Button
                  key={item.idSecao}
                  onClick={() => handleCliqueSecao(item.idSecao)}
                  sx={{
                    color: 'rgba(255,255,255,0.9)',
                    fontWeight: 600,
                    fontSize: '0.92rem',
                    px: 1.75,
                    borderRadius: 2,
                    '&:hover': {
                      color: '#ffffff',
                      bgcolor: 'rgba(255,255,255,0.12)',
                    },
                  }}
                >
                  {item.rotulo}
                </Button>
              ))}
            </Box>

            <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1.25 }}>
              <Button
                component="a"
                href={DADOS_CONTATO_DELTA.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="contained"
                startIcon={<InstagramIcon />}
                sx={{
                  bgcolor: CORES_SITE.VERMELHO_INSTAGRAM,
                  color: '#ffffff',
                  fontWeight: 700,
                  borderRadius: 2,
                  boxShadow: 'none',
                  '&:hover': {
                    bgcolor: CORES_SITE.VERMELHO_INSTAGRAM_HOVER,
                    boxShadow: '0 6px 18px rgba(228, 64, 95, 0.35)',
                  },
                }}
              >
                Instagram
              </Button>
              <Button
                component="a"
                href={DADOS_CONTATO_DELTA.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="contained"
                startIcon={<WhatsAppIcon />}
                sx={{
                  bgcolor: CORES_SITE.VERDE_WHATSAPP,
                  color: '#082914',
                  fontWeight: 700,
                  px: 2,
                  borderRadius: 2,
                  boxShadow: 'none',
                  '&:hover': {
                    bgcolor: '#1ebe5b',
                    boxShadow: '0 6px 18px rgba(37, 211, 102, 0.3)',
                  },
                }}
              >
                WhatsApp
              </Button>
            </Box>

            <IconButton
              color="inherit"
              aria-label="Abrir menu"
              onClick={() => setDrawerAberto(true)}
              sx={{ display: { xs: 'inline-flex', lg: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer
        anchor="right"
        open={drawerAberto}
        onClose={() => setDrawerAberto(false)}
        PaperProps={{
          sx: {
            width: 280,
            bgcolor: CORES_SITE.AZUL_DELTA_ESCURO,
            color: '#ffffff',
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            {DADOS_CONTATO_DELTA.nomeEmpresa}
          </Typography>
          <IconButton color="inherit" onClick={() => setDrawerAberto(false)}>
            <CloseIcon />
          </IconButton>
        </Box>
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.15)' }} />
        <List>
          {ITENS_MENU_SITE.map((item) => (
            <ListItem key={item.idSecao} disablePadding>
              <ListItemButton onClick={() => handleCliqueSecao(item.idSecao)}>
                <ListItemText primary={item.rotulo} primaryTypographyProps={{ fontWeight: 600 }} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.15)', my: 1 }} />
        <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Button
            component="a"
            href={DADOS_CONTATO_DELTA.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            fullWidth
            variant="contained"
            startIcon={<WhatsAppIcon />}
            sx={{
              bgcolor: CORES_SITE.VERDE_WHATSAPP,
              color: '#082914',
              fontWeight: 700,
              '&:hover': { bgcolor: '#1ebe5b' },
            }}
          >
            {DADOS_CONTATO_DELTA.telefoneExibicao}
          </Button>
          <Button
            component="a"
            href={DADOS_CONTATO_DELTA.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            fullWidth
            variant="contained"
            startIcon={<InstagramIcon />}
            sx={{
              bgcolor: CORES_SITE.VERMELHO_INSTAGRAM,
              color: '#ffffff',
              fontWeight: 700,
              '&:hover': { bgcolor: CORES_SITE.VERMELHO_INSTAGRAM_HOVER },
            }}
          >
            {DADOS_CONTATO_DELTA.instagramHandle}
          </Button>
        </Box>
      </Drawer>
    </>
  );
};

export default NavbarSite;
