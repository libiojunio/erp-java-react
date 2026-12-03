import React from 'react';
import { IconButton, Tooltip, IconButtonProps, SxProps, Theme } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export interface BotaoTooltipProps {
  titulo: string;
  icone: React.ReactNode;
  to?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  disabled?: boolean;
  color?: IconButtonProps['color'];
  size?: IconButtonProps['size'];
  sx?: SxProps<Theme>;
}

export const BotaoTooltip: React.FC<BotaoTooltipProps> = ({
  titulo,
  icone,
  to,
  onClick,
  disabled = false,
  color = 'default',
  size = 'medium',
  sx,
}) => {
  if (to && !disabled) {
    return (
      <Tooltip title={titulo}>
        <span>
          <IconButton
            component={RouterLink}
            to={to}
            onClick={onClick}
            color={color}
            size={size}
            sx={sx}
          >
            {icone}
          </IconButton>
        </span>
      </Tooltip>
    );
  }

  return (
    <Tooltip title={titulo}>
      <span>
        <IconButton
          onClick={onClick}
          disabled={disabled}
          color={color}
          size={size}
          sx={sx}
        >
          {icone}
        </IconButton>
      </span>
    </Tooltip>
  );
};

export default BotaoTooltip;
