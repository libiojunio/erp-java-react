import React, { useState } from 'react';
import {
  Paper,
  Box,
  Typography,
  IconButton,
  Collapse,
  Tooltip,
  SxProps,
  Theme,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

export interface CardRetratilProps {
  titulo: React.ReactNode;
  aberto?: boolean;
  abertoInicial?: boolean;
  onToggle?: (aberto: boolean) => void;
  acoes?: React.ReactNode;
  elevation?: number;
  sx?: SxProps<Theme>;
  children: React.ReactNode;
}

/**
 * Card genérico e retrátil com botão de seta no canto superior direito.
 * Quando recolhido, permite clicar em qualquer ponto do card para expandir;
 * quando expandido, permite clicar em qualquer ponto do cabeçalho (ou na seta) para recolher.
 */
export const CardRetratil: React.FC<CardRetratilProps> = ({
  titulo,
  aberto,
  abertoInicial = false,
  onToggle,
  acoes,
  elevation = 1,
  sx,
  children,
}) => {
  const [abertoInterno, setAbertoInterno] = useState<boolean>(abertoInicial);

  const isControlado = aberto !== undefined;
  let estaAberto = abertoInterno;
  if (isControlado) {
    estaAberto = Boolean(aberto);
  }

  const handleToggle = () => {
    const proximoEstado = !estaAberto;
    if (!isControlado) {
      setAbertoInterno(proximoEstado);
    }
    if (onToggle) {
      onToggle(proximoEstado);
    }
  };

  const handleClickCard = () => {
    if (!estaAberto) {
      handleToggle();
    }
  };

  const handleClickCabecalho = (e: React.MouseEvent) => {
    if (estaAberto) {
      e.stopPropagation();
      handleToggle();
    }
  };

  const handleClickSeta = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleToggle();
  };

  let tituloBotao = 'Exibir conteúdo';
  let rotacaoSeta = 'rotate(0deg)';
  let margemCabecalho = 0;
  let cursorCard: 'pointer' | 'default' = 'pointer';
  let userSelectCard: 'none' | 'auto' = 'none';
  let acoesVisiveis: React.ReactNode = null;

  if (estaAberto) {
    tituloBotao = 'Esconder conteúdo';
    rotacaoSeta = 'rotate(180deg)';
    margemCabecalho = 2;
    cursorCard = 'default';
    userSelectCard = 'auto';
    if (acoes) {
      acoesVisiveis = (
        <Box
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          {acoes}
        </Box>
      );
    }
  }

  const estilosBase = {
    p: { xs: 1.75, sm: 2.5 },
    mb: 3,
    cursor: cursorCard,
    userSelect: userSelectCard,
  };
  let sxPaper: SxProps<Theme> = estilosBase;
  if (sx) {
    if (Array.isArray(sx)) {
      sxPaper = [estilosBase, ...sx];
    } else {
      sxPaper = [estilosBase, sx as Exclude<SxProps<Theme>, readonly unknown[]>];
    }
  }

  return (
    <Paper
      onClick={handleClickCard}
      sx={sxPaper}
      elevation={elevation}
    >
      <Box
        onClick={handleClickCabecalho}
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 1,
          mb: margemCabecalho,
          cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 700, minWidth: 0, flex: 1, wordBreak: 'break-word' }}>
          {titulo}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
          {acoesVisiveis}
          <Tooltip title={tituloBotao}>
            <IconButton
              size="small"
              onClick={handleClickSeta}
              aria-label={tituloBotao}
              aria-expanded={estaAberto}
            >
              <ExpandMoreIcon
                sx={{
                  transform: rotacaoSeta,
                  transition: 'transform 0.2s ease-in-out',
                }}
              />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Collapse in={estaAberto}>
        {children}
      </Collapse>
    </Paper>
  );
};

export default CardRetratil;
