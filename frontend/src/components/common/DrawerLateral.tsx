import React from 'react';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  SxProps,
  Theme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { Render } from './Render';

export interface DrawerLateralProps {
  open: boolean;
  onClose: () => void;
  titulo: React.ReactNode;
  subtitulo?: React.ReactNode;
  largura?: number | string;
  anchor?: 'left' | 'right' | 'top' | 'bottom';
  sx?: SxProps<Theme>;
  children: React.ReactNode;
}

/**
 * Componente genérico e reutilizável de Drawer lateral (padrão à direita)
 * com barra de título superior, botão X à esquerda para fechar e área rolável.
 */
export const DrawerLateral: React.FC<DrawerLateralProps> = ({
  open,
  onClose,
  titulo,
  subtitulo,
  largura = 500,
  anchor = 'right',
  sx,
  children,
}) => {
  return (
    <Drawer
      anchor={anchor}
      open={open}
      onClose={onClose}
      sx={{ zIndex: (theme) => theme.zIndex.drawer + 2 }}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: largura },
          maxWidth: '100vw',
          borderRadius: 0,
          display: 'flex',
          flexDirection: 'column',
          bgcolor: 'background.default',
          ...sx,
        },
      }}
    >
      <Box
        sx={{
          px: 2,
          py: 1.5,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'primary.dark' : 'primary.main'),
          color: 'primary.contrastText',
          boxShadow: 1,
        }}
      >
        <IconButton
          size="small"
          color="inherit"
          aria-label="Fechar painel lateral"
          onClick={onClose}
        >
          <CloseIcon fontSize="small" />
        </IconButton>

        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.05rem', lineHeight: 1.3 }} noWrap>
            {titulo}
          </Typography>
          <Render podeExibir={subtitulo}>
            <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.85)', display: 'block' }} noWrap>
              {subtitulo}
            </Typography>
          </Render>
        </Box>
      </Box>

      <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
        {children}
      </Box>
    </Drawer>
  );
};

export default DrawerLateral;
