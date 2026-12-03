import React, { useState } from 'react';
import { Box } from '@mui/material';
import Grid from '@mui/material/Grid2';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { GridColDef } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { EmpresaItem, EmpresaDadosIniciais } from '../types';
import { AppDataTable } from '../components/table/AppDataTable';
import { IdChip } from '../components/table/IdChip';
import { PageHeader } from '../components/layout/PageHeader';
import { CardFiltros } from '../components/layout/CardFiltros';
import { BotaoTooltip } from '../components/common/BotaoTooltip';
import { BotaoAcao } from '../components/common/BotaoAcao';
import { SituacaoChip } from '../components/common/SituacaoChip';
import {
  CampoTexto,
  CampoNumero,
  CampoSelectMultiplo,
  CampoUfCidade,
} from '../components/form';
import {
  LABEL_CIDADE_UF,
  LABEL_CNPJ,
  LABEL_NOME_FANTASIA,
  LABEL_SITUACAO,
  STORAGE_KEYS,
} from '../constants/textos';
import { formatarCnpj } from '../utils/documentos';
import { formatarCidadeUf, valorOuTraco } from '../utils/formatadores';
import { useEstadoPesquisaTela } from '../hooks/useEstadoPesquisaTela';
import {
  LIMITES_CAMPOS,
  limparCnpjAlfanumerico,
  limparDigitos,
  mascaraCep,
} from '../utils/mascaras';

interface EmpresasPageProps {
  iniciarPesquisando?: boolean;
}

interface EmpresaFiltrosState {
  id: string;
  cnpj: string;
  inscricaoEstadual: string;
  razaoSocial: string;
  nomeFantasia: string;
  situacoes: string[];
  ufs: string[];
  cep: string;
  logradouro: string;
  numero: string;
  bairro: string;
  cidades: string[];
  complemento: string;
}

const filtrosVazios: EmpresaFiltrosState = {
  id: '',
  cnpj: '',
  inscricaoEstadual: '',
  razaoSocial: '',
  nomeFantasia: '',
  situacoes: [],
  ufs: [],
  cep: '',
  logradouro: '',
  numero: '',
  bairro: '',
  cidades: [],
  complemento: '',
};

function montarParametrosPesquisa(filtros: EmpresaFiltrosState): Record<string, any> {
  const params: Record<string, any> = {};

  if (filtros.id.trim()) {
    params.id = Number(filtros.id.trim());
  }
  const cnpjLimpo = limparCnpjAlfanumerico(filtros.cnpj);
  if (cnpjLimpo) {
    params.cnpj = cnpjLimpo;
  }
  if (filtros.inscricaoEstadual.trim()) {
    params.inscricaoEstadual = filtros.inscricaoEstadual.trim();
  }
  if (filtros.razaoSocial.trim()) {
    params.razaoSocial = filtros.razaoSocial.trim();
  }
  if (filtros.nomeFantasia.trim()) {
    params.nomeFantasia = filtros.nomeFantasia.trim();
  }
  if (filtros.situacoes.length > 0) {
    params.situacoes = filtros.situacoes;
  }
  if (filtros.ufs.length > 0) {
    params.ufs = filtros.ufs;
  }
  const cepLimpo = limparDigitos(filtros.cep);
  if (cepLimpo) {
    params.cep = cepLimpo;
  }
  if (filtros.logradouro.trim()) {
    params.logradouro = filtros.logradouro.trim();
  }
  if (filtros.numero.trim()) {
    params.numero = filtros.numero.trim();
  }
  if (filtros.bairro.trim()) {
    params.bairro = filtros.bairro.trim();
  }
  if (filtros.cidades.length > 0) {
    params.cidades = filtros.cidades;
  }
  if (filtros.complemento.trim()) {
    params.complemento = filtros.complemento.trim();
  }

  return params;
}

export const EmpresasPage: React.FC<EmpresasPageProps> = ({
  iniciarPesquisando = false,
}) => {
  const [recarregarChave, setRecarregarChave] = useState<number>(0);

  const {
    estado,
    setEstado,
    resetTabelaChave,
  } = useEstadoPesquisaTela<EmpresaFiltrosState>({
    storageKey: STORAGE_KEYS.ESTADO_TELA_EMPRESAS,
    paginationStorageKey: STORAGE_KEYS.PAGINACAO_EMPRESAS,
    filtrosVazios,
  });

  const {
    filtrosForm,
    filtrosAplicados,
    filtroTermoLocal,
    filtrosAbertos,
    pesquisaAtiva,
  } = estado;

  const setFiltrosForm = (novoForm: EmpresaFiltrosState) => {
    setEstado((prev) => ({
      ...prev,
      filtrosForm: novoForm,
    }));
  };

  const setFiltroTermoLocal = (valor: string) => {
    setEstado((prev) => ({
      ...prev,
      filtroTermoLocal: valor,
    }));
  };

  const setFiltrosAbertos = (aberto: boolean) => {
    setEstado((prev) => ({
      ...prev,
      filtrosAbertos: aberto,
    }));
  };

  const { data: dadosIniciais } = useQuery<EmpresaDadosIniciais>({
    queryKey: ['empresas-dados-iniciais'],
    queryFn: async () => {
      const res = await api.get('/empresas/dadosIniciais');
      return res.data?.dados;
    },
  });

  const handleAplicarFiltros = () => {
    setEstado((prev) => ({
      ...prev,
      filtrosAplicados: montarParametrosPesquisa(prev.filtrosForm),
      pesquisaAtiva: true,
      filtrosAbertos: false,
    }));
  };

  const handleLimparFiltros = () => {
    setEstado((prev) => ({
      ...prev,
      filtrosForm: filtrosVazios,
      filtrosAplicados: {},
    }));
  };

  const columns: GridColDef<EmpresaItem>[] = [
    {
      field: 'id',
      headerName: 'ID',
      width: 80,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => (
        <IdChip
          id={params.value}
          to={`/empresas/visualizar/${params.row.id}`}
          tooltip="Clique para visualizar a empresa"
        />
      ),
    },
    {
      field: 'cnpj',
      headerName: LABEL_CNPJ,
      width: 175,
      valueGetter: (_, row) => {
        return formatarCnpj(row.cnpj);
      },
    },
    { field: 'razaoSocial', headerName: 'Razão Social', flex: 1, minWidth: 220 },
    {
      field: 'nomeFantasia',
      headerName: LABEL_NOME_FANTASIA,
      width: 180,
      valueGetter: (v) => {
        return valorOuTraco(v);
      },
    },
    {
      field: 'localizacao',
      headerName: LABEL_CIDADE_UF,
      width: 160,
      valueGetter: (_, row) => {
        return formatarCidadeUf(row.cidade, row.uf);
      },
    },
    {
      field: 'situacao',
      headerName: LABEL_SITUACAO,
      width: 110,
      renderCell: (params) => (
        <SituacaoChip situacao={params.value} corInativo="error" />
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Gerenciamento de Empresas"
        subtitle="Administração das filiais e unidades organizacionais (Acesso Restrito ao Perfil ADMIN)"
        actions={
          <>
            <BotaoTooltip
              titulo="Recarregar Lista"
              icone={<RefreshIcon />}
              onClick={() => {
                setRecarregarChave((prev) => prev + 1);
              }}
              color="primary"
            />
            <BotaoAcao
              texto="Nova Empresa"
              icone={<AddIcon />}
              to="/empresas/novo"
            />
          </>
        }
      />

      <CardFiltros
        aberto={filtrosAbertos}
        onToggle={setFiltrosAbertos}
        onLimpar={handleLimparFiltros}
      >
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <CampoNumero
              size="small"
              label="ID"
              min={1}
              valor={filtrosForm.id}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, id: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <CampoTexto
              size="small"
              label={LABEL_CNPJ}
              valor={filtrosForm.cnpj}
              formatador={formatarCnpj}
              maxLength={LIMITES_CAMPOS.CNPJ}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, cnpj: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <CampoTexto
              size="small"
              label="Inscrição Estadual"
              valor={filtrosForm.inscricaoEstadual}
              maxLength={LIMITES_CAMPOS.INSCRICAO_ESTADUAL}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, inscricaoEstadual: val })}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <CampoTexto
              size="small"
              label="Razão Social"
              valor={filtrosForm.razaoSocial}
              maxLength={LIMITES_CAMPOS.RAZAO_SOCIAL}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, razaoSocial: val })}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <CampoTexto
              size="small"
              label={LABEL_NOME_FANTASIA}
              valor={filtrosForm.nomeFantasia}
              maxLength={LIMITES_CAMPOS.NOME_FANTASIA}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, nomeFantasia: val })}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoSelectMultiplo
              size="small"
              label={LABEL_SITUACAO}
              valor={filtrosForm.situacoes}
              opcoes={dadosIniciais?.situacoes || []}
              onChange={(vals) => setFiltrosForm({ ...filtrosForm, situacoes: vals })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              size="small"
              label="CEP"
              valor={filtrosForm.cep}
              formatador={mascaraCep}
              maxLength={LIMITES_CAMPOS.CEP}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, cep: val })}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <CampoUfCidade
              multiplo
              size="small"
              labelUf="UF"
              labelCidade="Cidade"
              ufs={filtrosForm.ufs}
              cidades={filtrosForm.cidades}
              onChange={({ ufs, cidades }) => {
                setFiltrosForm({ ...filtrosForm, ufs, cidades });
              }}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <CampoTexto
              size="small"
              label="Logradouro"
              valor={filtrosForm.logradouro}
              maxLength={LIMITES_CAMPOS.LOGRADOURO}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, logradouro: val })}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              size="small"
              label="Número"
              valor={filtrosForm.numero}
              maxLength={LIMITES_CAMPOS.NUMERO}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, numero: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              size="small"
              label="Bairro"
              valor={filtrosForm.bairro}
              maxLength={LIMITES_CAMPOS.BAIRRO}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, bairro: val })}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <CampoTexto
              size="small"
              label="Complemento"
              valor={filtrosForm.complemento}
              maxLength={LIMITES_CAMPOS.COMPLEMENTO}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, complemento: val })}
            />
          </Grid>
        </Grid>
      </CardFiltros>

      <AppDataTable
        key={resetTabelaChave}
        fetchUrl="/empresas"
        storageKey={STORAGE_KEYS.PAGINACAO_EMPRESAS}
        columns={columns}
        searchValue={filtroTermoLocal}
        onSearchChange={setFiltroTermoLocal}
        extraParams={filtrosAplicados}
        onPesquisar={handleAplicarFiltros}
        iniciarPesquisando={iniciarPesquisando || pesquisaAtiva}
        reloadTrigger={recarregarChave}
      />
    </Box>
  );
};

export default EmpresasPage;
