import React, { useState } from 'react';
import { Box } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { GridColDef } from '@mui/x-data-grid';
import { useNavigate } from 'react-router-dom';
import { EmpresaItem } from '../types';
import { AppDataTable } from '../components/table/AppDataTable';
import { IdChip } from '../components/table/IdChip';
import { PageHeader } from '../components/layout/PageHeader';
import { BotaoTooltip } from '../components/common/BotaoTooltip';
import { BotaoAcao } from '../components/common/BotaoAcao';
import { SituacaoChip } from '../components/common/SituacaoChip';
import {
  LABEL_CIDADE_UF,
  LABEL_CNPJ,
  LABEL_NOME_FANTASIA,
  LABEL_SITUACAO,
  STORAGE_KEYS,
} from '../constants/textos';
import { formatarCnpj } from '../utils/documentos';
import { formatarCidadeUf, valorOuTraco } from '../utils/formatadores';

interface EmpresasPageProps {
  iniciarPesquisando?: boolean;
}

export const EmpresasPage: React.FC<EmpresasPageProps> = ({
  iniciarPesquisando = true,
}) => {
  const navigate = useNavigate();

  const [recarregarChave, setRecarregarChave] = useState<number>(0);
  const [filtroTermo, setFiltroTermo] = useState<string>('');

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
          onClick={() => {
            navigate(`/empresas/visualizar/${params.row.id}`);
          }}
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
              onClick={() => {
                navigate('/empresas/novo');
              }}
            />
          </>
        }
      />

      <AppDataTable
        fetchUrl="/empresas"
        storageKey={STORAGE_KEYS.PAGINACAO_EMPRESAS}
        columns={columns}
        searchPlaceholder="Pesquisar por Razão Social, Nome Fantasia ou CNPJ..."
        searchValue={filtroTermo}
        onSearchChange={setFiltroTermo}
        iniciarPesquisando={iniciarPesquisando}
        reloadTrigger={recarregarChave}
      />
    </Box>
  );
};

export default EmpresasPage;
