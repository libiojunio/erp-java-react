import React, { useState } from 'react';
import { Box, Chip, FormControlLabel, Checkbox } from '@mui/material';
import Grid from '@mui/material/Grid2';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { GridColDef } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { ProdutoItem, ProdutoDadosIniciais } from '../../types/produto';
import { AppDataTable } from '../../components/table/AppDataTable';
import {
  criarColunaId,
  criarColunaSituacao,
  criarColunaTexto,
} from '../../components/table/colunasTabela';
import { PageHeader } from '../../components/layout/PageHeader';
import { CardFiltros } from '../../components/layout/CardFiltros';
import { Alerta } from '../../components/common/Alerta';
import { BotaoTooltip } from '../../components/common/BotaoTooltip';
import { BotaoAcao } from '../../components/common/BotaoAcao';
import { Render } from '../../components/common/Render';
import {
  CampoTexto,
  CampoSelect,
  CampoSituacao,
} from '../../components/form';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { usePermissao } from '../../hooks/usePermissao';
import {
  ROTULO_EMPRESA_ATIVA,
  STORAGE_KEYS,
} from '../../constants/textos';
import {
  formatarEmpresaComCnpj,
  formatarMoeda,
  formatarQuantidade,
} from '../../utils/formatadores';
import { useEstadoPesquisaTela } from '../../hooks/useEstadoPesquisaTela';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

interface ProdutosPageProps {
  iniciarPesquisando?: boolean;
}

interface ProdutoFiltrosState {
  codigo: string;
  nome: string;
  tipoProdutoId: string;
  marcaProdutoId: string;
  situacoes: string[];
  apenasEstoqueBaixo: boolean;
}

const filtrosVazios: ProdutoFiltrosState = {
  codigo: '',
  nome: '',
  tipoProdutoId: '',
  marcaProdutoId: '',
  situacoes: [],
  apenasEstoqueBaixo: false,
};

function montarParametrosPesquisa(filtros: ProdutoFiltrosState): Record<string, any> {
  const params: Record<string, any> = {};

  if (filtros.codigo.trim()) {
    params.codigo = filtros.codigo.trim();
  }
  if (filtros.nome.trim()) {
    params.nome = filtros.nome.trim();
  }
  if (filtros.tipoProdutoId) {
    params.tipoProdutoId = filtros.tipoProdutoId;
  }
  if (filtros.marcaProdutoId) {
    params.marcaProdutoId = filtros.marcaProdutoId;
  }
  if (filtros.situacoes.length > 0) {
    params.situacoes = filtros.situacoes;
  }
  if (filtros.apenasEstoqueBaixo) {
    params.apenasEstoqueBaixo = true;
  }

  return params;
}

export const ProdutosPage: React.FC<ProdutosPageProps> = ({
  iniciarPesquisando = true,
}) => {
  const { empresaAtiva } = useAuth();
  const { podeEscrever } = usePermissao(PermissaoEnum.PRODUTOS_LEITURA, PermissaoEnum.PRODUTOS_ESCRITA);
  const [recarregarChave, setRecarregarChave] = useState<number>(0);

  const {
    estado,
    setEstado,
    resetTabelaChave,
  } = useEstadoPesquisaTela<ProdutoFiltrosState>({
    storageKey: STORAGE_KEYS.ESTADO_TELA_PRODUTOS,
    paginationStorageKey: STORAGE_KEYS.PAGINACAO_PRODUTOS,
    filtrosVazios,
  });

  const {
    filtrosForm,
    filtrosAplicados,
    filtroTermoLocal,
    filtrosAbertos,
    pesquisaAtiva,
  } = estado;

  const setFiltrosForm = (novoForm: ProdutoFiltrosState) => {
    setEstado((prev) => ({
      ...prev,
      filtrosForm: novoForm,
    }));
  };

  const setFiltrosAbertos = (aberto: boolean) => {
    setEstado((prev) => ({
      ...prev,
      filtrosAbertos: aberto,
    }));
  };

  const { data: dadosIniciais } = useQuery<ProdutoDadosIniciais>({
    queryKey: ['produtos-dados-iniciais'],
    queryFn: async () => {
      const res = await api.get('/produtos/dadosIniciais');
      return res.data?.dados;
    },
  });

  const handleFiltroTermoLocalChange = (valor: string) => {
    setEstado((prev) => ({
      ...prev,
      filtroTermoLocal: valor,
    }));
  };

  const handleAplicarFiltros = () => {
    setEstado((prev) => ({
      ...prev,
      filtrosAplicados: montarParametrosPesquisa(prev.filtrosForm),
      pesquisaAtiva: true,
    }));
  };

  const handleLimparFiltros = () => {
    setEstado((prev) => ({
      ...prev,
      filtrosForm: filtrosVazios,
      filtrosAplicados: {},
      pesquisaAtiva: true,
    }));
  };

  const columns: GridColDef<ProdutoItem>[] = [
    criarColunaId<ProdutoItem>({
      rotaVisualizacao: (produtoId) => `/produtos/visualizar/${produtoId}`,
      tooltip: 'Clique para visualizar o produto e histórico de estoque',
      flex: 0.45,
      minWidth: 55,
    }),
    criarColunaTexto<ProdutoItem>({
      field: 'codigo',
      headerName: 'Código',
      flex: 0.8,
      minWidth: 80,
    }),
    criarColunaTexto<ProdutoItem>({
      field: 'nome',
      headerName: 'Produto',
      flex: 1.8,
      minWidth: 140,
    }),
    criarColunaTexto<ProdutoItem>({
      field: 'tipoProdutoNome',
      headerName: 'Tipo',
      flex: 0.95,
      minWidth: 95,
    }),
    criarColunaTexto<ProdutoItem>({
      field: 'marcaProdutoNome',
      headerName: 'Marca',
      flex: 0.9,
      minWidth: 90,
    }),
    {
      field: 'estoqueAtual',
      headerName: 'Estoque',
      flex: 0.9,
      minWidth: 95,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => {
        const baixo = Boolean(params.row.estoqueBaixo);
        const label = `${formatarQuantidade(params.row.estoqueAtual)} ${params.row.unidadeMedidaNome || ''}`.trim();
        return (
          <Chip
            label={label}
            size="small"
            color={baixo ? 'warning' : 'success'}
            variant="outlined"
            sx={{ fontWeight: 700 }}
          />
        );
      },
    },
    criarColunaTexto<ProdutoItem>({
      field: 'ultimoCusto',
      headerName: 'Preço de Custo',
      flex: 0.9,
      minWidth: 95,
      align: 'right',
      valueGetter: (_, row) => formatarMoeda(row.ultimoCusto),
    }),
    criarColunaTexto<ProdutoItem>({
      field: 'precoVenda',
      headerName: 'Preço de Venda',
      flex: 0.9,
      minWidth: 95,
      align: 'right',
      valueGetter: (_, row) => formatarMoeda(row.precoVenda),
    }),
    criarColunaSituacao<ProdutoItem>(),
  ];

  if (!empresaAtiva) {
    return (
      <Box sx={{ p: 3 }}>
        <Alerta
          severity={SeveridadeAlertaEnum.WARNING}
          rotulo="Atenção:"
          texto="Nenhuma empresa ativa selecionada no contexto."
        />
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="Cadastro de Produtos"
        subtitle="Gestão de produtos, estoque e histórico de custos pagos — Delta Lubrificantes"
        actions={
          <>
            <BotaoTooltip
              titulo="Recarregar produtos"
              icone={<RefreshIcon />}
              onClick={() => {
                setRecarregarChave((prev) => prev + 1);
              }}
              color="primary"
            />
            <Render podeExibir={podeEscrever}>
              <BotaoAcao
                texto="Novo Produto"
                icone={<AddIcon />}
                to="/produtos/novo"
              />
            </Render>
          </>
        }
      />

      <Alerta
        rotulo={ROTULO_EMPRESA_ATIVA}
        texto={formatarEmpresaComCnpj(empresaAtiva)}
      />

      <CardFiltros
        aberto={filtrosAbertos}
        onToggle={setFiltrosAbertos}
        onLimpar={handleLimparFiltros}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, sm: 4 }}>
            <CampoTexto
              autoFocus
              size="small"
              label="Nome do Produto"
              valor={filtrosForm.nome}
              maxLength={LIMITES_CAMPOS.NOME_PRODUTO}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, nome: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 2 }}>
            <CampoTexto
              size="small"
              label="Código / SKU"
              valor={filtrosForm.codigo}
              maxLength={LIMITES_CAMPOS.CODIGO_PRODUTO}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, codigo: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <CampoSelect
              size="small"
              label="Tipo de Produto"
              valor={filtrosForm.tipoProdutoId}
              opcoes={dadosIniciais?.tiposProduto || []}
              rotaPesquisa="/tipos-produto"
              textoLinkPesquisa="Abrir tela de tipos de produto"
              tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de tipos de produto"
              onChange={(val) => setFiltrosForm({ ...filtrosForm, tipoProdutoId: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <CampoSelect
              size="small"
              label="Marca do Produto"
              valor={filtrosForm.marcaProdutoId}
              opcoes={dadosIniciais?.marcasProduto || []}
              rotaPesquisa="/marcas-produto"
              textoLinkPesquisa="Abrir tela de marcas de produto"
              tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de marcas de produto"
              onChange={(val) => setFiltrosForm({ ...filtrosForm, marcaProdutoId: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoSituacao
              multiplo
              size="small"
              label="Situação"
              valor={filtrosForm.situacoes}
              onChange={(vals) => setFiltrosForm({ ...filtrosForm, situacoes: vals })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={filtrosForm.apenasEstoqueBaixo}
                  onChange={(e) => setFiltrosForm({ ...filtrosForm, apenasEstoqueBaixo: e.target.checked })}
                />
              }
              label="Mostrar apenas produtos com estoque baixo ou zerado"
            />
          </Grid>
        </Grid>
      </CardFiltros>

      <AppDataTable
        key={resetTabelaChave}
        fetchUrl="/produtos"
        storageKey={STORAGE_KEYS.PAGINACAO_PRODUTOS}
        columns={columns}
        searchValue={filtroTermoLocal}
        onSearchChange={handleFiltroTermoLocalChange}
        extraParams={filtrosAplicados}
        onPesquisar={handleAplicarFiltros}
        iniciarPesquisando={iniciarPesquisando || pesquisaAtiva}
        reloadTrigger={recarregarChave}
      />
    </Box>
  );
};

export default ProdutosPage;
