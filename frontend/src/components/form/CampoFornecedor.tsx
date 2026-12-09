import React, { useState, useEffect, useMemo, useRef } from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoSelect, OpcaoCampoSelect } from './CampoSelect';
import { buscarFornecedoresPorTermo } from '../../services/fornecedorService';
import { FornecedorItem } from '../../types/fornecedor';
import { formatarDocumento } from '../../utils/documentos';

export interface CampoFornecedorProps {
  visualizando?: boolean;
  label?: string;
  valor?: string | number | null;
  fornecedorSelecionadoInicial?: FornecedorItem | null;
  minCaracteres?: number;
  limite?: number;
  onChange?: (novoValor: string) => void;
  onSelecionarFornecedor?: (fornecedor: FornecedorItem | null) => void;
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

function formatarDescricaoFornecedor(fornecedor: FornecedorItem): string {
  const doc = fornecedor.documento ? formatarDocumento(fornecedor.documento) : '';
  return doc ? `${fornecedor.nomeRazaoSocial} (${doc})` : fornecedor.nomeRazaoSocial;
}

/**
 * Select com busca remota de fornecedores ativos por nome, razão social ou CNPJ/CPF reutilizando CampoSelect.
 */
export const CampoFornecedor: React.FC<CampoFornecedorProps> = ({
  visualizando = false,
  label = 'Fornecedor',
  valor,
  fornecedorSelecionadoInicial = null,
  minCaracteres = 2,
  limite = 50,
  onChange,
  onSelecionarFornecedor,
  required = false,
  disabled = false,
  size = 'small',
  helperText,
  error = false,
  fullWidth = true,
  focarBuscaAoAbrir = true,
  alturaMaximaMenu,
  sx,
}) => {
  const [termoBusca, setTermoBusca] = useState<string>('');
  const [resultados, setResultados] = useState<FornecedorItem[]>([]);
  const [carregando, setCarregando] = useState<boolean>(false);
  const [fornecedorSelecionadoCache, setFornecedorSelecionadoCache] = useState<FornecedorItem | null>(
    fornecedorSelecionadoInicial,
  );
  const requisicaoIdRef = useRef<number>(0);

  useEffect(() => {
    if (fornecedorSelecionadoInicial) {
      setFornecedorSelecionadoCache(fornecedorSelecionadoInicial);
    }
  }, [fornecedorSelecionadoInicial]);

  useEffect(() => {
    if (!valor) {
      setFornecedorSelecionadoCache(null);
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
        const lista = await buscarFornecedoresPorTermo(termoLimpo, limite);
        if (requisicaoIdRef.current === reqId) {
          setResultados(lista);
        }
      } catch (err) {
        console.error('Erro ao pesquisar fornecedores:', err);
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

  const opcoes = useMemo<OpcaoCampoSelect[]>(() => {
    const lista: OpcaoCampoSelect[] = resultados.map((fornecedor) => ({
      valor: String(fornecedor.id),
      descricao: formatarDescricaoFornecedor(fornecedor),
    }));

    if (valor && fornecedorSelecionadoCache && String(fornecedorSelecionadoCache.id) === String(valor)) {
      const jaEstaNaLista = lista.some((o) => String(o.valor) === String(valor));
      if (!jaEstaNaLista) {
        lista.unshift({
          valor: String(fornecedorSelecionadoCache.id),
          descricao: formatarDescricaoFornecedor(fornecedorSelecionadoCache),
        });
      }
    }

    return lista;
  }, [resultados, valor, fornecedorSelecionadoCache]);

  const handleChange = (novoValor: string) => {
    if (onChange) {
      onChange(novoValor);
    }
    if (!novoValor) {
      setFornecedorSelecionadoCache(null);
      if (onSelecionarFornecedor) {
        onSelecionarFornecedor(null);
      }
      return;
    }

    let encontrado = resultados.find((f) => String(f.id) === String(novoValor)) || null;
    if (!encontrado && fornecedorSelecionadoCache && String(fornecedorSelecionadoCache.id) === String(novoValor)) {
      encontrado = fornecedorSelecionadoCache;
    }

    if (encontrado) {
      setFornecedorSelecionadoCache(encontrado);
    }
    if (onSelecionarFornecedor) {
      onSelecionarFornecedor(encontrado);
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
      textoInstrucaoBusca={`Digite pelo menos ${minCaracteres} caracteres do nome ou CPF/CNPJ`}
      placeholderBusca="Buscar fornecedor..."
      limiteOpcoesVisiveis={limite}
      onTermoBuscaChange={setTermoBusca}
      carregando={carregando}
      textoCarregando="Buscando fornecedores..."
      rotaPesquisa="/fornecedores"
      textoLinkPesquisa="Abrir tela de fornecedores"
      tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de fornecedores"
      sx={sx}
    />
  );
};

export default CampoFornecedor;
