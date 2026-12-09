import React, { useState, useMemo, useRef, useCallback } from 'react';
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
  FormHelperText,
  SelectChangeEvent,
  SxProps,
  Theme,
} from '@mui/material';
import CancelIcon from '@mui/icons-material/Cancel';
import { CampoVisualizacao } from '../common/CampoVisualizacao';
import {
  ALTURA_MAXIMA_MENU_SELECT,
  CampoBuscaMenuSelect,
  criarMenuPropsSelect,
  ItemCarregandoMenuSelect,
  ItemLimiteResultadosMenuSelect,
  ItemSemResultadosMenuSelect,
  normalizarTextoBusca,
  OpcaoCampoSelect,
  opcaoCorrespondeBusca,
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
  helperTextErro?: boolean;
  error?: boolean;
  fullWidth?: boolean;
  alturaMaximaMenu?: number;
  habilitarBusca?: boolean;
  focarBuscaAoAbrir?: boolean;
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
  helperTextErro = false,
  error = false,
  fullWidth = true,
  alturaMaximaMenu = ALTURA_MAXIMA_MENU_SELECT,
  habilitarBusca = true,
  focarBuscaAoAbrir = true,
  placeholderBusca = 'Buscar...',
  limiteOpcoesVisiveis = 150,
  onOpen,
  carregando = false,
  textoCarregando = 'Carregando opções...',
  rotaPesquisa,
  textoLinkPesquisa,
  tooltipLinkPesquisa,
  sx,
}) => {
  const [termoBusca, setTermoBusca] = useState<string>('');
  const [tocado, setTocado] = useState<boolean>(false);
  const termoNormalizado = useMemo(() => normalizarTextoBusca(termoBusca), [termoBusca]);
  const buscaInputRef = useRef<HTMLInputElement | null>(null);

  const focarBusca = useCallback(() => {
    if (focarBuscaAoAbrir && buscaInputRef.current) {
      buscaInputRef.current.focus({ preventScroll: true });
    }
  }, [focarBuscaAoAbrir]);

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

  const handleRemoverItem = (itemParaRemover: string) => {
    if (!onChange || disabled) {
      return;
    }
    const restantes = valoresString.filter((item) => item !== itemParaRemover);
    onChange(restantes);
  };

  const renderValoresSelecionados = (selected: string[]) => {
    if (!selected || selected.length === 0) {
      return null;
    }
    return (
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
        {selected.map((item) => {
          let onDeleteChip: (() => void) | undefined = undefined;
          if (!disabled) {
            onDeleteChip = () => {
              handleRemoverItem(item);
            };
          }

          return (
            <Chip
              key={item}
              label={obterDescricao(item)}
              size="small"
              onDelete={onDeleteChip}
              deleteIcon={
                <CancelIcon
                  onMouseDown={(e) => {
                    e.stopPropagation();
                  }}
                />
              }
              sx={{ height: 20, fontSize: '0.75rem' }}
            />
          );
        })}
      </Box>
    );
  };

  let itemBusca: React.ReactNode = null;
  if (habilitarBusca && (opcoes.length > 0 || termoBusca.length > 0)) {
    itemBusca = (
      <CampoBuscaMenuSelect
        valor={termoBusca}
        onChange={setTermoBusca}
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

  let totalCorrespondentes = 0;
  let visiveisRenderizados = 0;
  const itensOpcoes: React.ReactNode[] = [];

  opcoes.forEach((opcao) => {
    const chave = String(opcao.valor);
    const selecionado = valoresString.includes(chave);
    const corresponde = opcaoCorrespondeBusca(opcao, termoNormalizado);

    if (corresponde) {
      totalCorrespondentes += 1;
      if (visiveisRenderizados < limiteOpcoesVisiveis) {
        visiveisRenderizados += 1;
        itensOpcoes.push(
          <MenuItem key={chave} value={chave}>
            <Checkbox checked={selecionado} size="small" />
            <ListItemText primary={opcao.descricao} />
          </MenuItem>,
        );
      } else if (selecionado) {
        itensOpcoes.push(
          <MenuItem key={chave} value={chave} sx={{ display: 'none' }}>
            <Checkbox checked={selecionado} size="small" />
            <ListItemText primary={opcao.descricao} />
          </MenuItem>,
        );
      }
    } else if (selecionado) {
      itensOpcoes.push(
        <MenuItem key={chave} value={chave} sx={{ display: 'none' }}>
          <Checkbox checked={selecionado} size="small" />
          <ListItemText primary={opcao.descricao} />
        </MenuItem>,
      );
    }
  });

  let itemVazio: React.ReactNode = null;
  if (!carregando && totalCorrespondentes === 0) {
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

  const obrigatorioVazio = tocado && required && !disabled && valoresString.length === 0;
  const errorFinal = Boolean(error || obrigatorioVazio);

  let helperFinal = helperText;
  if (obrigatorioVazio && !helperFinal) {
    helperFinal = 'Selecione ao menos uma opção.';
  }

  let sxHelperText = undefined;
  if (helperTextErro) {
    sxHelperText = (theme: any) => ({
      color: `${theme.palette.error.main} !important`,
      fontWeight: 500,
    });
  }

  return (
    <FormControl
      fullWidth={fullWidth}
      size={size}
      required={required}
      disabled={disabled}
      error={errorFinal}
      sx={sx}
    >
      <InputLabel>{label}</InputLabel>
      <Select
        multiple
        value={valoresString}
        onChange={handleChange}
        onOpen={onOpen}
        onBlur={() => setTocado(true)}
        onClose={() => {
          setTocado(true);
          setTermoBusca('');
        }}
        input={<OutlinedInput label={label} />}
        renderValue={renderValoresSelecionados}
        MenuProps={criarMenuPropsSelect(alturaMaximaMenu, focarBusca)}
      >
        {itemBusca}
        {itemCarregando}
        {itensOpcoes}
        {itemLimite}
        {itemVazio}
      </Select>
      <Render podeExibir={helperFinal}>
        <FormHelperText sx={sxHelperText}>{helperFinal}</FormHelperText>
      </Render>
    </FormControl>
  );
};

export default CampoSelectMultiplo;
