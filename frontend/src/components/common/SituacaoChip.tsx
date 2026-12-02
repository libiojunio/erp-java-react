import React from 'react';
import { Chip, ChipProps } from '@mui/material';
import { SituacaoEnum } from '../../enums/SituacaoEnum';

export interface SituacaoChipProps {
  situacao: string;
  corInativo?: ChipProps['color'];
  fontWeight?: number;
}

export const SituacaoChip: React.FC<SituacaoChipProps> = ({
  situacao,
  corInativo = 'default',
  fontWeight = 600,
}) => {
  let cor: ChipProps['color'] = corInativo;
  if (situacao === SituacaoEnum.ATIVO) {
    cor = 'success';
  }

  return (
    <Chip
      label={situacao}
      size="small"
      color={cor}
      sx={{ fontWeight }}
    />
  );
};

export default SituacaoChip;
