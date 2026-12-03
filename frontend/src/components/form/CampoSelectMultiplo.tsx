import React from 'react';
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  ListItemText,
  OutlinedInput,
  Chip,
  Box,
  CircularProgress,
  Typography,
  FormHelperText,
  SelectChangeEvent,
  SxProps,
  Theme,
} from '@mui/material';
import { CampoVisualizacao } from '../common/CampoVisualizacao';
import {
  ALTURA_MAXIMA_MENU_SELECT,
  criarMenuPropsSelect,
  OpcaoCampoSelect,
} from './CampoSelect';
import { Render } from '../common/Render';

export interface CampoSelectMultiploProps {
  visualizando?: boolean;
  label: string;
  valor?: (string | number)[];
  opcoes: OpcaoCampoSelect[];
  onChange?: (novosValores: string[]) => void;
  required?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium';
  helperText?: React.ReactNode;
  error?: boolean;
  fullWidth?: boolean;
  alturaMaximaMenu?: number;
  onOpen?: () => void;
  carregando?: boolean;
  textoCarregando?: string;
  sx?: SxProps<Theme>;
}

export const CampoSelectMultiplo: React.FC<CampoSelectMultiploProps> = ({
  visualizando = false,
  label,
  valor = [],
  opcoes,
  onChange,
  required = false,
  disabled = false,
  size = 'medium',
  helperText,
  error = false,
  fullWidth = true,
  alturaMaximaMenu = ALTURA_MAXIMA_MENU_SELECT,
  onOpen,
  carregando = false,
  textoCarregando = 'Carregando opções...',
  sx,
}) => {
  const valoresString = valor.map((v) => String(v));

  const obterDescricao = (chave: string): string => {
    const encontrada = opcoes.find((opt) => String(opt.valor) === chave);
    if (encontrada) {
      return encontrada.descricao;
    }
    return chave;
  };

  if (visualizando) {
    const descricoes = valoresString.map((v) => obterDescricao(v));
    return <CampoVisualizacao label={label} valor={descricoes.join(', ')} />;
  }

  const handleChange = (event: SelectChangeEvent<string[]>) => {
    if (!onChange) {
      return;
    }
    const val = event.target.value;
    if (typeof val === 'string') {
      onChange(val.split(','));
    } else {
      onChange(val);
    }
  };

  const renderValoresSelecionados = (selected: string[]) => {
    if (!selected || selected.length === 0) {
      return null;
    }
    return (
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
        {selected.map((item) => (
          <Chip
            key={item}
            label={obterDescricao(item)}
            size="small"
            sx={{ height: 20, fontSize: '0.75rem' }}
          />
        ))}
      </Box>
    );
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
    <FormControl
      fullWidth={fullWidth}
      size={size}
      required={required}
      disabled={disabled}
      error={error}
      sx={sx}
    >
      <InputLabel>{label}</InputLabel>
      <Select
        multiple
        value={valoresString}
        onChange={handleChange}
        onOpen={onOpen}
        input={<OutlinedInput label={label} />}
        renderValue={renderValoresSelecionados}
        MenuProps={criarMenuPropsSelect(alturaMaximaMenu)}
      >
        {itemCarregando}
        {opcoes.map((opcao) => {
          const chave = String(opcao.valor);
          const selecionado = valoresString.includes(chave);
          return (
            <MenuItem key={chave} value={chave}>
              <Checkbox checked={selecionado} size="small" />
              <ListItemText primary={opcao.descricao} />
            </MenuItem>
          );
        })}
      </Select>
      <Render podeExibir={helperText}>
        <FormHelperText>{helperText}</FormHelperText>
      </Render>
    </FormControl>
  );
};

export default CampoSelectMultiplo;
