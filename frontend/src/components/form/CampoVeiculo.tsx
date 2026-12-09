import React, { useState, useEffect, useMemo, useRef } from 'react';
import { SxProps, Theme } from '@mui/material';
import { CampoSelect, OpcaoCampoSelect } from './CampoSelect';
import { buscarVeiculosPorPlaca } from '../../services/veiculoService';
import { VeiculoBuscaItem } from '../../types/venda';

export interface CampoVeiculoProps {
  visualizando?: boolean;
  label?: string;
  valor?: string | number | null;
  veiculoSelecionadoInicial?: VeiculoBuscaItem | null;
  minCaracteres?: number;
  limite?: number;
  onChange?: (novoValor: string) => void;
  onSelecionarVeiculo?: (veiculo: VeiculoBuscaItem | null) => void;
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

function formatarDescricaoVeiculo(veiculo: VeiculoBuscaItem): string {
  const detalhes: string[] = [];
  if (veiculo.marcaNome) {
    detalhes.push(veiculo.marcaNome);
  }
  if (veiculo.modeloNome) {
    detalhes.push(veiculo.modeloNome);
  }
  if (veiculo.anoFabricacao) {
    detalhes.push(String(veiculo.anoFabricacao));
  }
  if (veiculo.corNome) {
    detalhes.push(veiculo.corNome);
  }
  if (detalhes.length === 0) {
    return veiculo.placa;
  }
  return `${veiculo.placa} — ${detalhes.join(' · ')}`;
}

/**
 * Select com busca remota de veículos por placa/marca/modelo reutilizando CampoSelect.
 */
export const CampoVeiculo: React.FC<CampoVeiculoProps> = ({
  visualizando = false,
  label = 'Placa / Veículo',
  valor,
  veiculoSelecionadoInicial = null,
  minCaracteres = 2,
  limite = 50,
  onChange,
  onSelecionarVeiculo,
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
  const [resultados, setResultados] = useState<VeiculoBuscaItem[]>([]);
  const [carregando, setCarregando] = useState<boolean>(false);
  const [veiculoSelecionadoCache, setVeiculoSelecionadoCache] = useState<VeiculoBuscaItem | null>(
    veiculoSelecionadoInicial,
  );
  const requisicaoIdRef = useRef<number>(0);

  useEffect(() => {
    if (veiculoSelecionadoInicial) {
      setVeiculoSelecionadoCache(veiculoSelecionadoInicial);
    }
  }, [veiculoSelecionadoInicial]);

  useEffect(() => {
    if (!valor) {
      setVeiculoSelecionadoCache(null);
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
        const lista = await buscarVeiculosPorPlaca(termoLimpo, limite);
        if (requisicaoIdRef.current === reqId) {
          setResultados(lista);
        }
      } catch (err) {
        console.error('Erro ao pesquisar veículos por placa:', err);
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
    const lista: OpcaoCampoSelect[] = resultados.map((veic) => ({
      valor: String(veic.id),
      descricao: formatarDescricaoVeiculo(veic),
    }));

    if (valor && veiculoSelecionadoCache && String(veiculoSelecionadoCache.id) === String(valor)) {
      const jaEstaNaLista = lista.some((o) => String(o.valor) === String(valor));
      if (!jaEstaNaLista) {
        lista.unshift({
          valor: String(veiculoSelecionadoCache.id),
          descricao: formatarDescricaoVeiculo(veiculoSelecionadoCache),
        });
      }
    }

    return lista;
  }, [resultados, valor, veiculoSelecionadoCache]);

  const handleChange = (novoValor: string) => {
    if (onChange) {
      onChange(novoValor);
    }
    if (!novoValor) {
      setVeiculoSelecionadoCache(null);
      if (onSelecionarVeiculo) {
        onSelecionarVeiculo(null);
      }
      return;
    }

    let encontrado = resultados.find((v) => String(v.id) === String(novoValor)) || null;
    if (!encontrado && veiculoSelecionadoCache && String(veiculoSelecionadoCache.id) === String(novoValor)) {
      encontrado = veiculoSelecionadoCache;
    }

    if (encontrado) {
      setVeiculoSelecionadoCache(encontrado);
    }
    if (onSelecionarVeiculo) {
      onSelecionarVeiculo(encontrado);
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
      textoInstrucaoBusca={`Digite pelo menos ${minCaracteres} caracteres da placa, marca ou modelo`}
      placeholderBusca="Buscar placa (ex: ABC1D23)..."
      limiteOpcoesVisiveis={limite}
      onTermoBuscaChange={setTermoBusca}
      carregando={carregando}
      textoCarregando="Buscando veículos..."
      rotaPesquisa="/veiculos"
      textoLinkPesquisa="Abrir tela de veículos"
      tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de veículos"
      sx={sx}
    />
  );
};

export default CampoVeiculo;
