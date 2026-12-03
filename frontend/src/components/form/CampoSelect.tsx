import React from 'react';
import {
  TextField,
  MenuItem,
  MenuProps,
  Box,
  CircularProgress,
  Typography,
  SxProps,
  Theme,
} from '@mui/material';
import { CampoVisualizacao } from '../common/CampoVisualizacao';

export const ALTURA_MAXIMA_MENU_SELECT = 500;

export function criarMenuPropsSelect(
  alturaMaxima: number = ALTURA_MAXIMA_MENU_SELECT,
): Partial<MenuProps> {
  return {
    slotProps: {
      paper: {
        sx: {
          maxHeight: alturaMaxima,
        },
      },
    },
  };
}

export interface OpcaoCampoSelect {
  valor: string | number;
  descricao: string;
}

export interface CampoSelectProps {
  visualizando?: boolean;
  label: string;
  valor?: string | number | null;
  opcoes: OpcaoCampoSelect[];
  onChange?: (novoValor: string) => void;
  required?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium';
  helperText?: React.ReactNode;
  error?: boolean;
  fullWidth?: boolean;
  exibirDescricaoNaVisualizacao?: boolean;
  alturaMaximaMenu?: number;
  onOpen?: () => void;
  carregando?: boolean;
  textoCarregando?: string;
  sx?: SxProps<Theme>;
}

export const CampoSelect: React.FC<CampoSelectProps> = ({
  visualizando = false,
  label,
  valor,
  opcoes,
  onChange,
  required = false,
  disabled = false,
  size = 'medium',
  helperText,
  error = false,
  fullWidth = true,
  exibirDescricaoNaVisualizacao = false,
  alturaMaximaMenu = ALTURA_MAXIMA_MENU_SELECT,
  onOpen,
  carregando = false,
  textoCarregando = 'Carregando opções...',
  sx,
}) => {
  if (visualizando) {
    let valorExibicao = valor;
    if (exibirDescricaoNaVisualizacao && valor !== null && valor !== undefined) {
      const encontrada = opcoes.find((opt) => String(opt.valor) === String(valor));
      if (encontrada) {
        valorExibicao = encontrada.descricao;
      }
    }
    return <CampoVisualizacao label={label} valor={valorExibicao} />;
  }

  let valorInput: string | number = '';
  if (valor !== null && valor !== undefined) {
    valorInput = valor;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onChange) {
      onChange(e.target.value);
    }
  };

  let itemCarregando: React.ReactNode = null;
  if (carregando) {
    itemCarregando = (
      <MenuItem disabled value="__carregando__">
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.5 }}>
          <CircularProgress size={16} />
          <Typography variant="body2">{textoCarregando}</Typography>
        </Box>
      </MenuItem>
    );
  }

  return (
    <TextField
      select
      fullWidth={fullWidth}
      required={required}
      size={size}
      label={label}
      value={valorInput}
      disabled={disabled}
      error={error}
      helperText={helperText}
      onChange={handleChange}
      slotProps={{
        select: {
          onOpen,
          MenuProps: criarMenuPropsSelect(alturaMaximaMenu),
        },
      }}
      sx={sx}
    >
      {itemCarregando}
      {opcoes.map((opcao) => (
        <MenuItem key={opcao.valor} value={opcao.valor}>
          {opcao.descricao}
        </MenuItem>
      ))}
    </TextField>
  );
};

export default CampoSelect;
