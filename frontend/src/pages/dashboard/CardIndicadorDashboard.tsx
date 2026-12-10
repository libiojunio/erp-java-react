import React from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';

export interface CardIndicadorDashboardProps {
  titulo: string;
  valor: React.ReactNode;
  subtitulo: string;
  icone: React.ReactNode;
  corClaro: string;
  corEscuro: string;
}

export const CardIndicadorDashboard: React.FC<CardIndicadorDashboardProps> = ({
  titulo,
  valor,
  subtitulo,
  icone,
  corClaro,
  corEscuro,
}) => {
  return (
    <Card elevation={2}>
      <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
        <Box
          sx={{
            p: 2,
            bgcolor: (theme) => (theme.palette.mode === 'dark' ? corEscuro : corClaro),
            borderRadius: 2,
            color: '#ffffff',
            mr: 2,
          }}
        >
          {icone}
        </Box>
        <Box>
          <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 600 }}>
            {titulo}
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {valor}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {subtitulo}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default CardIndicadorDashboard;
