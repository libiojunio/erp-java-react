import React, { useState, useEffect, useMemo, useRef } from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoSelect, OpcaoCampoSelect } from './CampoSelect';
import { buscarClientesPorNome } from '../../services/clienteService';
import { ClienteItem } from '../../types/cliente';
import { formatarDocumento } from '../../utils/documentos';

export interface CampoClienteProps {
  visualizando?: boolean;
  label?: string;
  valor?: string | number | null;
  clienteSelecionadoInicial?: ClienteItem | null;
  clientesDesabilitadosIds?: number[];
  minCaracteres?: number;
  limite?: number;
  onChange?: (novoValor: string) => void;
  onSelecionarCliente?: (cliente: ClienteItem | null) => void;
  required?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium';
  helperText?: React.ReactNode;
  error?: boolean;
  fullWidth?: boolean;
  focarBuscaAoAbrir?: boolean;
  alturaMaximaMenu?: number;
  sx?: SxProps<Theme>;
}

function formatarDescricaoCliente(cliente: ClienteItem, jaVinculado: boolean): string {
  const docFormatado = formatarDocumento(cliente.documento || '', cliente.tipoPessoa);
  let sufixoDoc = '';
  if (docFormatado) {
    sufixoDoc = ` — ${docFormatado}`;
  }
  let sufixoVinculado = '';
  if (jaVinculado) {
    sufixoVinculado = ' (Já vinculado)';
  }
  return `${cliente.nomeRazaoSocial}${sufixoDoc}${sufixoVinculado}`;
}

/**
 * Componente independente para busca e seleção de Cliente por nome reutilizando o CampoSelect.
 * Não salva cache localmente: pesquisa no backend a partir de 3 caracteres e limita a 50 registros.
 */
export const CampoCliente: React.FC<CampoClienteProps> = ({
  visualizando = false,
  label = 'Pesquisar e selecionar cliente',
  valor,
  clienteSelecionadoInicial = null,
  clientesDesabilitadosIds = [],
  minCaracteres = 3,
  limite = 50,
  onChange,
  onSelecionarCliente,
  required = false,
  disabled = false,
  size = 'medium',
  helperText,
  error = false,
  fullWidth = true,
  focarBuscaAoAbrir = true,
  alturaMaximaMenu,
  sx,
}) => {
  const [termoBusca, setTermoBusca] = useState<string>('');
  const [resultados, setResultados] = useState<ClienteItem[]>([]);
  const [carregando, setCarregando] = useState<boolean>(false);
  const [clienteSelecionadoCache, setClienteSelecionadoCache] = useState<ClienteItem | null>(
    clienteSelecionadoInicial,
  );
  const requisicaoIdRef = useRef<number>(0);

  useEffect(() => {
    if (clienteSelecionadoInicial) {
      setClienteSelecionadoCache(clienteSelecionadoInicial);
    }
  }, [clienteSelecionadoInicial]);

  useEffect(() => {
    if (!valor) {
      setClienteSelecionadoCache(null);
    }
  }, [valor]);

  useEffect(() => {
    const termoLimpo = termoBusca.trim();
    if (termoLimpo.length < minCaracteres) {
      setResultados([]);
      setCarregando(false);
      return;
    }

    const reqId = requisicaoIdRef.current + 1;
    requisicaoIdRef.current = reqId;
    setCarregando(true);

    const timer = window.setTimeout(async () => {
      try {
        const lista = await buscarClientesPorNome(termoLimpo, limite);
        if (requisicaoIdRef.current === reqId) {
          setResultados(lista);
        }
      } catch (err) {
        console.error('Erro ao pesquisar clientes por nome:', err);
        if (requisicaoIdRef.current === reqId) {
          setResultados([]);
        }
      } finally {
        if (requisicaoIdRef.current === reqId) {
          setCarregando(false);
        }
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
    };
  }, [termoBusca, minCaracteres, limite]);

  const idsDesabilitados = useMemo(() => new Set(clientesDesabilitadosIds), [clientesDesabilitadosIds]);

  const opcoes = useMemo<OpcaoCampoSelect[]>(() => {
    const lista = resultados.map((cli) => {
      const jaVinculado = idsDesabilitados.has(cli.id);
      return {
        valor: String(cli.id),
        descricao: formatarDescricaoCliente(cli, jaVinculado),
        disabled: jaVinculado,
      };
    });

    if (valor && clienteSelecionadoCache && String(clienteSelecionadoCache.id) === String(valor)) {
      const jaEstaNaLista = lista.some((o) => String(o.valor) === String(valor));
      if (!jaEstaNaLista) {
        lista.unshift({
          valor: String(clienteSelecionadoCache.id),
          descricao: formatarDescricaoCliente(clienteSelecionadoCache, false),
          disabled: false,
        });
      }
    }

    return lista;
  }, [resultados, idsDesabilitados, valor, clienteSelecionadoCache]);

  const handleChange = (novoValor: string) => {
    if (onChange) {
      onChange(novoValor);
    }
    if (!novoValor) {
      setClienteSelecionadoCache(null);
      if (onSelecionarCliente) {
        onSelecionarCliente(null);
      }
      return;
    }

    let encontrado = resultados.find((c) => String(c.id) === String(novoValor)) || null;
    if (!encontrado && clienteSelecionadoCache && String(clienteSelecionadoCache.id) === String(novoValor)) {
      encontrado = clienteSelecionadoCache;
    }

    if (encontrado) {
      setClienteSelecionadoCache(encontrado);
    }
    if (onSelecionarCliente) {
      onSelecionarCliente(encontrado);
    }
  };

  return (
    <CampoSelect
      visualizando={visualizando}
      label={label}
      valor={valor}
      opcoes={opcoes}
      onChange={handleChange}
      required={required}
      disabled={disabled}
      size={size}
      helperText={helperText}
      error={error}
      fullWidth={fullWidth}
      exibirDescricaoNaVisualizacao
      focarBuscaAoAbrir={focarBuscaAoAbrir}
      alturaMaximaMenu={alturaMaximaMenu}
      sempreExibirBusca
      filtrarLocalmente={false}
      termoMinimoBusca={minCaracteres}
      textoInstrucaoBusca={`Digite pelo menos ${minCaracteres} caracteres para buscar (máx. ${limite} registros)`}
      placeholderBusca="Buscar cliente por nome..."
      limiteOpcoesVisiveis={limite}
      onTermoBuscaChange={setTermoBusca}
      carregando={carregando}
      textoCarregando="Buscando clientes..."
      rotaPesquisa="/clientes"
      textoLinkPesquisa="Abrir tela de clientes"
      tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de clientes"
      sx={sx}
    />
  );
};

export default CampoCliente;
