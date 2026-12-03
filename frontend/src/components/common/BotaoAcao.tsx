import React from 'react';
import { Button, ButtonProps, SxProps, Theme } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export interface BotaoAcaoProps {
  texto: string;
  icone?: React.ReactNode;
  to?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  variant?: ButtonProps['variant'];
  color?: ButtonProps['color'];
  size?: ButtonProps['size'];
  disabled?: boolean;
  sx?: SxProps<Theme>;
}

export const BotaoAcao: React.FC<BotaoAcaoProps> = ({
  texto,
  icone,
  to,
  onClick,
  variant = 'contained',
  color = 'primary',
  size = 'medium',
  disabled = false,
  sx,
}) => {
  if (to && !disabled) {
    return (
      <Button
        component={RouterLink}
        to={to}
        variant={variant}
        color={color}
        size={size}
        startIcon={icone}
        onClick={onClick}
        sx={sx}
      >
        {texto}
      </Button>
    );
  }

  return (
    <Button
      variant={variant}
      color={color}
      size={size}
      startIcon={icone}
      onClick={onClick}
      disabled={disabled}
      sx={sx}
    >
      {texto}
    </Button>
  );
};

export default BotaoAcao;
