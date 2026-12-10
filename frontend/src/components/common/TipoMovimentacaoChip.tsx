import React from 'react';
import { Chip, SxProps, Theme } from '@mui/material';
import { TipoMovimentacaoProdutoEnum } from '../../enums/TipoMovimentacaoProdutoEnum';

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
  if (tipo === TipoMovimentacaoProdutoEnum.ENTRADA) {
    cor = 'success';
  } else if (tipo === TipoMovimentacaoProdutoEnum.SAIDA_VENDA) {
    cor = 'warning';
  } else if (tipo === TipoMovimentacaoProdutoEnum.BAIXA_MANUAL) {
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
