import React from 'react';
import { Button } from '@mui/material';
import ClearAllIcon from '@mui/icons-material/ClearAll';
import { CardRetratil } from '../common/CardRetratil';

export interface CardFiltrosProps {
  titulo?: string;
  onLimpar: () => void;
  aberto?: boolean;
  abertoInicial?: boolean;
  onToggle?: (aberto: boolean) => void;
  children: React.ReactNode;
}

/**
 * Card retrátil especializado para agrupamento de filtros de pesquisa com ação de limpeza.
 */
export const CardFiltros: React.FC<CardFiltrosProps> = ({
  titulo = 'Filtros de Pesquisa',
  onLimpar,
  aberto,
  abertoInicial = false,
  onToggle,
  children,
}) => {
  const botaoLimpar = (
    <Button
      size="small"
      variant="outlined"
      startIcon={<ClearAllIcon />}
      onClick={onLimpar}
    >
      Limpar Filtros
    </Button>
  );

  return (
    <CardRetratil
      titulo={titulo}
      aberto={aberto}
      abertoInicial={abertoInicial}
      onToggle={onToggle}
      acoes={botaoLimpar}
    >
      {children}
    </CardRetratil>
  );
};

export default CardFiltros;
