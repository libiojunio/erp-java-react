import React, { useState } from 'react';
import { Box, SxProps, Theme, Typography } from '@mui/material';
import { TEXTO_PADRAO_VAZIO } from '../../constants/textos';
import { valorOuPadrao } from '../../utils/formatadores';

export interface TextoExpansivelProps {
  texto?: string | number | null;
  maxCaracteres?: number;
  textoVazio?: string;
  labelVerMais?: string;
  labelVerMenos?: string;
  sx?: SxProps<Theme>;
}

/**
 * Exibe texto truncado com ação inline "Ver mais" / "Ver menos" em azul
 * quando ultrapassar o limite de caracteres configurado.
 */
export const TextoExpansivel: React.FC<TextoExpansivelProps> = ({
  texto,
  maxCaracteres = 45,
  textoVazio = TEXTO_PADRAO_VAZIO,
  labelVerMais = 'Ver mais',
  labelVerMenos = 'Ver menos',
  sx,
}) => {
  const [expandido, setExpandido] = useState<boolean>(false);

  const valorFormatado = valorOuPadrao(texto, textoVazio);
  const estaVazio = texto === null || texto === undefined || String(texto).trim() === '';

  if (estaVazio || valorFormatado.length <= maxCaracteres) {
    return (
      <Typography
        variant="body2"
        component="div"
        sx={{ width: '100%', whiteSpace: 'normal', wordBreak: 'break-word', lineHeight: 1.45, ...sx }}
      >
        {valorFormatado}
      </Typography>
    );
  }

  let textoVisivel = valorFormatado;
  let rotuloBotao = labelVerMenos;
  if (!expandido) {
    textoVisivel = `${valorFormatado.slice(0, maxCaracteres).trimEnd()}...`;
    rotuloBotao = labelVerMais;
  }

  const handleAlternar = (e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandido((prev) => !prev);
  };

  return (
    <Typography
      variant="body2"
      component="div"
      sx={{
        width: '100%',
        whiteSpace: 'normal',
        wordBreak: 'break-word',
        lineHeight: 1.45,
        ...sx,
      }}
    >
      {textoVisivel}{' '}
      <Box
        component="span"
        role="button"
        tabIndex={0}
        onClick={handleAlternar}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            setExpandido((prev) => !prev);
          }
        }}
        sx={{
          color: 'primary.main',
          fontWeight: 600,
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          '&:hover': {
            textDecoration: 'underline',
          },
        }}
      >
        {rotuloBotao}
      </Box>
    </Typography>
  );
};

export default TextoExpansivel;
