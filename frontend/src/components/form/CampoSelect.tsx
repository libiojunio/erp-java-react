import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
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
  Link as MuiLink,
  Tooltip,
  SxProps,
  Theme,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { CampoVisualizacao } from '../common/CampoVisualizacao';

export const ALTURA_MAXIMA_MENU_SELECT = 500;

export function criarMenuPropsSelect(
  alturaMaxima: number = ALTURA_MAXIMA_MENU_SELECT,
  onMenuEntered?: () => void,
): Partial<MenuProps> {
  return {
    autoFocus: false,
    MenuListProps: {
      autoFocusItem: false,
    },
    TransitionProps: {
      onEntered: () => {
        if (onMenuEntered) {
          onMenuEntered();
        }
      },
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
  focarAoAbrir?: boolean;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

export const CampoBuscaMenuSelect: React.FC<CampoBuscaMenuSelectProps> = ({
  valor,
  onChange,
  placeholder = 'Buscar...',
  focarAoAbrir = true,
  inputRef,
}) => {
  const internalRef = useRef<HTMLInputElement | null>(null);
  const effectiveRef = inputRef || internalRef;

  const focarInput = useCallback(() => {
    if (!focarAoAbrir || !effectiveRef.current) {
      return;
    }
    effectiveRef.current.focus({ preventScroll: true });
  }, [focarAoAbrir, effectiveRef]);

  useEffect(() => {
    if (!focarAoAbrir) {
      return;
    }
    const rafId = window.requestAnimationFrame(() => {
      focarInput();
    });
    const timerId = window.setTimeout(() => {
      focarInput();
    }, 50);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [focarAoAbrir, focarInput]);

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
            focarInput();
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
        inputRef={effectiveRef}
        size="small"
        fullWidth
        autoFocus={focarAoAbrir}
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

export interface ItemSemResultadosMenuSelectProps {
  rotaPesquisa?: string;
  textoLinkPesquisa?: string;
  tooltipLinkPesquisa?: string;
}

export const ItemSemResultadosMenuSelect: React.FC<ItemSemResultadosMenuSelectProps> = ({
  rotaPesquisa,
  textoLinkPesquisa = 'Abrir tela de pesquisa',
  tooltipLinkPesquisa = 'Abrir tela de pesquisa e cadastro em nova aba',
}) => {
  if (!rotaPesquisa) {
    return (
      <MenuItem disabled value="__sem_resultados__">
        <Typography variant="body2" color="text.secondary">
          Nenhum registro encontrado
        </Typography>
      </MenuItem>
    );
  }

  return (
    <ListSubheader
      disableSticky
      sx={{
        bgcolor: 'transparent',
        lineHeight: 'normal',
        py: 1.25,
        px: 2,
        cursor: 'default',
      }}
      onClick={(e) => {
        e.stopPropagation();
      }}
      onMouseDown={(e) => {
        e.stopPropagation();
      }}
      onKeyDown={(e) => {
        e.stopPropagation();
      }}
    >
      <Typography variant="body2" color="text.secondary" component="div">
        Nenhum registro encontrado -{' '}
        <Tooltip title={tooltipLinkPesquisa} arrow>
          <MuiLink
            href={rotaPesquisa}
            target="_blank"
            rel="noopener noreferrer"
            underline="hover"
            color="primary"
            onClick={(e) => {
              e.stopPropagation();
            }}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              fontWeight: 600,
              verticalAlign: 'baseline',
            }}
          >
            {textoLinkPesquisa}
            <OpenInNewIcon sx={{ fontSize: 14 }} />
          </MuiLink>
        </Tooltip>
      </Typography>
    </ListSubheader>
  );
};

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
  disabled?: boolean;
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
  helperTextErro?: boolean;
  error?: boolean;
  fullWidth?: boolean;
  exibirDescricaoNaVisualizacao?: boolean;
  alturaMaximaMenu?: number;
  habilitarBusca?: boolean;
  focarBuscaAoAbrir?: boolean;
  sempreExibirBusca?: boolean;
  filtrarLocalmente?: boolean;
  termoMinimoBusca?: number;
  textoInstrucaoBusca?: string;
  onTermoBuscaChange?: (novoTermo: string) => void;
  placeholderBusca?: string;
  limiteOpcoesVisiveis?: number;
  onOpen?: () => void;
  carregando?: boolean;
  textoCarregando?: string;
  rotaPesquisa?: string;
  textoLinkPesquisa?: string;
  tooltipLinkPesquisa?: string;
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
  helperTextErro = false,
  error = false,
  fullWidth = true,
  exibirDescricaoNaVisualizacao = false,
  alturaMaximaMenu = ALTURA_MAXIMA_MENU_SELECT,
  habilitarBusca = true,
  focarBuscaAoAbrir = true,
  sempreExibirBusca = false,
  filtrarLocalmente = true,
  termoMinimoBusca = 0,
  textoInstrucaoBusca,
  onTermoBuscaChange,
  placeholderBusca = 'Buscar...',
  limiteOpcoesVisiveis = 150,
  onOpen,
  carregando = false,
  textoCarregando = 'Carregando opções...',
  limpavel = true,
  rotaPesquisa,
  textoLinkPesquisa,
  tooltipLinkPesquisa,
  sx,
}) => {
  const [termoBusca, setTermoBusca] = useState<string>('');
  const [tocado, setTocado] = useState<boolean>(false);
  const buscaInputRef = useRef<HTMLInputElement | null>(null);

  const focarBusca = useCallback(() => {
    if (focarBuscaAoAbrir && buscaInputRef.current) {
      buscaInputRef.current.focus({ preventScroll: true });
    }
  }, [focarBuscaAoAbrir]);

  const atualizarTermoBusca = (novoTermo: string) => {
    setTermoBusca(novoTermo);
    if (onTermoBuscaChange) {
      onTermoBuscaChange(novoTermo);
    }
  };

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
  if (habilitarBusca && (sempreExibirBusca || Boolean(onTermoBuscaChange) || opcoes.length > 0 || termoBusca.length > 0)) {
    itemBusca = (
      <CampoBuscaMenuSelect
        valor={termoBusca}
        onChange={atualizarTermoBusca}
        placeholder={placeholderBusca}
        focarAoAbrir={focarBuscaAoAbrir}
        inputRef={buscaInputRef}
      />
    );
  }

  let itemCarregando: React.ReactNode = null;
  if (carregando) {
    itemCarregando = <ItemCarregandoMenuSelect texto={textoCarregando} />;
  }

  const aguardandoTermoMinimo = termoMinimoBusca > 0 && termoBusca.trim().length < termoMinimoBusca;

  let totalCorrespondentes = 0;
  let visiveisRenderizados = 0;
  const itensOpcoes: React.ReactNode[] = [];

  opcoes.forEach((opcao) => {
    let corresponde = true;
    if (filtrarLocalmente) {
      corresponde = opcaoCorrespondeBusca(opcao, termoNormalizado);
    }
    const estaSelecionada = String(opcao.valor) === String(valorInput) && valorInput !== '';

    if (corresponde && !aguardandoTermoMinimo) {
      totalCorrespondentes += 1;
      if (visiveisRenderizados < limiteOpcoesVisiveis) {
        visiveisRenderizados += 1;
        itensOpcoes.push(
          <MenuItem key={opcao.valor} value={opcao.valor} disabled={Boolean(opcao.disabled)}>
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

  let itemInstrucaoMinimo: React.ReactNode = null;
  if (!carregando && aguardandoTermoMinimo) {
    let msgInstrucao = `Digite pelo menos ${termoMinimoBusca} caracteres para buscar...`;
    if (textoInstrucaoBusca) {
      msgInstrucao = textoInstrucaoBusca;
    }
    itemInstrucaoMinimo = (
      <MenuItem disabled value="__instrucao_minimo__">
        <Typography variant="body2" color="text.secondary">
          {msgInstrucao}
        </Typography>
      </MenuItem>
    );
  }

  let itemVazio: React.ReactNode = null;
  if (!carregando && !aguardandoTermoMinimo && totalCorrespondentes === 0) {
    itemVazio = (
      <ItemSemResultadosMenuSelect
        rotaPesquisa={rotaPesquisa}
        textoLinkPesquisa={textoLinkPesquisa}
        tooltipLinkPesquisa={tooltipLinkPesquisa}
      />
    );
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

  const obrigatorioVazio = tocado && required && !disabled && String(valorInput).trim() === '';
  const errorFinal = Boolean(error || obrigatorioVazio);

  let helperFinal = helperText;
  if (obrigatorioVazio && !helperFinal) {
    helperFinal = 'Selecione uma opção.';
  }

  let formHelperTextSlot: Record<string, any> | undefined = undefined;
  if (helperTextErro) {
    formHelperTextSlot = {
      sx: (theme: any) => ({
        color: `${theme.palette.error.main} !important`,
        fontWeight: 500,
      }),
    };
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
      error={errorFinal}
      helperText={helperFinal}
      onChange={handleChange}
      onBlur={() => setTocado(true)}
      slotProps={{
        input: {
          endAdornment: endAdornmentLimpar,
        },
        formHelperText: formHelperTextSlot,
        select: {
          onOpen,
          onClose: () => {
            setTocado(true);
            atualizarTermoBusca('');
          },
          MenuProps: criarMenuPropsSelect(alturaMaximaMenu, focarBusca),
        },
      }}
      sx={sxSelect}
    >
      {itemBusca}
      {itemCarregando}
      {itemInstrucaoMinimo}
      {itensOpcoes}
      {itemLimite}
      {itemVazio}
    </TextField>
  );
};

export default CampoSelect;
