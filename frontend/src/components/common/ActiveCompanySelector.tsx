import React, { useState, useCallback, useMemo } from 'react';
import {
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
  Box,
  Typography,
  CircularProgress,
} from '@mui/material';
import BusinessIcon from '@mui/icons-material/Business';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Empresa } from '../../types/auth';
import { ApiResponse } from '../../types/comum';
import { obterNomeExibicaoEmpresa } from '../../utils/formatadores';
import { mascaraCnpj } from '../../utils/mascaras';
import { criarMenuPropsSelect } from '../form/CampoSelect';

export const ActiveCompanySelector: React.FC = () => {
  const { empresaAtiva, selecionarEmpresa } = useAuth();
  const [trocando, setTrocando] = useState<boolean>(false);
  const [empresasDisponiveis, setEmpresasDisponiveis] = useState<Empresa[] | null>(null);
  const [carregandoLista, setCarregandoLista] = useState<boolean>(false);

  const carregarEmpresasSobDemanda = useCallback(async () => {
    if (empresasDisponiveis !== null || carregandoLista) {
      return;
    }

    setCarregandoLista(true);
    try {
      const response = await api.get<ApiResponse<Empresa[]>>('/auth/minhas-empresas');
      if (response.data && response.data.dados) {
        setEmpresasDisponiveis(response.data.dados);
      }
    } catch (err) {
      console.warn('Falha ao buscar /auth/minhas-empresas, tentando obter de /auth/me:', err);
      try {
        const meRes = await api.get<ApiResponse<any>>('/auth/me');
        if (meRes.data?.dados?.empresas) {
          setEmpresasDisponiveis(meRes.data.dados.empresas);
        }
      } catch (errFallback) {
        console.error('Falha ao carregar empresas sob demanda:', errFallback);
      }
    } finally {
      setCarregandoLista(false);
    }
  }, [empresasDisponiveis, carregandoLista]);

  const handleChange = async (event: SelectChangeEvent<number | string>) => {
    const novoId = Number(event.target.value);
    if (!novoId || (empresaAtiva && novoId === empresaAtiva.id)) {
      return;
    }

    setTrocando(true);
    try {
      await selecionarEmpresa(novoId);
    } catch (err) {
      console.error('Falha ao alterar empresa ativa:', err);
    } finally {
      setTrocando(false);
    }
  };

  const listaParaExibir = useMemo(() => {
    if (!empresasDisponiveis) {
      if (empresaAtiva) {
        return [empresaAtiva];
      }
      return [];
    }
    if (empresaAtiva && !empresasDisponiveis.some((e) => e.id === empresaAtiva.id)) {
      return [empresaAtiva, ...empresasDisponiveis];
    }
    return empresasDisponiveis;
  }, [empresasDisponiveis, empresaAtiva]);

  let valorSelecionado: number | string = '';
  if (empresaAtiva) {
    valorSelecionado = empresaAtiva.id;
  }

  let itensSelect: React.ReactNode = listaParaExibir.map((emp) => {
    let subtituloCnpj: React.ReactNode = null;
    if (emp.cnpj) {
      subtituloCnpj = (
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          CNPJ: {mascaraCnpj(emp.cnpj)}
        </Typography>
      );
    }
    return (
      <MenuItem key={emp.id} value={emp.id}>
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {obterNomeExibicaoEmpresa(emp)}
          </Typography>
          {subtituloCnpj}
        </Box>
      </MenuItem>
    );
  });

  if (carregandoLista) {
    itensSelect = (
      <MenuItem disabled value="">
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1 }}>
          <CircularProgress size={16} />
          <Typography variant="body2">Carregando empresas...</Typography>
        </Box>
      </MenuItem>
    );
  } else if (listaParaExibir.length === 0) {
    itensSelect = (
      <MenuItem disabled value="">
        <em>Nenhuma empresa disponível</em>
      </MenuItem>
    );
  }

  let conteudoSeletor: React.ReactNode = (
    <FormControl size="small" variant="standard" sx={{ minWidth: { xs: 110, sm: 200 }, maxWidth: { xs: 145, sm: 280 } }}>
      <Select
        value={valorSelecionado}
        onChange={handleChange}
        onOpen={carregarEmpresasSobDemanda}
        displayEmpty
        disableUnderline
        MenuProps={criarMenuPropsSelect()}
        sx={{
          color: '#ffffff',
          fontWeight: 500,
          fontSize: { xs: '0.8rem', sm: '0.875rem' },
          '& .MuiSelect-select': {
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          },
          '& .MuiSelect-icon': { color: '#ffffff' },
        }}
      >
        {itensSelect}
      </Select>
    </FormControl>
  );

  if (trocando) {
    conteudoSeletor = (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2 }}>
        <CircularProgress size={16} sx={{ color: '#ffffff' }} />
        <Typography variant="caption" sx={{ color: '#ffffff' }}>
          Trocando empresa...
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        bgcolor: 'rgba(255, 255, 255, 0.15)',
        px: { xs: 1, sm: 1.5 },
        py: 0.5,
        borderRadius: 1.5,
        maxWidth: { xs: 175, sm: 'none' },
      }}
    >
      <BusinessIcon sx={{ mr: { xs: 0.5, sm: 1 }, color: '#ffffff', fontSize: { xs: 18, sm: 20 }, flexShrink: 0 }} />
      {conteudoSeletor}
    </Box>
  );
};

export default ActiveCompanySelector;
