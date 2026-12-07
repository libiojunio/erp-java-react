import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Box,
  Typography,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import BusinessIcon from '@mui/icons-material/Business';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import { Link as RouterLink, useLocation } from 'react-router-dom';

const drawerWidth = 240;

interface SidebarProps {
  open: boolean;
  isMobile?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ open, isMobile = false, onClose }) => {
  const location = useLocation();

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { text: 'Clientes', icon: <PeopleIcon />, path: '/clientes' },
    { text: 'Empresas', icon: <BusinessIcon />, path: '/empresas' },
    { text: 'Veículos', icon: <DirectionsCarIcon />, path: '/veiculos' },
  ];

  let larguraDrawer = 0;
  if (open && !isMobile) {
    larguraDrawer = drawerWidth;
  }

  let drawerVariant: 'temporary' | 'persistent' = 'persistent';
  if (isMobile) {
    drawerVariant = 'temporary';
  }

  return (
    <Drawer
      variant={drawerVariant}
      open={open}
      onClose={onClose}
      ModalProps={{ keepMounted: true }}
      sx={{
        width: larguraDrawer,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          bgcolor: '#ffffff',
          borderRight: '1px solid rgba(0, 0, 0, 0.08)',
        },
      }}
    >
      <Toolbar />
      <Box sx={{ overflow: 'auto', p: 1.5 }}>
        <Typography variant="overline" sx={{ px: 2, color: 'text.secondary', fontWeight: 700 }}>
          Módulos
        </Typography>
        <List>
          {menuItems.map((item) => {
            let isSelected = false;
            if (item.path === '/') {
              isSelected = location.pathname === '/';
            } else {
              isSelected = location.pathname.startsWith(item.path);
            }

            let corIcone = 'primary.main';
            let pesoFonte = 500;
            if (isSelected) {
              corIcone = '#ffffff';
              pesoFonte = 600;
            }

            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  component={RouterLink}
                  to={item.path}
                  selected={isSelected}
                  sx={{
                    borderRadius: 2,
                    '&.Mui-selected': {
                      bgcolor: 'primary.light',
                      color: '#ffffff',
                      '& .MuiListItemIcon-root': { color: '#ffffff' },
                      '&:hover': { bgcolor: 'primary.main' },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40, color: corIcone }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    disableTypography
                    primary={
                      <Typography sx={{ fontSize: '0.9rem', fontWeight: pesoFonte }}>
                        {item.text}
                      </Typography>
                    }
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>
    </Drawer>
  );
};
