import React from 'react';
import { Paper, Typography } from '@mui/material';
import Grid from '@mui/material/Grid2';
import { CampoSelectMultiplo, OpcaoCampoSelect } from '../../components/form';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { useAuth } from '../../context/AuthContext';

export interface CardUsuariosPerfilProps {
  usuariosIds: string[];
  opcoesUsuarios: OpcaoCampoSelect[];
  isVisualizacao: boolean;
  onChange: (novosUsuariosIds: string[]) => void;
}

export const CardUsuariosPerfil: React.FC<CardUsuariosPerfilProps> = ({
  usuariosIds,
  opcoesUsuarios,
  isVisualizacao,
  onChange,
}) => {
  const { temPermissao } = useAuth();
  const podeAbrirTelaUsuarios = temPermissao(PermissaoEnum.USUARIOS_LEITURA);

  return (
    <Paper elevation={1} sx={{ p: { xs: 2, sm: 3 }, mt: 3 }}>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5, color: 'primary.main' }}>
        Usuários Vinculados ao Perfil
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Adicione ou remova usuários que receberão todas as permissões configuradas neste perfil.
      </Typography>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <CampoSelectMultiplo
            visualizando={isVisualizacao}
            label="Usuários com este Perfil"
            valor={usuariosIds}
            opcoes={opcoesUsuarios}
            rotaPesquisa={podeAbrirTelaUsuarios ? '/sistema/usuarios' : undefined}
            textoLinkPesquisa="Abrir tela de usuários"
            tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de usuários"
            onChange={onChange}
          />
        </Grid>
      </Grid>
    </Paper>
  );
};
