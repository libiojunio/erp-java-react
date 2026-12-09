import React from 'react';
import { Chip, Tooltip, Theme } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

interface IdChipProps {
  id: number | string;
  to?: string;
  novaAba?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  tooltip?: string;
}

export const IdChip: React.FC<IdChipProps> = ({
  id,
  to,
  novaAba = false,
  onClick,
  tooltip = 'Clique para visualizar detalhes do registro',
}) => {
  const chipSx = {
    bgcolor: (theme: Theme) =>
      theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.12)' : '#e0e0e0',
    color: (theme: Theme) =>
      theme.palette.mode === 'dark' ? theme.palette.text.primary : '#424242',
    fontWeight: 700,
    borderRadius: '16px',
    minWidth: 32,
    height: 26,
    cursor: 'pointer',
    textDecoration: 'none',
    '& .MuiChip-label': {
      paddingLeft: '15px',
      paddingRight: '15px',
    },
    '&:hover': {
      bgcolor: (theme: Theme) =>
        theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : '#bdbdbd',
    },
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onClick) {
      onClick(e);
    }
  };

  if (to) {
    return (
      <Tooltip title={tooltip}>
        <Chip
          component={RouterLink}
          to={to}
          target={novaAba ? '_blank' : undefined}
          rel={novaAba ? 'noopener noreferrer' : undefined}
          label={id}
          size="small"
          clickable
          onClick={handleClick}
          sx={chipSx}
        />
      </Tooltip>
    );
  }

  return (
    <Tooltip title={tooltip}>
      <Chip
        label={id}
        size="small"
        clickable
        onClick={handleClick}
        sx={chipSx}
      />
    </Tooltip>
  );
};

export default IdChip;
