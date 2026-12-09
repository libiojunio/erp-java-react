import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Menu,
  MenuItem,
  Avatar,
  Divider,
  Switch,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import CachedIcon from '@mui/icons-material/Cached';
import { useAuth } from '../../context/AuthContext';
import { useThemeMode } from '../../context/ThemeContext';
import { ActiveCompanySelector } from '../common/ActiveCompanySelector';
import { NotificacaoSnackbar } from '../common/NotificacaoSnackbar';
import { Render } from '../common/Render';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { limparTodosCachesLocais } from '../../services/cacheLocalService';
import logoDelta from '../../imagens/logo/logo_delta.png';

interface NavbarProps {
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { usuario, logout } = useAuth();
  const { modoEscuro, alternarModoEscuro } = useThemeMode();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [cacheSnackbarAberto, setCacheSnackbarAberto] = React.useState(false);

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLimparCaches = () => {
    limparTodosCachesLocais();
    handleClose();
    setCacheSnackbarAberto(true);
  };

  const handleLogout = () => {
    handleClose();
    logout();
  };

  return (
    <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
      <Toolbar sx={{ px: { xs: 1, sm: 2 }, gap: 1 }}>
        <IconButton
          color="inherit"
          aria-label="open drawer"
          edge="start"
          onClick={onToggleSidebar}
          sx={{ mr: { xs: 0.5, sm: 2 } }}
        >
          <MenuIcon />
        </IconButton>

        <Typography
          variant="h6"
          noWrap
          component="div"
          sx={{
            flexGrow: 1,
            minWidth: 0,
            fontWeight: 700,
            letterSpacing: 0.5,
            fontSize: { xs: '0.95rem', sm: '1.25rem' },
          }}
        >
          DELTA LUBRIFICANTES
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 2 }, flexShrink: 0 }}>
          <ActiveCompanySelector />

          <Render podeExibir={usuario}>
            {() => (
              <div>
                <IconButton
                  size="large"
                  aria-label="conta do usuário"
                  aria-controls="menu-appbar"
                  aria-haspopup="true"
                  onClick={handleMenu}
                  color="inherit"
                >
                  <Avatar
                    src={logoDelta}
                    alt={usuario!.nome}
                    sx={{
                      width: 34,
                      height: 34,
                      bgcolor: '#313297',
                      '& img': {
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transform: 'scale(0.84)',
                      },
                    }}
                  >
                    {usuario!.nome.charAt(0)}
                  </Avatar>
                </IconButton>
                <Menu
                  id="menu-appbar"
                  anchorEl={anchorEl}
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                  keepMounted
                  transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                  open={Boolean(anchorEl)}
                  onClose={handleClose}
                >
                  <Box sx={{ px: 2, py: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>{usuario!.nome}</Typography>
                    <Typography variant="caption" color="text.secondary">{usuario!.email}</Typography>
                  </Box>
                  <Divider />
                  <MenuItem onClick={alternarModoEscuro}>
                    <DarkModeIcon sx={{ mr: 1, fontSize: 20, color: modoEscuro ? 'primary.main' : 'inherit' }} />
                    <Box sx={{ flexGrow: 1, mr: 1.5 }}>Modo escuro</Box>
                    <Switch
                      size="small"
                      checked={modoEscuro}
                      tabIndex={-1}
                      disableRipple
                      sx={{ pointerEvents: 'none' }}
                    />
                  </MenuItem>
                  <MenuItem onClick={handleLimparCaches}>
                    <CachedIcon sx={{ mr: 1, fontSize: 20 }} /> Limpar caches locais
                  </MenuItem>
                  <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                    <LogoutIcon sx={{ mr: 1, fontSize: 20 }} /> Sair
                  </MenuItem>
                </Menu>
              </div>
            )}
          </Render>
        </Box>
      </Toolbar>
      <NotificacaoSnackbar
        open={cacheSnackbarAberto}
        message="Caches locais limpos com sucesso!"
        severity={SeveridadeAlertaEnum.SUCCESS}
        onClose={() => setCacheSnackbarAberto(false)}
      />
    </AppBar>
  );
};
