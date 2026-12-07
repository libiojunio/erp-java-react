import React from 'react';
import { Chip, ChipProps, SxProps, Theme, Tooltip } from '@mui/material';

export interface ChipDrawerProps {
  label: string;
  tooltip?: string;
  onClick: (e: React.MouseEvent) => void;
  color?: ChipProps['color'];
  variant?: ChipProps['variant'];
  size?: ChipProps['size'];
  sx?: SxProps<Theme>;
}

/**
 * Chip reutilizável para abertura de Drawers laterais em tabelas,
 * sempre exibindo tooltip com o mesmo texto ou texto personalizado.
 */
export const ChipDrawer: React.FC<ChipDrawerProps> = ({
  label,
  tooltip,
  onClick,
  color = 'primary',
  variant = 'outlined',
  size = 'small',
  sx,
}) => {
  let tooltipTexto = label;
  if (tooltip) {
    tooltipTexto = tooltip;
  }

  return (
    <Tooltip title={tooltipTexto}>
      <Chip
        label={label}
        size={size}
        color={color}
        variant={variant}
        clickable
        onClick={(e) => {
          e.stopPropagation();
          onClick(e);
        }}
        sx={{ fontWeight: 600, ...sx }}
      />
    </Tooltip>
  );
};

export default ChipDrawer;
