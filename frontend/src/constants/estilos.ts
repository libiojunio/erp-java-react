import { SxProps, Theme } from '@mui/material';

export const ESTILO_CARD_HEADER: SxProps<Theme> = {
  bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'grey.50'),
  borderBottom: 1,
  borderColor: 'divider',
  py: 1.5,
};

export const ESTILO_CARD_HEADER_COMPACTO: SxProps<Theme> = {
  bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'grey.50'),
  borderBottom: 1,
  borderColor: 'divider',
  py: 1,
};

export const LARGURA_MINIMA_COLUNA_TABELA_PX = 125;
