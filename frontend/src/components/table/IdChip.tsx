import React from 'react';
import { Chip, Tooltip } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

interface IdChipProps {
  id: number | string;
  to?: string;
  onClick?: (e: React.MouseEvent) => void;
  tooltip?: string;
}

export const IdChip: React.FC<IdChipProps> = ({
  id,
  to,
  onClick,
  tooltip = 'Clique para visualizar detalhes do registro',
}) => {
  const chipSx = {
    bgcolor: '#e0e0e0',
    color: '#424242',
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
      bgcolor: '#bdbdbd',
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
