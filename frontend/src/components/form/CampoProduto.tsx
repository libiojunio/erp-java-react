import React, { useState, useEffect, useMemo, useRef } from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoSelect, OpcaoCampoSelect } from './CampoSelect';
import { buscarPecasPorTermo } from '../../services/pecaService';
import { PecaItem } from '../../types/peca';
import { formatarMoeda, formatarQuantidade } from '../../utils/formatadores';

export interface CampoPecaProps {
  visualizando?: boolean;
  label?: string;
  valor?: string | number | null;
  pecaSelecionadaInicial?: PecaItem | null;
  minCaracteres?: number;
  limite?: number;
  onChange?: (novoValor: string) => void;
  onSelecionarPeca?: (peca: PecaItem | null) => void;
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

function formatarDescricaoPeca(peca: PecaItem): string {
  const partes: string[] = [];
  if (peca.codigo) {
    partes.push(`[${peca.codigo}]`);
  }
  partes.push(peca.nome);
  const detalhes = [peca.tipoPecaNome, peca.marcaPecaNome].filter(Boolean);
  if (detalhes.length > 0) {
    partes.push(`(${detalhes.join(' · ')})`);
  }
  const estoqueFmt = `${formatarQuantidade(peca.estoqueAtual)} ${peca.unidadeMedidaNome || ''}`.trim();
  return `${partes.join(' ')} — Estoque: ${estoqueFmt} · ${formatarMoeda(peca.precoVenda)}`;
}

/**
 * Select com busca remota de produtos ativos por código, nome ou tipo reutilizando CampoSelect.
 */
export const CampoProduto: React.FC<CampoPecaProps> = ({
  visualizando = false,
  label = 'Pesquisar e selecionar produto',
  valor,
  pecaSelecionadaInicial = null,
  minCaracteres = 2,
  limite = 50,
  onChange,
  onSelecionarPeca,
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
  const [resultados, setResultados] = useState<PecaItem[]>([]);
  const [carregando, setCarregando] = useState<boolean>(false);
  const [pecaSelecionadaCache, setPecaSelecionadaCache] = useState<PecaItem | null>(
    pecaSelecionadaInicial,
  );
  const requisicaoIdRef = useRef<number>(0);

  useEffect(() => {
    if (pecaSelecionadaInicial) {
      setPecaSelecionadaCache(pecaSelecionadaInicial);
    }
  }, [pecaSelecionadaInicial]);

  useEffect(() => {
    if (!valor) {
      setPecaSelecionadaCache(null);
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
        const lista = await buscarPecasPorTermo(termoLimpo, limite);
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
    const lista: OpcaoCampoSelect[] = resultados.map((peca) => ({
      valor: String(peca.id),
      descricao: formatarDescricaoPeca(peca),
    }));

    if (valor && pecaSelecionadaCache && String(pecaSelecionadaCache.id) === String(valor)) {
      const jaEstaNaLista = lista.some((o) => String(o.valor) === String(valor));
      if (!jaEstaNaLista) {
        lista.unshift({
          valor: String(pecaSelecionadaCache.id),
          descricao: formatarDescricaoPeca(pecaSelecionadaCache),
        });
      }
    }

    return lista;
  }, [resultados, valor, pecaSelecionadaCache]);

  const handleChange = (novoValor: string) => {
    if (onChange) {
      onChange(novoValor);
    }
    if (!novoValor) {
      setPecaSelecionadaCache(null);
      if (onSelecionarPeca) {
        onSelecionarPeca(null);
      }
      return;
    }

    let encontrado = resultados.find((p) => String(p.id) === String(novoValor)) || null;
    if (!encontrado && pecaSelecionadaCache && String(pecaSelecionadaCache.id) === String(novoValor)) {
      encontrado = pecaSelecionadaCache;
    }

    if (encontrado) {
      setPecaSelecionadaCache(encontrado);
    }
    if (onSelecionarPeca) {
      onSelecionarPeca(encontrado);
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

export const CampoPeca = CampoProduto;
export default CampoProduto;
