import React, { useState, useRef } from 'react';
import { CircularProgress, InputAdornment, SxProps, Theme } from '@mui/material';
import { CampoTexto } from './CampoTexto';
import { DICA_CEP_VIACEP } from '../../constants/textos';
import { LIMITES_CAMPOS, limparDigitos, mascaraCep } from '../../utils/mascaras';
import { buscarEnderecoPorCep, EnderecoViaCep } from '../../services/cepService';

export type { EnderecoViaCep };

export interface CampoCepProps {
  visualizando?: boolean;
  label?: string;
  valor?: string | null;
  onChange?: (novoCep: string) => void;
  onEnderecoEncontrado?: (endereco: EnderecoViaCep) => void;
  required?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium';
  fullWidth?: boolean;
  sx?: SxProps<Theme>;
}

export const CampoCep: React.FC<CampoCepProps> = ({
  visualizando = false,
  label = 'CEP',
  valor,
  onChange,
  onEnderecoEncontrado,
  required = false,
  disabled = false,
  size = 'medium',
  fullWidth = true,
  sx,
}) => {
  const [buscando, setBuscando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);
  const ultimoCepConsultadoRef = useRef<string>('');

  const handleChange = (novoValor: string) => {
    setMensagemErro(null);
    if (onChange) {
      onChange(novoValor);
    }
  };

  const handleBlur = async (cepDigitado: string) => {
    if (!onEnderecoEncontrado) {
      return;
    }

    const cepLimpo = limparDigitos(cepDigitado);
    if (cepLimpo.length !== 8) {
      return;
    }

    if (ultimoCepConsultadoRef.current === cepLimpo) {
      return;
    }

    setBuscando(true);
    setMensagemErro(null);
    try {
      const endereco = await buscarEnderecoPorCep(cepLimpo);
      ultimoCepConsultadoRef.current = cepLimpo;
      if (endereco) {
        onEnderecoEncontrado(endereco);
      } else {
        setMensagemErro('CEP não encontrado no ViaCEP.');
      }
    } catch (err) {
      console.warn('Não foi possível autocompletar o CEP via ViaCEP:', err);
    } finally {
      setBuscando(false);
    }
  };

  let helperText = DICA_CEP_VIACEP;
  if (buscando) {
    helperText = 'Consultando CEP...';
  } else if (mensagemErro) {
    helperText = mensagemErro;
  }

  let endAdornment: React.ReactNode = undefined;
  if (buscando) {
    endAdornment = (
      <InputAdornment position="end">
        <CircularProgress size={16} />
      </InputAdornment>
    );
  }

  return (
    <CampoTexto
      visualizando={visualizando}
      label={label}
      valor={valor}
      formatador={mascaraCep}
      maxLength={LIMITES_CAMPOS.CEP}
      placeholder="00000-000"
      onChange={handleChange}
      onBlur={handleBlur}
      required={required}
      disabled={disabled || buscando}
      size={size}
      error={Boolean(mensagemErro)}
      helperText={helperText}
      fullWidth={fullWidth}
      slotProps={{
        input: {
          endAdornment,
        },
      }}
      sx={sx}
    />
  );
};

export default CampoCep;
