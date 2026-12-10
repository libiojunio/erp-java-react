import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Box,
  Paper,
  Popper,
  IconButton,
  InputAdornment,
  Typography,
  Button,
  Divider,
  SxProps,
  Theme,
} from '@mui/material';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { CampoTexto } from './CampoTexto';

export interface CampoDataProps {
  visualizando?: boolean;
  label: string;
  valor?: string | null;
  habilitarHora?: boolean;
  onChange?: (novoValor: string) => void;
  onErroChange?: (temErro: boolean) => void;
  required?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium';
  helperText?: React.ReactNode;
  error?: boolean;
  fullWidth?: boolean;
  sx?: SxProps<Theme>;
}

const MESES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const MESES_CURTOS_PT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

const DIAS_SEMANA_PT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

function formatarIsoParaBr(valor?: string | null, habilitarHora = false): string {
  if (!valor || !valor.trim()) {
    return '';
  }

  const texto = valor.trim();
  const matchIso = texto.match(/^(\d{4})[-/](\d{2})[-/](\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if (matchIso) {
    const dataBr = `${matchIso[3]}/${matchIso[2]}/${matchIso[1]}`;
    if (habilitarHora) {
      const hh = matchIso[4] || '00';
      const mm = matchIso[5] || '00';
      return `${dataBr} ${hh}:${mm}`;
    }
    return dataBr;
  }

  const matchBr = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?/);
  if (matchBr) {
    if (habilitarHora && matchBr[4] && matchBr[5]) {
      return `${matchBr[1]}/${matchBr[2]}/${matchBr[3]} ${matchBr[4]}:${matchBr[5]}`;
    }
    return `${matchBr[1]}/${matchBr[2]}/${matchBr[3]}`;
  }

  return texto;
}

function aplicarMascaraData(valorBruto: string, habilitarHora = false): string {
  const digitos = valorBruto.replace(/\D/g, '').slice(0, habilitarHora ? 12 : 8);

  if (digitos.length <= 2) {
    return digitos;
  }
  if (digitos.length <= 4) {
    return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  }
  const parteData = `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4, 8)}`;
  if (!habilitarHora || digitos.length <= 8) {
    return parteData;
  }
  if (digitos.length <= 10) {
    return `${parteData} ${digitos.slice(8)}`;
  }
  return `${parteData} ${digitos.slice(8, 10)}:${digitos.slice(10, 12)}`;
}

function dataEhValida(dia: number, mes: number, ano: number): boolean {
  if (ano < 1900 || ano > 2100 || mes < 1 || mes > 12 || dia < 1 || dia > 31) {
    return false;
  }
  const dt = new Date(ano, mes - 1, dia);
  return (
    dt.getFullYear() === ano &&
    dt.getMonth() === mes - 1 &&
    dt.getDate() === dia
  );
}

function converterBrParaIso(
  textoBr: string,
  habilitarHora = false,
): { valido: boolean; completo: boolean; iso: string; data?: Date } {
  const limpo = textoBr.trim();
  if (!limpo) {
    return { valido: true, completo: true, iso: '' };
  }

  const tamanhoEsperado = habilitarHora ? 16 : 10;
  if (limpo.length < tamanhoEsperado) {
    return { valido: false, completo: false, iso: '' };
  }

  const match = limpo.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?$/);
  if (!match) {
    return { valido: false, completo: true, iso: '' };
  }

  const dia = Number(match[1]);
  const mes = Number(match[2]);
  const ano = Number(match[3]);

  if (!dataEhValida(dia, mes, ano)) {
    return { valido: false, completo: true, iso: '' };
  }

  const pad = (n: number) => String(n).padStart(2, '0');
  const isoData = `${ano}-${pad(mes)}-${pad(dia)}`;

  if (habilitarHora) {
    const hora = Number(match[4] ?? -1);
    const min = Number(match[5] ?? -1);
    if (hora < 0 || hora > 23 || min < 0 || min > 59) {
      return { valido: false, completo: true, iso: '' };
    }
    return {
      valido: true,
      completo: true,
      iso: `${isoData}T${pad(hora)}:${pad(min)}`,
      data: new Date(ano, mes - 1, dia, hora, min),
    };
  }

  return {
    valido: true,
    completo: true,
    iso: isoData,
    data: new Date(ano, mes - 1, dia),
  };
}

function parseIsoParaDate(valor?: string | null): Date | null {
  if (!valor || !valor.trim()) {
    return null;
  }
  const match = valor.trim().match(/^(\d{4})[-/](\d{2})[-/](\d{2})/);
  if (!match) {
    return null;
  }
  const ano = Number(match[1]);
  const mes = Number(match[2]);
  const dia = Number(match[3]);
  if (!dataEhValida(dia, mes, ano)) {
    return null;
  }
  return new Date(ano, mes - 1, dia);
}

interface CelulaCalendario {
  data: Date;
  mesAtual: boolean;
}

function montarGradeMes(ano: number, mesIndex: number): CelulaCalendario[] {
  const primeiroDiaSemana = new Date(ano, mesIndex, 1).getDay();
  const diasNoMes = new Date(ano, mesIndex + 1, 0).getDate();
  const diasMesAnterior = new Date(ano, mesIndex, 0).getDate();

  const celulas: CelulaCalendario[] = [];

  for (let i = primeiroDiaSemana - 1; i >= 0; i--) {
    celulas.push({
      data: new Date(ano, mesIndex - 1, diasMesAnterior - i),
      mesAtual: false,
    });
  }

  for (let d = 1; d <= diasNoMes; d++) {
    celulas.push({
      data: new Date(ano, mesIndex, d),
      mesAtual: true,
    });
  }

  const restante = 42 - celulas.length;
  for (let d = 1; d <= restante; d++) {
    celulas.push({
      data: new Date(ano, mesIndex + 1, d),
      mesAtual: false,
    });
  }

  return celulas;
}

export const CampoData: React.FC<CampoDataProps> = ({
  visualizando = false,
  label,
  valor,
  habilitarHora = false,
  onChange,
  onErroChange,
  required = false,
  disabled = false,
  size = 'medium',
  helperText,
  error = false,
  fullWidth = true,
  sx,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const popperRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const ultimoIsoRef = useRef<string>('');

  const [textoDigitado, setTextoDigitado] = useState<string>(() =>
    formatarIsoParaBr(valor, habilitarHora),
  );
  const [erroDigitacao, setErroDigitacao] = useState<string | null>(null);
  const [painelAberto, setPainelAberto] = useState<boolean>(false);
  const [modoVisao, setModoVisao] = useState<'dias' | 'meses' | 'anos'>('dias');

  const dataInicial = parseIsoParaDate(valor) || new Date();
  const [anoVisualizado, setAnoVisualizado] = useState<number>(dataInicial.getFullYear());
  const [mesVisualizado, setMesVisualizado] = useState<number>(dataInicial.getMonth());
  const [blocoAnoInicio, setBlocoAnoInicio] = useState<number>(
    Math.floor(dataInicial.getFullYear() / 12) * 12,
  );

  useEffect(() => {
    const valorNormalizado = valor || '';
    if (valorNormalizado === ultimoIsoRef.current) {
      return;
    }
    ultimoIsoRef.current = valorNormalizado;
    setTextoDigitado(formatarIsoParaBr(valorNormalizado, habilitarHora));
    setErroDigitacao(null);

    const parsed = parseIsoParaDate(valorNormalizado);
    if (parsed) {
      setAnoVisualizado(parsed.getFullYear());
      setMesVisualizado(parsed.getMonth());
      setBlocoAnoInicio(Math.floor(parsed.getFullYear() / 12) * 12);
    }
  }, [valor, habilitarHora]);

  useEffect(() => {
    if (!painelAberto) {
      return;
    }
    const handleMouseDownFora = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) {
        return;
      }
      if (containerRef.current?.contains(target) || popperRef.current?.contains(target)) {
        return;
      }
      setPainelAberto(false);
      setModoVisao('dias');
    };

    document.addEventListener('mousedown', handleMouseDownFora);
    return () => {
      document.removeEventListener('mousedown', handleMouseDownFora);
    };
  }, [painelAberto]);

  const notificarErro = (msg: string | null) => {
    setErroDigitacao(msg);
    if (onErroChange) {
      onErroChange(Boolean(msg));
    }
  };

  const handleTextoChange = (novoBruto: string) => {
    const mascarado = aplicarMascaraData(novoBruto, habilitarHora);
    setTextoDigitado(mascarado);

    if (!mascarado.trim()) {
      notificarErro(null);
      ultimoIsoRef.current = '';
      if (onChange) {
        onChange('');
      }
      return;
    }

    const resultado = converterBrParaIso(mascarado, habilitarHora);
    if (!resultado.completo) {
      notificarErro(null);
      return;
    }

    if (!resultado.valido) {
      notificarErro('Data inválida.');
      return;
    }

    notificarErro(null);
    ultimoIsoRef.current = resultado.iso;
    if (resultado.data) {
      setAnoVisualizado(resultado.data.getFullYear());
      setMesVisualizado(resultado.data.getMonth());
      setBlocoAnoInicio(Math.floor(resultado.data.getFullYear() / 12) * 12);
    }
    if (onChange) {
      onChange(resultado.iso);
    }
  };

  const handleBlurInput = () => {
    if (!textoDigitado.trim()) {
      notificarErro(null);
      return;
    }
    const resultado = converterBrParaIso(textoDigitado, habilitarHora);
    if (!resultado.completo) {
      notificarErro('Data incompleta.');
    } else if (!resultado.valido) {
      notificarErro('Data inválida.');
    } else {
      notificarErro(null);
    }
  };

  const handleSelecionarDia = (dataSelecionada: Date, usarHoraDaData = false) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    const dia = pad(dataSelecionada.getDate());
    const mes = pad(dataSelecionada.getMonth() + 1);
    const ano = dataSelecionada.getFullYear();

    let horaParteBr = '';
    let horaParteIso = '';
    if (habilitarHora) {
      let horaStr: string;
      if (usarHoraDaData) {
        horaStr = `${pad(dataSelecionada.getHours())}:${pad(dataSelecionada.getMinutes())}`;
      } else {
        const matchHora = textoDigitado.match(/\s(\d{2}):(\d{2})$/);
        if (matchHora) {
          horaStr = `${matchHora[1]}:${matchHora[2]}`;
        } else {
          const agora = new Date();
          horaStr = `${pad(agora.getHours())}:${pad(agora.getMinutes())}`;
        }
      }
      horaParteBr = ` ${horaStr}`;
      horaParteIso = `T${horaStr}`;
    }

    const novoTexto = `${dia}/${mes}/${ano}${horaParteBr}`;
    const novoIso = `${ano}-${mes}-${dia}${horaParteIso}`;

    setTextoDigitado(novoTexto);
    notificarErro(null);
    ultimoIsoRef.current = novoIso;
    setAnoVisualizado(ano);
    setMesVisualizado(dataSelecionada.getMonth());
    if (onChange) {
      onChange(novoIso);
    }
    if (!habilitarHora || usarHoraDaData) {
      setPainelAberto(false);
      setModoVisao('dias');
      inputRef.current?.focus();
    }
  };

  const handleAlterarHoraMinuto = (novaHora: string, novoMinuto: string) => {
    const baseData = dataSelecionadaAtual || new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const dia = pad(baseData.getDate());
    const mes = pad(baseData.getMonth() + 1);
    const ano = baseData.getFullYear();

    const novoTexto = `${dia}/${mes}/${ano} ${novaHora}:${novoMinuto}`;
    const novoIso = `${ano}-${mes}-${dia}T${novaHora}:${novoMinuto}`;

    setTextoDigitado(novoTexto);
    notificarErro(null);
    ultimoIsoRef.current = novoIso;
    if (onChange) {
      onChange(novoIso);
    }
  };

  const handleLimpar = () => {
    setTextoDigitado('');
    notificarErro(null);
    ultimoIsoRef.current = '';
    if (onChange) {
      onChange('');
    }
    setPainelAberto(false);
    setModoVisao('dias');
    inputRef.current?.focus();
  };

  const handleHoje = () => {
    handleSelecionarDia(new Date(), true);
  };

  const handleAbrirPainelSemTirarFoco = () => {
    if (disabled || visualizando) {
      return;
    }
    const parsed = parseIsoParaDate(ultimoIsoRef.current || valor);
    if (parsed) {
      setAnoVisualizado(parsed.getFullYear());
      setMesVisualizado(parsed.getMonth());
      setBlocoAnoInicio(Math.floor(parsed.getFullYear() / 12) * 12);
    }
    setPainelAberto(true);
  };

  const handleAlternarPainel = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled || visualizando) {
      return;
    }
    const proximo = !painelAberto;
    if (proximo) {
      const parsed = parseIsoParaDate(ultimoIsoRef.current || valor);
      if (parsed) {
        setAnoVisualizado(parsed.getFullYear());
        setMesVisualizado(parsed.getMonth());
        setBlocoAnoInicio(Math.floor(parsed.getFullYear() / 12) * 12);
      }
    } else {
      setModoVisao('dias');
    }
    setPainelAberto(proximo);
    inputRef.current?.focus();
  };

  const handleNavegarAnterior = () => {
    if (modoVisao === 'dias') {
      if (mesVisualizado === 0) {
        setMesVisualizado(11);
        setAnoVisualizado((prev) => prev - 1);
      } else {
        setMesVisualizado((prev) => prev - 1);
      }
      return;
    }
    if (modoVisao === 'meses') {
      setAnoVisualizado((prev) => prev - 1);
      return;
    }
    setBlocoAnoInicio((prev) => prev - 12);
  };

  const handleNavegarProximo = () => {
    if (modoVisao === 'dias') {
      if (mesVisualizado === 11) {
        setMesVisualizado(0);
        setAnoVisualizado((prev) => prev + 1);
      } else {
        setMesVisualizado((prev) => prev + 1);
      }
      return;
    }
    if (modoVisao === 'meses') {
      setAnoVisualizado((prev) => prev + 1);
      return;
    }
    setBlocoAnoInicio((prev) => prev + 12);
  };

  const dataSelecionadaAtual = useMemo(() => {
    const parsedDigitado = converterBrParaIso(textoDigitado, habilitarHora);
    if (parsedDigitado.valido && parsedDigitado.data) {
      return parsedDigitado.data;
    }
    return parseIsoParaDate(valor);
  }, [textoDigitado, habilitarHora, valor]);

  const horaAtualTexto = useMemo(() => {
    const matchHora = textoDigitado.match(/\s(\d{2}):(\d{2})$/);
    if (matchHora) {
      return { hora: matchHora[1], minuto: matchHora[2] };
    }
    const matchValor = (valor || '').match(/[T ](\d{2}):(\d{2})/);
    if (matchValor) {
      return { hora: matchValor[1], minuto: matchValor[2] };
    }
    return { hora: '00', minuto: '00' };
  }, [textoDigitado, valor]);

  const celulas = useMemo(
    () => montarGradeMes(anoVisualizado, mesVisualizado),
    [anoVisualizado, mesVisualizado],
  );

  const hoje = new Date();
  const placeholder = habilitarHora ? 'dd/mm/aaaa hh:mm' : 'dd/mm/aaaa';
  const maxLength = habilitarHora ? 16 : 10;
  const valorVisualizacao = formatarIsoParaBr(valor, habilitarHora);

  const erroFinal = Boolean(error || erroDigitacao);
  const helperFinal = erroDigitacao || helperText;

  if (visualizando) {
    return (
      <CampoTexto
        visualizando
        label={label}
        valor={valorVisualizacao}
        valorVisualizacao={valorVisualizacao}
        size={size}
        fullWidth={fullWidth}
        sx={sx}
      />
    );
  }

  let tituloCabecalhoCalendario = `${MESES_PT[mesVisualizado]} ${anoVisualizado}`;
  if (modoVisao === 'meses') {
    tituloCabecalhoCalendario = `${anoVisualizado}`;
  } else if (modoVisao === 'anos') {
    tituloCabecalhoCalendario = `${blocoAnoInicio} – ${blocoAnoInicio + 11}`;
  }

  const anosGrade = Array.from({ length: 12 }, (_, idx) => blocoAnoInicio + idx);

  return (
    <Box ref={containerRef} sx={{ width: fullWidth ? '100%' : 'auto', position: 'relative' }}>
      <CampoTexto
        label={label}
        valor={textoDigitado}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={handleTextoChange}
        onBlur={handleBlurInput}
        onKeyDown={(e) => {
          if (e.key === 'Escape' || e.key === 'Tab') {
            setPainelAberto(false);
            setModoVisao('dias');
          }
        }}
        required={required}
        disabled={disabled}
        size={size}
        helperText={helperFinal}
        helperTextErro={erroFinal}
        error={erroFinal}
        fullWidth={fullWidth}
        slotProps={{
          htmlInput: {
            ref: inputRef,
            inputMode: 'numeric',
            onClick: handleAbrirPainelSemTirarFoco,
            onFocus: handleAbrirPainelSemTirarFoco,
          },
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  aria-label="Selecionar data no calendário"
                  disabled={disabled}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleAlternarPainel}
                  edge="end"
                >
                  <CalendarTodayIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
        sx={sx}
      />

      <Popper
        ref={popperRef}
        open={painelAberto && !disabled}
        anchorEl={containerRef.current}
        placement="bottom-start"
        sx={{ zIndex: (theme) => theme.zIndex.modal + 2, pt: 0.5 }}
      >
        <Paper
          elevation={6}
          onMouseDown={(e) => e.preventDefault()}
          sx={{
            width: 288,
            p: 1.5,
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
            <IconButton size="small" onClick={handleNavegarAnterior} aria-label="Período anterior">
              <ChevronLeftIcon fontSize="small" />
            </IconButton>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {modoVisao === 'dias' ? (
                <>
                  <Button
                    size="small"
                    onClick={() => setModoVisao('meses')}
                    sx={{ minWidth: 0, px: 0.75, fontWeight: 700, color: 'text.primary' }}
                  >
                    {MESES_PT[mesVisualizado]}
                  </Button>
                  <Button
                    size="small"
                    onClick={() => {
                      setBlocoAnoInicio(Math.floor(anoVisualizado / 12) * 12);
                      setModoVisao('anos');
                    }}
                    sx={{ minWidth: 0, px: 0.75, fontWeight: 700, color: 'text.primary' }}
                  >
                    {anoVisualizado}
                  </Button>
                </>
              ) : (
                <Button
                  size="small"
                  onClick={() => setModoVisao('dias')}
                  sx={{ minWidth: 0, px: 1, fontWeight: 700, color: 'text.primary' }}
                >
                  {tituloCabecalhoCalendario}
                </Button>
              )}
            </Box>

            <IconButton size="small" onClick={handleNavegarProximo} aria-label="Próximo período">
              <ChevronRightIcon fontSize="small" />
            </IconButton>
          </Box>

          {modoVisao === 'dias' && (
            <>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', mb: 0.5 }}>
                {DIAS_SEMANA_PT.map((diaSemana, idx) => (
                  <Typography
                    key={idx}
                    variant="caption"
                    sx={{ color: 'text.secondary', fontWeight: 700, py: 0.5 }}
                  >
                    {diaSemana}
                  </Typography>
                ))}
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.25 }}>
                {celulas.map((celula, idx) => {
                  const ehSelecionado = Boolean(
                    dataSelecionadaAtual &&
                      dataSelecionadaAtual.getFullYear() === celula.data.getFullYear() &&
                      dataSelecionadaAtual.getMonth() === celula.data.getMonth() &&
                      dataSelecionadaAtual.getDate() === celula.data.getDate(),
                  );
                  const ehHoje =
                    hoje.getFullYear() === celula.data.getFullYear() &&
                    hoje.getMonth() === celula.data.getMonth() &&
                    hoje.getDate() === celula.data.getDate();

                  let corTexto = celula.mesAtual ? 'text.primary' : 'text.disabled';
                  if (ehSelecionado) {
                    corTexto = '#ffffff';
                  }

                  return (
                    <Button
                      key={idx}
                      size="small"
                      onClick={() => handleSelecionarDia(celula.data)}
                      sx={{
                        minWidth: 0,
                        width: 34,
                        height: 34,
                        p: 0,
                        mx: 'auto',
                        borderRadius: '50%',
                        fontSize: '0.8rem',
                        fontWeight: ehSelecionado || ehHoje ? 700 : 400,
                        color: corTexto,
                        bgcolor: ehSelecionado
                          ? (theme) => (theme.palette.mode === 'dark' ? 'primary.dark' : 'primary.main')
                          : 'transparent',
                        border: ehHoje && !ehSelecionado ? '1px solid' : 'none',
                        borderColor: 'primary.main',
                        '&:hover': {
                          bgcolor: ehSelecionado
                            ? (theme) => (theme.palette.mode === 'dark' ? '#25267a' : 'primary.dark')
                            : 'action.hover',
                        },
                      }}
                    >
                      {celula.data.getDate()}
                    </Button>
                  );
                })}
              </Box>
            </>
          )}

          {modoVisao === 'meses' && (
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0.75, py: 1 }}>
              {MESES_CURTOS_PT.map((nomeMes, idx) => {
                const selecionado = idx === mesVisualizado;
                return (
                  <Button
                    key={nomeMes}
                    size="small"
                    variant={selecionado ? 'contained' : 'text'}
                    color={selecionado ? 'primary' : 'inherit'}
                    onClick={() => {
                      setMesVisualizado(idx);
                      setModoVisao('dias');
                    }}
                    sx={{ borderRadius: 1.5, py: 0.75, fontWeight: selecionado ? 700 : 500 }}
                  >
                    {nomeMes}
                  </Button>
                );
              })}
            </Box>
          )}

          {modoVisao === 'anos' && (
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0.75, py: 1 }}>
              {anosGrade.map((ano) => {
                const selecionado = ano === anoVisualizado;
                return (
                  <Button
                    key={ano}
                    size="small"
                    variant={selecionado ? 'contained' : 'text'}
                    color={selecionado ? 'primary' : 'inherit'}
                    onClick={() => {
                      setAnoVisualizado(ano);
                      setModoVisao('meses');
                    }}
                    sx={{ borderRadius: 1.5, py: 0.75, fontWeight: selecionado ? 700 : 500 }}
                  >
                    {ano}
                  </Button>
                );
              })}
            </Box>
          )}

          {habilitarHora && (
            <>
              <Divider sx={{ my: 1 }} />
              <Box
                onMouseDown={(e) => e.stopPropagation()}
                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}
              >
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                  Horário:
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Box
                    component="select"
                    aria-label="Hora"
                    value={horaAtualTexto.hora}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                      handleAlterarHoraMinuto(e.target.value, horaAtualTexto.minuto)
                    }
                    sx={{
                      px: 1,
                      py: 0.5,
                      borderRadius: 1,
                      border: '1px solid',
                      borderColor: 'divider',
                      bgcolor: 'background.paper',
                      color: 'text.primary',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {Array.from({ length: 24 }, (_, idx) => {
                      const val = String(idx).padStart(2, '0');
                      return (
                        <option key={val} value={val}>
                          {val}
                        </option>
                      );
                    })}
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    :
                  </Typography>
                  <Box
                    component="select"
                    aria-label="Minutos"
                    value={horaAtualTexto.minuto}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                      handleAlterarHoraMinuto(horaAtualTexto.hora, e.target.value)
                    }
                    sx={{
                      px: 1,
                      py: 0.5,
                      borderRadius: 1,
                      border: '1px solid',
                      borderColor: 'divider',
                      bgcolor: 'background.paper',
                      color: 'text.primary',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {Array.from({ length: 60 }, (_, idx) => {
                      const val = String(idx).padStart(2, '0');
                      return (
                        <option key={val} value={val}>
                          {val}
                        </option>
                      );
                    })}
                  </Box>
                </Box>
              </Box>
            </>
          )}

          <Divider sx={{ my: 1 }} />

          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button size="small" color="inherit" onClick={handleLimpar}>
              Limpar
            </Button>
            <Button size="small" onClick={handleHoje}>
              {habilitarHora ? 'Agora' : 'Hoje'}
            </Button>
          </Box>
        </Paper>
      </Popper>
    </Box>
  );
};

export default CampoData;
