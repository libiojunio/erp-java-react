import React from 'react';
import { Chip, SxProps, Theme } from '@mui/material';
import { TipoMovimentacaoPecaEnum } from '../../enums/TipoMovimentacaoPecaEnum';

export interface TipoMovimentacaoChipProps {
  tipo: string;
  descricao?: string;
  sx?: SxProps<Theme>;
}

export const TipoMovimentacaoChip: React.FC<TipoMovimentacaoChipProps> = ({
  tipo,
  descricao,
  sx,
}) => {
  let cor: 'success' | 'warning' | 'error' | 'info' = 'info';
  if (tipo === TipoMovimentacaoPecaEnum.ENTRADA) {
    cor = 'success';
  } else if (tipo === TipoMovimentacaoPecaEnum.SAIDA_VENDA) {
    cor = 'warning';
  } else if (tipo === TipoMovimentacaoPecaEnum.BAIXA_MANUAL) {
    cor = 'error';
  }

  return (
    <Chip
      label={descricao || tipo}
      size="small"
      color={cor}
      variant="outlined"
      sx={{ fontWeight: 600, ...sx }}
    />
  );
};

export default TipoMovimentacaoChip;
