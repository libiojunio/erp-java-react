import React, { useState, useMemo } from 'react';
import {
  TextField,
  MenuItem,
  MenuProps,
  ListSubheader,
  InputAdornment,
  IconButton,
  Box,
  CircularProgress,
  Typography,
  SxProps,
  Theme,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { CampoVisualizacao } from '../common/CampoVisualizacao';

export const ALTURA_MAXIMA_MENU_SELECT = 500;

export function criarMenuPropsSelect(
  alturaMaxima: number = ALTURA_MAXIMA_MENU_SELECT,
): Partial<MenuProps> {
  return {
    autoFocus: false,
    MenuListProps: {
      autoFocusItem: false,
    },
    slotProps: {
      paper: {
        sx: {
          maxHeight: `min(${alturaMaxima}px, 65vh)`,
        },
      },
    },
  };
}

export function normalizarTextoBusca(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function opcaoCorrespondeBusca(
  opcao: OpcaoCampoSelect,
  termoNormalizado: string,
): boolean {
  if (!termoNormalizado) {
    return true;
  }
  const descNorm = normalizarTextoBusca(opcao.descricao);
  const valNorm = normalizarTextoBusca(String(opcao.valor));
  return descNorm.includes(termoNormalizado) || valNorm.includes(termoNormalizado);
}

export interface CampoBuscaMenuSelectProps {
  valor: string;
  onChange: (novoValor: string) => void;
  placeholder?: string;
}

export const CampoBuscaMenuSelect: React.FC<CampoBuscaMenuSelectProps> = ({
  valor,
  onChange,
  placeholder = 'Buscar...',
}) => {
  let botaoLimpar: React.ReactNode = null;
  if (valor) {
    botaoLimpar = (
      <InputAdornment position="end">
        <IconButton
          size="small"
          aria-label="Limpar busca"
          onClick={(e) => {
            e.stopPropagation();
            onChange('');
          }}
        >
          <ClearIcon fontSize="small" />
        </IconButton>
      </InputAdornment>
    );
  }

  return (
    <ListSubheader
      sx={{
        bgcolor: 'background.paper',
        pt: 1,
        pb: 1,
        lineHeight: 'normal',
        zIndex: 2,
      }}
      onClick={(e) => {
        e.stopPropagation();
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' && e.key !== 'Tab') {
          e.stopPropagation();
        }
      }}
    >
      <TextField
        size="small"
        fullWidth
        autoFocus
        placeholder={placeholder}
        value={valor}
        onChange={(e) => {
          onChange(e.target.value);
        }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" color="action" />
              </InputAdornment>
            ),
            endAdornment: botaoLimpar,
          },
        }}
      />
    </ListSubheader>
  );
};

export const ItemCarregandoMenuSelect: React.FC<{ texto: string }> = ({ texto }) => (
  <MenuItem disabled value="__carregando__">
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.5 }}>
      <CircularProgress size={16} />
      <Typography variant="body2">{texto}</Typography>
    </Box>
  </MenuItem>
);

export const ItemSemResultadosMenuSelect: React.FC = () => (
  <MenuItem disabled value="__sem_resultados__">
    <Typography variant="body2" color="text.secondary">
      Nenhum registro encontrado
    </Typography>
  </MenuItem>
);

export const ItemLimiteResultadosMenuSelect: React.FC<{
  limite: number;
  total: number;
}> = ({ limite, total }) => (
  <MenuItem disabled value="__limite_resultados__">
    <Typography variant="caption" color="text.secondary">
      Exibindo {limite} de {total} opções. Use a busca acima para filtrar.
    </Typography>
  </MenuItem>
);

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
  limpavel?: boolean;
  required?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium';
  helperText?: React.ReactNode;
  error?: boolean;
  fullWidth?: boolean;
  exibirDescricaoNaVisualizacao?: boolean;
  alturaMaximaMenu?: number;
  habilitarBusca?: boolean;
  placeholderBusca?: string;
  limiteOpcoesVisiveis?: number;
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
  habilitarBusca = true,
  placeholderBusca = 'Buscar...',
  limiteOpcoesVisiveis = 150,
  onOpen,
  carregando = false,
  textoCarregando = 'Carregando opções...',
  limpavel = true,
  sx,
}) => {
  const [termoBusca, setTermoBusca] = useState<string>('');

  const termoNormalizado = useMemo(() => normalizarTextoBusca(termoBusca), [termoBusca]);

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

  let itemBusca: React.ReactNode = null;
  if (habilitarBusca && (opcoes.length > 0 || termoBusca.length > 0)) {
    itemBusca = (
      <CampoBuscaMenuSelect
        valor={termoBusca}
        onChange={setTermoBusca}
        placeholder={placeholderBusca}
      />
    );
  }

  let itemCarregando: React.ReactNode = null;
  if (carregando) {
    itemCarregando = <ItemCarregandoMenuSelect texto={textoCarregando} />;
  }

  let totalCorrespondentes = 0;
  let visiveisRenderizados = 0;
  const itensOpcoes: React.ReactNode[] = [];

  opcoes.forEach((opcao) => {
    const corresponde = opcaoCorrespondeBusca(opcao, termoNormalizado);
    const estaSelecionada = String(opcao.valor) === String(valorInput) && valorInput !== '';

    if (corresponde) {
      totalCorrespondentes += 1;
      if (visiveisRenderizados < limiteOpcoesVisiveis) {
        visiveisRenderizados += 1;
        itensOpcoes.push(
          <MenuItem key={opcao.valor} value={opcao.valor}>
            {opcao.descricao}
          </MenuItem>,
        );
      } else if (estaSelecionada) {
        itensOpcoes.push(
          <MenuItem key={opcao.valor} value={opcao.valor} sx={{ display: 'none' }}>
            {opcao.descricao}
          </MenuItem>,
        );
      }
    } else if (estaSelecionada) {
      itensOpcoes.push(
        <MenuItem key={opcao.valor} value={opcao.valor} sx={{ display: 'none' }}>
          {opcao.descricao}
        </MenuItem>,
      );
    }
  });

  let itemVazio: React.ReactNode = null;
  if (!carregando && totalCorrespondentes === 0) {
    itemVazio = <ItemSemResultadosMenuSelect />;
  }

  let itemLimite: React.ReactNode = null;
  if (!carregando && totalCorrespondentes > limiteOpcoesVisiveis) {
    itemLimite = (
      <ItemLimiteResultadosMenuSelect
        limite={limiteOpcoesVisiveis}
        total={totalCorrespondentes}
      />
    );
  }

  let endAdornmentLimpar: React.ReactNode = undefined;
  let sxSelect = sx;

  if (limpavel && !disabled && valorInput !== '') {
    endAdornmentLimpar = (
      <InputAdornment
        position="end"
        sx={{
          position: 'absolute',
          right: 30,
          zIndex: 1,
        }}
      >
        <IconButton
          size="small"
          aria-label="Limpar seleção"
          onMouseDown={(e) => {
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (onChange) {
              onChange('');
            }
          }}
          sx={{ p: 0.25 }}
        >
          <ClearIcon fontSize="small" />
        </IconButton>
      </InputAdornment>
    );

    const estiloEspacoLimpar = {
      '& .MuiSelect-select': {
        pr: '56px !important',
      },
    };
    if (sx) {
      if (Array.isArray(sx)) {
        sxSelect = [estiloEspacoLimpar, ...sx];
      } else {
        sxSelect = [estiloEspacoLimpar, sx as Exclude<SxProps<Theme>, readonly unknown[]>];
      }
    } else {
      sxSelect = estiloEspacoLimpar;
    }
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
        input: {
          endAdornment: endAdornmentLimpar,
        },
        select: {
          onOpen,
          onClose: () => {
            setTermoBusca('');
          },
          MenuProps: criarMenuPropsSelect(alturaMaximaMenu),
        },
      }}
      sx={sxSelect}
    >
      {itemBusca}
      {itemCarregando}
      {itensOpcoes}
      {itemLimite}
      {itemVazio}
    </TextField>
  );
};

export default CampoSelect;
