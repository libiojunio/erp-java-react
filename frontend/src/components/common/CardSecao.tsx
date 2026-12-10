import React from 'react';
import { Card, CardContent, CardHeader, SxProps, Theme } from '@mui/material';
import { ESTILO_CARD_HEADER, ESTILO_CARD_HEADER_COMPACTO } from '../../constants/estilos';

export interface CardSecaoProps {
  titulo: React.ReactNode;
  icone?: React.ReactNode;
  action?: React.ReactNode;
  compacto?: boolean;
  variant?: 'elevation' | 'outlined';
  elevation?: number;
  sx?: SxProps<Theme>;
  contentSx?: SxProps<Theme>;
  children: React.ReactNode;
}

export const CardSecao: React.FC<CardSecaoProps> = ({
  titulo,
  icone,
  action,
  compacto = false,
  variant = 'outlined',
  elevation = 0,
  sx,
  contentSx,
  children,
}) => {
  return (
    <Card variant={variant} elevation={variant === 'outlined' ? 0 : elevation} sx={sx}>
      <CardHeader
        avatar={icone}
        action={action}
        title={titulo}
        slotProps={{
          title: {
            variant: compacto ? 'subtitle2' : 'h6',
            fontWeight: compacto ? 700 : 600,
            fontSize: compacto ? undefined : '1.05rem',
          },
        }}
        sx={compacto ? ESTILO_CARD_HEADER_COMPACTO : ESTILO_CARD_HEADER}
      />
      <CardContent sx={{ p: { xs: 2, sm: 3 }, ...contentSx }}>{children}</CardContent>
    </Card>
  );
};

export default CardSecao;
