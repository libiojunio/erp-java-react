import React, { useState } from 'react';
import { Box, Chip } from '@mui/material';
import Grid from '@mui/material/Grid2';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { GridColDef } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';
import { UsuarioItem } from '../../types';
import { AppDataTable } from '../../components/table/AppDataTable';
import {
  criarColunaId,
  criarColunaSituacao,
  criarColunaTexto,
} from '../../components/table/colunasTabela';
import { PageHeader } from '../../components/layout/PageHeader';
import { CardFiltros } from '../../components/layout/CardFiltros';
import { BotaoTooltip } from '../../components/common/BotaoTooltip';
import { BotaoAcao } from '../../components/common/BotaoAcao';
import { Render } from '../../components/common/Render';
import { CampoSelect, CampoTexto } from '../../components/form';
import { STORAGE_KEYS } from '../../constants/textos';
import { useEstadoPesquisaTela } from '../../hooks/useEstadoPesquisaTela';
import { usePermissao } from '../../hooks/usePermissao';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { listarPerfisOpcoes } from '../../services/sistemaService';
import { LIMITES_CAMPOS, mascaraEmail } from '../../utils/mascaras';

interface UsuariosPageProps {
  iniciarPesquisando?: boolean;
}

interface UsuarioFiltrosState {
  nome: string;
  email: string;
  perfilId: string;
}

const filtrosVazios: UsuarioFiltrosState = {
  nome: '',
  email: '',
  perfilId: '',
};

function montarParametrosPesquisa(filtros: UsuarioFiltrosState): Record<string, any> {
  const params: Record<string, any> = {};

  if (filtros.nome.trim()) {
    params.nome = filtros.nome.trim();
  }
  if (filtros.email.trim()) {
    params.email = filtros.email.trim();
  }
  if (filtros.perfilId) {
    params.perfilId = Number(filtros.perfilId);
  }

  return params;
}

export const UsuariosPage: React.FC<UsuariosPageProps> = ({
  iniciarPesquisando = true,
}) => {
  const { podeEscrever } = usePermissao(PermissaoEnum.USUARIOS_LEITURA, PermissaoEnum.USUARIOS_ESCRITA);
  const [recarregarChave, setRecarregarChave] = useState<number>(0);

  const { data: opcoesPerfis = [] } = useQuery({
    queryKey: ['perfis', 'opcoes'],
    queryFn: listarPerfisOpcoes,
  });

  const {
    estado,
    setEstado,
    resetTabelaChave,
  } = useEstadoPesquisaTela<UsuarioFiltrosState>({
    storageKey: STORAGE_KEYS.ESTADO_TELA_USUARIOS,
    paginationStorageKey: STORAGE_KEYS.PAGINACAO_USUARIOS,
    filtrosVazios,
  });

  const {
    filtrosForm,
    filtrosAplicados,
    filtroTermoLocal,
    filtrosAbertos,
    pesquisaAtiva,
  } = estado;

  const setFiltrosForm = (novoForm: UsuarioFiltrosState) => {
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

  const columns: GridColDef<UsuarioItem>[] = [
    criarColunaId<UsuarioItem>({
      rotaVisualizacao: (id) => `/sistema/usuarios/visualizar/${id}`,
      tooltip: 'Clique para visualizar o usuário',
    }),
    criarColunaTexto<UsuarioItem>({
      field: 'nome',
      headerName: 'Nome',
      flex: 1.2,
      minWidth: 110,
    }),
    criarColunaTexto<UsuarioItem>({
      field: 'email',
      headerName: 'E-mail',
      flex: 1.3,
      minWidth: 120,
    }),
    criarColunaTexto<UsuarioItem>({
      field: 'perfis',
      headerName: 'Perfis',
      flex: 1,
      minWidth: 100,
    }),
    {
      field: 'emailConfirmado',
      headerName: 'Confirmação',
      flex: 0.75,
      minWidth: 95,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => {
        const confirmado = Boolean(params.value);
        return (
          <Chip
            size="small"
            label={confirmado ? 'Confirmado' : 'Pendente'}
            color={confirmado ? 'success' : 'warning'}
            sx={{ fontWeight: 600 }}
          />
        );
      },
    },
    criarColunaSituacao<UsuarioItem>(),
  ];

  return (
    <Box>
      <PageHeader
        title="Cadastro de Usuários"
        subtitle="Gerenciamento de usuários, senhas, perfis de acesso e confirmação por e-mail"
        actions={
          <>
            <BotaoTooltip
              titulo="Recarregar Usuários"
              icone={<RefreshIcon />}
              onClick={() => {
                setRecarregarChave((prev) => prev + 1);
              }}
              color="primary"
            />
            <Render podeExibir={podeEscrever}>
              <BotaoAcao
                texto="Novo Usuário"
                icone={<AddIcon />}
                to="/sistema/usuarios/novo"
              />
            </Render>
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
            <CampoTexto
              autoFocus
              size="small"
              label="Nome"
              valor={filtrosForm.nome}
              maxLength={LIMITES_CAMPOS.NOME_USUARIO}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, nome: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <CampoTexto
              size="small"
              label="E-mail"
              valor={filtrosForm.email}
              formatador={mascaraEmail}
              maxLength={LIMITES_CAMPOS.EMAIL}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, email: val })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <CampoSelect
              size="small"
              label="Perfil"
              valor={filtrosForm.perfilId}
              opcoes={opcoesPerfis}
              onChange={(val) => setFiltrosForm({ ...filtrosForm, perfilId: val })}
            />
          </Grid>
        </Grid>
      </CardFiltros>

      <AppDataTable
        key={resetTabelaChave}
        fetchUrl="/usuarios"
        storageKey={STORAGE_KEYS.PAGINACAO_USUARIOS}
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

export default UsuariosPage;
