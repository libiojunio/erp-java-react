import React from 'react';
import { Chip, SxProps, Theme } from '@mui/material';
import { StatusVendaEnum } from '../../enums/StatusVendaEnum';

export interface StatusVendaChipProps {
  status: string;
  descricao?: string;
  sx?: SxProps<Theme>;
}

const LABELS_STATUS: Record<string, string> = {
  [StatusVendaEnum.ORCAMENTO]: 'Orçamento',
  [StatusVendaEnum.FINALIZADA]: 'Finalizada',
  [StatusVendaEnum.CANCELADA]: 'Cancelada',
};

export const StatusVendaChip: React.FC<StatusVendaChipProps> = ({
  status,
  descricao,
  sx,
}) => {
  let cor: 'warning' | 'success' | 'error' = 'warning';
  if (status === StatusVendaEnum.FINALIZADA) {
    cor = 'success';
  } else if (status === StatusVendaEnum.CANCELADA) {
    cor = 'error';
  }

  return (
    <Chip
      label={descricao || LABELS_STATUS[status] || status}
      size="small"
      color={cor}
      sx={{ fontWeight: 700, ...sx }}
    />
  );
};

export default StatusVendaChip;
