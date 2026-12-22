import React, { useState } from 'react';
import { Box } from '@mui/material';
import Grid from '@mui/material/Grid2';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { GridColDef } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { FornecedorItem, FornecedorDadosIniciais } from '../../types/fornecedor';
import { AppDataTable } from '../../components/table/AppDataTable';
import {
  criarColunaChip,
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
  CampoSelectMultiplo,
} from '../../components/form';
import { TipoPessoaEnum } from '../../enums/TipoPessoaEnum';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { usePermissao } from '../../hooks/usePermissao';
import {
  ROTULO_EMPRESA_ATIVA,
  STORAGE_KEYS,
} from '../../constants/textos';
import { formatarDocumento, formatarTelefone } from '../../utils/documentos';
import { formatarEmpresaComCnpj } from '../../utils/formatadores';
import { useEstadoPesquisaTela } from '../../hooks/useEstadoPesquisaTela';
import {
  LIMITES_CAMPOS,
  limparCnpjAlfanumerico,
  mascaraDocumento,
} from '../../utils/mascaras';

interface FornecedoresPageProps {
  iniciarPesquisando?: boolean;
}

interface FornecedorFiltrosState {
  nomeRazaoSocial: string;
  nomeFantasia: string;
  tiposPessoa: string[];
  documento: string;
}

const filtrosVazios: FornecedorFiltrosState = {
  nomeRazaoSocial: '',
  nomeFantasia: '',
  tiposPessoa: [],
  documento: '',
};

function montarParametrosPesquisa(filtros: FornecedorFiltrosState): Record<string, any> {
  const params: Record<string, any> = {};

  if (filtros.nomeRazaoSocial.trim()) {
    params.nomeRazaoSocial = filtros.nomeRazaoSocial.trim();
  }
  if (filtros.nomeFantasia.trim()) {
    params.nomeFantasia = filtros.nomeFantasia.trim();
  }
  if (filtros.tiposPessoa.length > 0) {
    params.tiposPessoa = filtros.tiposPessoa;
  }
  const docLimpo = limparCnpjAlfanumerico(filtros.documento);
  if (docLimpo) {
    params.documento = docLimpo;
  }

  return params;
}

export const FornecedoresPage: React.FC<FornecedoresPageProps> = ({
  iniciarPesquisando = true,
}) => {
  const { empresaAtiva } = useAuth();
  const { podeEscrever } = usePermissao(PermissaoEnum.FORNECEDORES_LEITURA, PermissaoEnum.FORNECEDORES_ESCRITA);
  const [recarregarChave, setRecarregarChave] = useState<number>(0);

  const {
    estado,
    setEstado,
    resetTabelaChave,
  } = useEstadoPesquisaTela<FornecedorFiltrosState>({
    storageKey: STORAGE_KEYS.ESTADO_TELA_FORNECEDORES,
    paginationStorageKey: STORAGE_KEYS.PAGINACAO_FORNECEDORES,
    filtrosVazios,
  });

  const {
    filtrosForm,
    filtrosAplicados,
    filtroTermoLocal,
    filtrosAbertos,
    pesquisaAtiva,
  } = estado;

  const setFiltrosForm = (novoForm: FornecedorFiltrosState) => {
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

  const { data: dadosIniciais } = useQuery<FornecedorDadosIniciais>({
    queryKey: ['fornecedores-dados-iniciais'],
    queryFn: async () => {
      const res = await api.get('/fornecedores/dadosIniciais');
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

  const columns: GridColDef<FornecedorItem>[] = [
    criarColunaId<FornecedorItem>({
      rotaVisualizacao: (fornecedorId) => `/fornecedores/visualizar/${fornecedorId}`,
      tooltip: 'Clique para visualizar o fornecedor',
    }),
    criarColunaChip<FornecedorItem>({
      field: 'tipoPessoa',
      headerName: 'Tipo',
      flex: 0.45,
      minWidth: 55,
      obterCor: (valor) => {
        if (valor === TipoPessoaEnum.PJ) {
          return 'primary';
        }
        return 'secondary';
      },
    }),
    criarColunaTexto<FornecedorItem>({
      field: 'documento',
      headerName: 'CPF / CNPJ',
      flex: 1,
      minWidth: 105,
      valueGetter: (_, row) => formatarDocumento(row.documento || '', row.tipoPessoa),
    }),
    criarColunaTexto<FornecedorItem>({
      field: 'nomeRazaoSocial',
      headerName: 'Nome / Razão Social',
      flex: 2,
      minWidth: 140,
    }),
    criarColunaTexto<FornecedorItem>({
      field: 'nomeFantasia',
      headerName: 'Nome Fantasia',
      flex: 1.5,
      minWidth: 120,
    }),
    criarColunaTexto<FornecedorItem>({
      field: 'telefone',
      headerName: 'Telefone',
      flex: 1,
      minWidth: 100,
      valueGetter: (_, row) => formatarTelefone(row.telefone || ''),
    }),
    criarColunaSituacao<FornecedorItem>(),
  ];

  if (!empresaAtiva) {
    return (
      <Box sx={{ p: 3 }}>
        <Alerta
          severity={SeveridadeAlertaEnum.WARNING}
          rotulo="Atenção:"
          texto="Nenhuma empresa ativa selecionada no contexto. Por favor, selecione uma empresa no cabeçalho superior para gerenciar os fornecedores."
        />
      </Box>
    );
  }

  const textoEmpresaAtiva = formatarEmpresaComCnpj(empresaAtiva);

  return (
    <Box>
      <PageHeader
        title="Cadastro de Fornecedores"
        subtitle="Gestão de fornecedores vinculados às entradas e compras de produtos — Delta Lubrificantes"
        actions={
          <>
            <BotaoTooltip
              titulo="Recarregar fornecedores"
              icone={<RefreshIcon />}
              onClick={() => {
                setRecarregarChave((prev) => prev + 1);
              }}
              color="primary"
            />
            <Render podeExibir={podeEscrever}>
              <BotaoAcao
                texto="Novo Fornecedor"
                icone={<AddIcon />}
                to="/fornecedores/novo"
              />
            </Render>
          </>
        }
      />

      <Alerta
        rotulo={ROTULO_EMPRESA_ATIVA}
        texto={textoEmpresaAtiva}
      />

      <CardFiltros
        aberto={filtrosAbertos}
        onToggle={setFiltrosAbertos}
        onLimpar={handleLimparFiltros}
      >
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              autoFocus
              size="small"
              label="Nome / Razão Social"
              valor={filtrosForm.nomeRazaoSocial}
              maxLength={LIMITES_CAMPOS.RAZAO_SOCIAL}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, nomeRazaoSocial: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              size="small"
              label="Nome Fantasia"
              valor={filtrosForm.nomeFantasia}
              maxLength={LIMITES_CAMPOS.NOME_FANTASIA}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, nomeFantasia: val })}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoSelectMultiplo
              size="small"
              label="Tipo de Pessoa"
              valor={filtrosForm.tiposPessoa}
              opcoes={dadosIniciais?.tiposPessoa || []}
              onChange={(vals) => setFiltrosForm({ ...filtrosForm, tiposPessoa: vals })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              size="small"
              label="CPF / CNPJ"
              valor={filtrosForm.documento}
              formatador={(v) => mascaraDocumento(v)}
              maxLength={LIMITES_CAMPOS.CNPJ}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, documento: val })}
            />
          </Grid>
        </Grid>
      </CardFiltros>

      <AppDataTable
        key={resetTabelaChave}
        fetchUrl="/fornecedores"
        storageKey={STORAGE_KEYS.PAGINACAO_FORNECEDORES}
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

export default FornecedoresPage;
