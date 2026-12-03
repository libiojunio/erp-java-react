import React from 'react';
import { Paper, Box, Typography, Button } from '@mui/material';
import ClearAllIcon from '@mui/icons-material/ClearAll';

export interface CardFiltrosProps {
  titulo?: string;
  onLimpar: () => void;
  children: React.ReactNode;
}

export const CardFiltros: React.FC<CardFiltrosProps> = ({
  titulo = 'Filtros de Pesquisa',
  onLimpar,
  children,
}) => {
  return (
    <Paper sx={{ p: 2.5, mb: 3 }} elevation={1}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          {titulo}
        </Typography>
        <Button
          size="small"
          variant="outlined"
          startIcon={<ClearAllIcon />}
          onClick={onLimpar}
        >
          Limpar Filtros
        </Button>
      </Box>
      {children}
    </Paper>
  );
};

export default CardFiltros;
