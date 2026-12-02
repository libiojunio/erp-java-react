import React, { useState } from 'react';
import {
  Box,
  Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { GridColDef } from '@mui/x-data-grid';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ClienteItem } from '../types';
import { AppDataTable } from '../components/table/AppDataTable';
import { IdChip } from '../components/table/IdChip';
import { PageHeader } from '../components/layout/PageHeader';
import { Alerta } from '../components/common/Alerta';
import { BotaoTooltip } from '../components/common/BotaoTooltip';
import { BotaoAcao } from '../components/common/BotaoAcao';
import { SituacaoChip } from '../components/common/SituacaoChip';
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

interface ClientesPageProps {
  iniciarPesquisando?: boolean;
}

export const ClientesPage: React.FC<ClientesPageProps> = ({
  iniciarPesquisando = true,
}) => {
  const { empresaAtiva } = useAuth();
  const navigate = useNavigate();

  const [recarregarChave, setRecarregarChave] = useState<number>(0);
  const [filtroTermo, setFiltroTermo] = useState<string>(() => {
    return sessionStorage.getItem(STORAGE_KEYS.FILTRO_TERMO_CLIENTES) || '';
  });

  const handleFiltroTermoChange = (valor: string) => {
    setFiltroTermo(valor);
    sessionStorage.setItem(STORAGE_KEYS.FILTRO_TERMO_CLIENTES, valor);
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
        <SituacaoChip situacao={params.value} />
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

      <AppDataTable
        fetchUrl="/clientes"
        storageKey={STORAGE_KEYS.PAGINACAO_CLIENTES}
        columns={columns}
        searchPlaceholder="Pesquisar por Razão Social, Nome Fantasia ou CPF/CNPJ..."
        searchValue={filtroTermo}
        onSearchChange={handleFiltroTermoChange}
        iniciarPesquisando={iniciarPesquisando}
        reloadTrigger={recarregarChave}
      />
    </Box>
  );
};

export default ClientesPage;
