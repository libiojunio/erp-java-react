import React from 'react';
import { Box, Typography } from '@mui/material';
import { Render } from './Render';
import { SituacaoChip } from './SituacaoChip';

export interface CabecalhoEmbutidoProps {
  titulo: string;
  situacao?: string;
  exibirSituacao?: boolean;
  corInativo?: 'default' | 'error' | 'warning';
  chipExtra?: React.ReactNode;
  acoes?: React.ReactNode;
}

export const CabecalhoEmbutido: React.FC<CabecalhoEmbutidoProps> = ({
  titulo,
  situacao,
  exibirSituacao = false,
  corInativo = 'error',
  chipExtra,
  acoes,
}) => {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 1.5,
        mb: 2,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {titulo}
        </Typography>
        <Render podeExibir={exibirSituacao && Boolean(situacao)}>
          <SituacaoChip situacao={situacao || ''} corInativo={corInativo} />
        </Render>
        {chipExtra}
      </Box>
      <Render podeExibir={Boolean(acoes)}>
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
          {acoes}
        </Box>
      </Render>
    </Box>
  );
};

export default CabecalhoEmbutido;
