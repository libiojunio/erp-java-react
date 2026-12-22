import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Box, CircularProgress, Typography, Button } from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { Alerta } from './Alerta';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';

interface ProtectedRouteProps {
  children: React.ReactElement;
  requiredRole?: string;
  requiredPermission?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
  requiredPermission,
}) => {
  const { isAuthenticated, isLoading, usuario, temPermissao } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: 2 }}>
        <CircularProgress size={48} />
        <Typography variant="body2" color="text.secondary">
          Carregando sessão...
        </Typography>
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && usuario && !usuario.perfis.includes(requiredRole)) {
    return (
      <Box sx={{ p: 4 }}>
        <Alerta severity={SeveridadeAlertaEnum.ERROR} sx={{ mb: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Acesso Não Autorizado
          </Typography>
          Seu perfil de acesso ({usuario.perfis.join(', ') || 'Sem perfil'}) não possui permissão para acessar esta área.
          Necessário perfil: <strong>{requiredRole}</strong>.
        </Alerta>
        <Button variant="outlined" onClick={() => window.history.back()}>
          Voltar
        </Button>
      </Box>
    );
  }

  if (requiredPermission && !temPermissao(requiredPermission)) {
    return (
      <Box sx={{ p: 4 }}>
        <Alerta severity={SeveridadeAlertaEnum.ERROR} sx={{ mb: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Acesso Não Autorizado
          </Typography>
          Você não possui permissão para acessar ou alterar esta funcionalidade.
          Permissão necessária: <strong>{requiredPermission}</strong>.
        </Alerta>
        <Button variant="outlined" onClick={() => window.history.back()}>
          Voltar
        </Button>
      </Box>
    );
  }

  return children;
};
