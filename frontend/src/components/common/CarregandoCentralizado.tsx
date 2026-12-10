import React from 'react';
import { Box, CircularProgress } from '@mui/material';

export interface CarregandoCentralizadoProps {
  minHeight?: number | string;
}

export const CarregandoCentralizado: React.FC<CarregandoCentralizadoProps> = ({
  minHeight = 300,
}) => {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight }}>
      <CircularProgress />
    </Box>
  );
};

export default CarregandoCentralizado;
