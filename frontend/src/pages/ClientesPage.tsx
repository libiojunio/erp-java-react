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
import { useNavigate } from 'react-router-dom';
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
import {
  CampoTexto,
  CampoNumero,
  CampoData,
  CampoTelefone,
  CampoSelectMultiplo,
} from '../components/form';
import { TipoPessoaEnum } from '../enums/TipoPessoaEnum';
import { TipoEnderecoEnum } from '../enums/TipoEnderecoEnum';
import { SeveridadeAlertaEnum } from '../enums/SeveridadeAlertaEnum';
import {
  LABEL_CIDADE_UF,
  LABEL_EMAIL,
  LABEL_NOME_FANTASIA,
  LABEL_SITUACAO,
  ROTULO_EMPRESA_ATIVA,
  STORAGE_KEYS,
} from '../constants/textos';
import { formatarDocumento, formatarTelefone } from '../utils/documentos';
import {
  formatarCidadeUf,
  formatarEmpresaComCnpj,
  valorOuTraco,
} from '../utils/formatadores';
import {
  LIMITES_CAMPOS,
  limparCnpjAlfanumerico,
  limparDigitos,
  mascaraDocumento,
  mascaraEmail,
} from '../utils/mascaras';

interface ClientesPageProps {
  iniciarPesquisando?: boolean;
}

interface ClienteFiltrosState {
  id: string;
  tiposPessoa: string[];
  documento: string;
  nomeRazaoSocial: string;
  nomeFantasia: string;
  inscricaoEstadual: string;
  dataNascimento: string;
  situacoes: string[];
  email: string;
  telefone: string;
  ufs: string[];
  cidade: string;
}

const filtrosVazios: ClienteFiltrosState = {
  id: '',
  tiposPessoa: [],
  documento: '',
  nomeRazaoSocial: '',
  nomeFantasia: '',
  inscricaoEstadual: '',
  dataNascimento: '',
  situacoes: [],
  email: '',
  telefone: '',
  ufs: [],
  cidade: '',
};

function montarParametrosPesquisa(filtros: ClienteFiltrosState): Record<string, any> {
  const params: Record<string, any> = {};

  if (filtros.id.trim()) {
    params.id = Number(filtros.id.trim());
  }
  if (filtros.tiposPessoa.length > 0) {
    params.tiposPessoa = filtros.tiposPessoa;
  }
  const docLimpo = limparCnpjAlfanumerico(filtros.documento);
  if (docLimpo) {
    params.documento = docLimpo;
  }
  if (filtros.nomeRazaoSocial.trim()) {
    params.nomeRazaoSocial = filtros.nomeRazaoSocial.trim();
  }
  if (filtros.nomeFantasia.trim()) {
    params.nomeFantasia = filtros.nomeFantasia.trim();
  }
  if (filtros.inscricaoEstadual.trim()) {
    params.inscricaoEstadual = filtros.inscricaoEstadual.trim();
  }
  if (filtros.dataNascimento.trim()) {
    params.dataNascimento = filtros.dataNascimento.trim();
  }
  if (filtros.situacoes.length > 0) {
    params.situacoes = filtros.situacoes;
  }
  if (filtros.email.trim()) {
    params.email = filtros.email.trim();
  }
  const telLimpo = limparDigitos(filtros.telefone);
  if (telLimpo) {
    params.telefone = telLimpo;
  }
  if (filtros.ufs.length > 0) {
    params.ufs = filtros.ufs;
  }
  if (filtros.cidade.trim()) {
    params.cidade = filtros.cidade.trim();
  }

  return params;
}

export const ClientesPage: React.FC<ClientesPageProps> = ({
  iniciarPesquisando = false,
}) => {
  const { empresaAtiva } = useAuth();
  const navigate = useNavigate();

  const [recarregarChave, setRecarregarChave] = useState<number>(0);
  const [filtroTermoLocal, setFiltroTermoLocal] = useState<string>(() => {
    return sessionStorage.getItem(STORAGE_KEYS.FILTRO_TERMO_CLIENTES) || '';
  });
  const [filtrosAbertos, setFiltrosAbertos] = useState<boolean>(false);
  const [filtrosForm, setFiltrosForm] = useState<ClienteFiltrosState>(filtrosVazios);
  const [filtrosAplicados, setFiltrosAplicados] = useState<Record<string, any>>({});

  const { data: dadosIniciais } = useQuery<ClienteDadosIniciais>({
    queryKey: ['clientes-dados-iniciais'],
    queryFn: async () => {
      const res = await api.get('/clientes/dadosIniciais');
      return res.data?.dados;
    },
  });

  const handleFiltroTermoLocalChange = (valor: string) => {
    setFiltroTermoLocal(valor);
    sessionStorage.setItem(STORAGE_KEYS.FILTRO_TERMO_CLIENTES, valor);
  };

  const handleAplicarFiltros = () => {
    setFiltrosAplicados(montarParametrosPesquisa(filtrosForm));
    if (filtrosAbertos) {
      setFiltrosAbertos(false);
    }
  };

  const handleLimparFiltros = () => {
    setFiltrosForm(filtrosVazios);
    setFiltrosAplicados({});
  };

  const columns: GridColDef<ClienteItem>[] = [
    {
      field: 'id',
      headerName: 'ID',
      width: 80,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => (
        <IdChip
          id={params.value}
          onClick={() => {
            navigate(`/clientes/visualizar/${params.row.id}`);
          }}
          tooltip="Clique para visualizar o cliente"
        />
      ),
    },
    {
      field: 'tipoPessoa',
      headerName: 'Tipo',
      width: 75,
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
      width: 170,
      valueGetter: (_, row) => {
        return formatarDocumento(row.documento, row.tipoPessoa);
      },
    },
    {
      field: 'nomeRazaoSocial',
      headerName: 'Nome / Razão Social',
      flex: 1.2,
      minWidth: 200,
    },
    {
      field: 'nomeFantasia',
      headerName: LABEL_NOME_FANTASIA,
      flex: 0.9,
      minWidth: 150,
      valueGetter: (v) => {
        return valorOuTraco(v);
      },
    },
    {
      field: 'cidadeUf',
      headerName: LABEL_CIDADE_UF,
      width: 140,
      valueGetter: (_, row) => {
        const principal = row.enderecos?.find((e: any) => {
          return e.tipo === TipoEnderecoEnum.PRINCIPAL;
        }) || row.enderecos?.[0];
        if (principal) {
          return formatarCidadeUf(principal.cidade, principal.uf);
        }
        return valorOuTraco(null);
      },
    },
    {
      field: 'email',
      headerName: LABEL_EMAIL,
      width: 190,
      valueGetter: (v) => {
        return valorOuTraco(v);
      },
    },
    {
      field: 'telefone',
      headerName: 'Telefone',
      width: 140,
      valueGetter: (v) => {
        if (v) {
          return formatarTelefone(v);
        }
        return valorOuTraco(null);
      },
    },
    {
      field: 'situacao',
      headerName: LABEL_SITUACAO,
      width: 105,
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
              onClick={() => {
                navigate('/clientes/novo');
              }}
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
            <CampoSelectMultiplo
              size="small"
              label="Tipo de Pessoa"
              valor={filtrosForm.tiposPessoa}
              opcoes={dadosIniciais?.tiposPessoa || []}
              onChange={(vals) => setFiltrosForm({ ...filtrosForm, tiposPessoa: vals })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <CampoTexto
              size="small"
              label="CPF / CNPJ"
              valor={filtrosForm.documento}
              formatador={(v) => mascaraDocumento(v)}
              maxLength={LIMITES_CAMPOS.CNPJ}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, documento: val })}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <CampoTexto
              size="small"
              label="Nome / Razão Social"
              valor={filtrosForm.nomeRazaoSocial}
              maxLength={LIMITES_CAMPOS.RAZAO_SOCIAL}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, nomeRazaoSocial: val })}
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

          <Grid size={{ xs: 12, sm: 4 }}>
            <CampoTexto
              size="small"
              label="Inscrição Estadual"
              valor={filtrosForm.inscricaoEstadual}
              maxLength={LIMITES_CAMPOS.INSCRICAO_ESTADUAL}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, inscricaoEstadual: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <CampoData
              size="small"
              label="Data de Nascimento"
              valor={filtrosForm.dataNascimento}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, dataNascimento: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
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
              type="email"
              label={LABEL_EMAIL}
              valor={filtrosForm.email}
              formatador={mascaraEmail}
              maxLength={LIMITES_CAMPOS.EMAIL}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, email: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTelefone
              size="small"
              valor={filtrosForm.telefone}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, telefone: val })}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoSelectMultiplo
              size="small"
              label="UF (Endereço)"
              valor={filtrosForm.ufs}
              opcoes={dadosIniciais?.ufs || []}
              onChange={(vals) => setFiltrosForm({ ...filtrosForm, ufs: vals })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              size="small"
              label="Cidade (Endereço)"
              valor={filtrosForm.cidade}
              maxLength={LIMITES_CAMPOS.CIDADE}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, cidade: val })}
            />
          </Grid>
        </Grid>
      </CardFiltros>

      <AppDataTable
        fetchUrl="/clientes"
        storageKey={STORAGE_KEYS.PAGINACAO_CLIENTES}
        columns={columns}
        searchPlaceholder="Pesquisar localmente na tabela..."
        searchValue={filtroTermoLocal}
        onSearchChange={handleFiltroTermoLocalChange}
        extraParams={filtrosAplicados}
        onPesquisar={handleAplicarFiltros}
        iniciarPesquisando={iniciarPesquisando}
        reloadTrigger={recarregarChave}
      />
    </Box>
  );
};

export default ClientesPage;
