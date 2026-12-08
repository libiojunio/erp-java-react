import React, { useState } from 'react';
import {
  Box,
  Chip,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { GridColDef } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { ClienteItem, ClienteDadosIniciais } from '../types';
import { AppDataTable } from '../components/table/AppDataTable';
import { IdChip } from '../components/table/IdChip';
import { PageHeader } from '../components/layout/PageHeader';
import { CardFiltros } from '../components/layout/CardFiltros';
import { Alerta } from '../components/common/Alerta';
import { BotaoTooltip } from '../components/common/BotaoTooltip';
import { BotaoAcao } from '../components/common/BotaoAcao';
import { SituacaoChip } from '../components/common/SituacaoChip';
import { TextoExpansivel } from '../components/common/TextoExpansivel';
import {
  CampoTexto,
  CampoSelectMultiplo,
} from '../components/form';
import { TipoPessoaEnum } from '../enums/TipoPessoaEnum';
import { SeveridadeAlertaEnum } from '../enums/SeveridadeAlertaEnum';
import {
  LABEL_SITUACAO,
  ROTULO_EMPRESA_ATIVA,
  STORAGE_KEYS,
} from '../constants/textos';
import { formatarDocumento } from '../utils/documentos';
import { formatarEmpresaComCnpj } from '../utils/formatadores';
import { useEstadoPesquisaTela } from '../hooks/useEstadoPesquisaTela';
import {
  LIMITES_CAMPOS,
  limparCnpjAlfanumerico,
  mascaraDocumento,
} from '../utils/mascaras';

interface ClientesPageProps {
  iniciarPesquisando?: boolean;
}

interface ClienteFiltrosState {
  nomeRazaoSocial: string;
  nome: string;
  tiposPessoa: string[];
  documento: string;
}

const filtrosVazios: ClienteFiltrosState = {
  nomeRazaoSocial: '',
  nome: '',
  tiposPessoa: [],
  documento: '',
};

function montarParametrosPesquisa(filtros: ClienteFiltrosState): Record<string, any> {
  const params: Record<string, any> = {};

  if (filtros.nomeRazaoSocial.trim()) {
    params.nomeRazaoSocial = filtros.nomeRazaoSocial.trim();
  }
  if (filtros.nome.trim()) {
    params.nome = filtros.nome.trim();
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

export const ClientesPage: React.FC<ClientesPageProps> = ({
  iniciarPesquisando = true,
}) => {
  const { empresaAtiva } = useAuth();
  const [recarregarChave, setRecarregarChave] = useState<number>(0);

  const {
    estado,
    setEstado,
    resetTabelaChave,
  } = useEstadoPesquisaTela<ClienteFiltrosState>({
    storageKey: STORAGE_KEYS.ESTADO_TELA_CLIENTES,
    paginationStorageKey: STORAGE_KEYS.PAGINACAO_CLIENTES,
    filtrosVazios,
  });

  const {
    filtrosForm,
    filtrosAplicados,
    filtroTermoLocal,
    filtrosAbertos,
    pesquisaAtiva,
  } = estado;

  const setFiltrosForm = (novoForm: ClienteFiltrosState) => {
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

  const { data: dadosIniciais } = useQuery<ClienteDadosIniciais>({
    queryKey: ['clientes-dados-iniciais'],
    queryFn: async () => {
      const res = await api.get('/clientes/dadosIniciais');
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

  const columns: GridColDef<ClienteItem>[] = [
    {
      field: 'id',
      headerName: 'ID',
      flex: 0.45,
      minWidth: 58,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => (
        <IdChip
          id={params.value}
          to={`/clientes/visualizar/${params.row.id}`}
          tooltip="Clique para visualizar o cliente"
        />
      ),
    },
    {
      field: 'tipoPessoa',
      headerName: 'Tipo',
      flex: 0.45,
      minWidth: 55,
      renderCell: (params) => {
        let corTipo: 'primary' | 'secondary' = 'secondary';
        if (params.value === TipoPessoaEnum.PJ) {
          corTipo = 'primary';
        }
        return (
          <Chip
            label={params.value}
            size="small"
            color={corTipo}
            variant="outlined"
            sx={{ fontWeight: 600 }}
          />
        );
      },
    },
    {
      field: 'documento',
      headerName: 'CPF / CNPJ',
      flex: 1,
      minWidth: 95,
      valueGetter: (_, row) => {
        return formatarDocumento(row.documento, row.tipoPessoa);
      },
    },
    {
      field: 'nomeRazaoSocial',
      headerName: 'Nome / Razão Social',
      flex: 2,
      minWidth: 120,
      renderCell: (params) => (
        <TextoExpansivel texto={params.value} />
      ),
    },
    {
      field: 'situacao',
      headerName: LABEL_SITUACAO,
      flex: 0.65,
      minWidth: 75,
      renderCell: (params) => (
        <SituacaoChip situacao={params.value} corInativo="error" />
      ),
    },
  ];

  if (!empresaAtiva) {
    return (
      <Box sx={{ p: 3 }}>
        <Alerta
          severity={SeveridadeAlertaEnum.WARNING}
          rotulo="Atenção:"
          texto="Nenhuma empresa ativa selecionada no contexto. Por favor, selecione uma empresa no cabeçalho superior para gerenciar os clientes."
        />
      </Box>
    );
  }

  const textoEmpresaAtiva = formatarEmpresaComCnpj(empresaAtiva);

  return (
    <Box>
      <PageHeader
        title="Cadastro de Clientes"
        subtitle="Gestão unificada de clientes (Pessoa Física e Jurídica) com isolamento multiempresa"
        actions={
          <>
            <BotaoTooltip
              titulo="Recarregar clientes"
              icone={<RefreshIcon />}
              onClick={() => {
                setRecarregarChave((prev) => prev + 1);
              }}
              color="primary"
            />
            <BotaoAcao
              texto="Novo Cliente"
              icone={<AddIcon />}
              to="/clientes/novo"
            />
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
              size="small"
              label="Razão Social"
              valor={filtrosForm.nomeRazaoSocial}
              maxLength={LIMITES_CAMPOS.RAZAO_SOCIAL}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, nomeRazaoSocial: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              size="small"
              label="Nome"
              valor={filtrosForm.nome}
              maxLength={LIMITES_CAMPOS.RAZAO_SOCIAL}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, nome: val })}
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
        fetchUrl="/clientes"
        storageKey={STORAGE_KEYS.PAGINACAO_CLIENTES}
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

export default ClientesPage;
