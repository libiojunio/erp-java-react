import React from 'react';
import { TextField, MenuItem, SxProps, Theme } from '@mui/material';
import { CampoVisualizacao } from '../common/CampoVisualizacao';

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
      sx={sx}
    >
      {opcoes.map((opcao) => (
        <MenuItem key={opcao.valor} value={opcao.valor}>
          {opcao.descricao}
        </MenuItem>
      ))}
    </TextField>
  );
};

export default CampoSelect;
