import React, { useState, useEffect, useMemo, useRef } from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoSelect, OpcaoCampoSelect } from './CampoSelect';
import { buscarProdutosPorTermo } from '../../services/produtoService';
import { ProdutoItem } from '../../types/produto';
import { formatarMoeda, formatarQuantidade } from '../../utils/formatadores';

export interface CampoProdutoProps {
  visualizando?: boolean;
  label?: string;
  valor?: string | number | null;
  produtoSelecionadoInicial?: ProdutoItem | null;
  minCaracteres?: number;
  limite?: number;
  onChange?: (novoValor: string) => void;
  onSelecionarProduto?: (produto: ProdutoItem | null) => void;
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

function formatarDescricaoProduto(produto: ProdutoItem): string {
  const partes: string[] = [];
  if (produto.codigo) {
    partes.push(`[${produto.codigo}]`);
  }
  partes.push(produto.nome);
  const detalhes = [produto.tipoProdutoNome, produto.marcaProdutoNome].filter(Boolean);
  if (detalhes.length > 0) {
    partes.push(`(${detalhes.join(' · ')})`);
  }
  const estoqueFmt = `${formatarQuantidade(produto.estoqueAtual)} ${produto.unidadeMedidaNome || ''}`.trim();
  return `${partes.join(' ')} — Estoque: ${estoqueFmt} · ${formatarMoeda(produto.precoVenda)}`;
}

/**
 * Select com busca remota de produtos ativos por código, nome ou tipo reutilizando CampoSelect.
 */
export const CampoProduto: React.FC<CampoProdutoProps> = ({
  visualizando = false,
  label = 'Pesquisar e selecionar produto',
  valor,
  produtoSelecionadoInicial = null,
  minCaracteres = 2,
  limite = 50,
  onChange,
  onSelecionarProduto,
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
  const [resultados, setResultados] = useState<ProdutoItem[]>([]);
  const [carregando, setCarregando] = useState<boolean>(false);
  const [produtoSelecionadoCache, setProdutoSelecionadoCache] = useState<ProdutoItem | null>(
    produtoSelecionadoInicial,
  );
  const requisicaoIdRef = useRef<number>(0);

  useEffect(() => {
    if (produtoSelecionadoInicial) {
      setProdutoSelecionadoCache(produtoSelecionadoInicial);
    }
  }, [produtoSelecionadoInicial]);

  useEffect(() => {
    if (!valor) {
      setProdutoSelecionadoCache(null);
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
        const lista = await buscarProdutosPorTermo(termoLimpo, limite);
        if (requisicaoIdRef.current === reqId) {
          setResultados(lista);
        }
      } catch (err) {
        console.error('Erro ao pesquisar produtos:', err);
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
    const lista: OpcaoCampoSelect[] = resultados.map((produto) => ({
      valor: String(produto.id),
      descricao: formatarDescricaoProduto(produto),
    }));

    if (valor && produtoSelecionadoCache && String(produtoSelecionadoCache.id) === String(valor)) {
      const jaEstaNaLista = lista.some((o) => String(o.valor) === String(valor));
      if (!jaEstaNaLista) {
        lista.unshift({
          valor: String(produtoSelecionadoCache.id),
          descricao: formatarDescricaoProduto(produtoSelecionadoCache),
        });
      }
    }

    return lista;
  }, [resultados, valor, produtoSelecionadoCache]);

  const handleChange = (novoValor: string) => {
    if (onChange) {
      onChange(novoValor);
    }
    if (!novoValor) {
      setProdutoSelecionadoCache(null);
      if (onSelecionarProduto) {
        onSelecionarProduto(null);
      }
      return;
    }

    let encontrado = resultados.find((p) => String(p.id) === String(novoValor)) || null;
    if (!encontrado && produtoSelecionadoCache && String(produtoSelecionadoCache.id) === String(novoValor)) {
      encontrado = produtoSelecionadoCache;
    }

    if (encontrado) {
      setProdutoSelecionadoCache(encontrado);
    }
    if (onSelecionarProduto) {
      onSelecionarProduto(encontrado);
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
      textoInstrucaoBusca={`Digite pelo menos ${minCaracteres} caracteres do código, nome ou tipo`}
      placeholderBusca="Buscar produto..."
      limiteOpcoesVisiveis={limite}
      onTermoBuscaChange={setTermoBusca}
      carregando={carregando}
      textoCarregando="Buscando produtos..."
      rotaPesquisa="/produtos"
      textoLinkPesquisa="Abrir tela de produtos"
      tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de produtos"
      sx={sx}
    />
  );
};

export default CampoProduto;
