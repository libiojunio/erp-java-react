import React, { Suspense, useState, useEffect } from 'react';
import { Box, Toolbar, useMediaQuery, useTheme } from '@mui/material';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { CarregandoCentralizado } from '../common/CarregandoCentralizado';
import { registrarRotaAtual } from '../../hooks/useEstadoPesquisaTela';

export const AppLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  registrarRotaAtual(location.key);

  // Fecha o menu sempre que uma tela/rota for aberta
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  let larguraSidebar = 0;
  if (sidebarOpen && !isMobile) {
    larguraSidebar = 240;
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default', overflowX: 'hidden' }}>
      <Navbar onToggleSidebar={toggleSidebar} />
      <Sidebar
        open={sidebarOpen}
        isMobile={isMobile}
        onClose={() => setSidebarOpen(false)}
      />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          p: { xs: 1.5, sm: 3 },
          width: { xs: '100%', md: `calc(100% - ${larguraSidebar}px)` },
          transition: (t) =>
            t.transitions.create(['margin', 'width'], {
              easing: t.transitions.easing.sharp,
              duration: t.transitions.duration.leavingScreen,
            }),
        }}
      >
        <Toolbar />
        <Suspense fallback={<CarregandoCentralizado />}>
          <Outlet />
        </Suspense>
      </Box>
    </Box>
  );
};
