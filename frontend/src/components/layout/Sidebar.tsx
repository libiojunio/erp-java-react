import React, { useState, useEffect } from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Toolbar,
  Box,
  Typography,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import BusinessIcon from '@mui/icons-material/Business';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import CategoryIcon from '@mui/icons-material/Category';
import PaletteIcon from '@mui/icons-material/Palette';
import BuildIcon from '@mui/icons-material/Build';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import StraightenIcon from '@mui/icons-material/Straighten';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import RemoveShoppingCartIcon from '@mui/icons-material/RemoveShoppingCart';
import PaymentsIcon from '@mui/icons-material/Payments';
import SettingsIcon from '@mui/icons-material/Settings';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import SecurityIcon from '@mui/icons-material/Security';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PerfilEnum } from '../../enums/PerfilEnum';

const drawerWidth = 240;

interface SidebarProps {
  open: boolean;
  isMobile?: boolean;
  onClose?: () => void;
}

interface SubmenuItem {
  text: string;
  icon: React.ReactNode;
  path: string;
}

interface MenuItemConfig {
  text: string;
  icon: React.ReactNode;
  path?: string;
  requiredRole?: PerfilEnum;
  submenus?: SubmenuItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({ open, isMobile = false, onClose }) => {
  const location = useLocation();
  const { usuario } = useAuth();

  const rotaPertenceAoModuloClientes = location.pathname.startsWith('/clientes');

  const rotaPertenceAoModuloVeiculos =
    location.pathname.startsWith('/veiculos') ||
    location.pathname.startsWith('/marcas') ||
    location.pathname.startsWith('/modelos') ||
    location.pathname.startsWith('/cores');

  const rotaPertenceAoModuloFornecedores = location.pathname.startsWith('/fornecedores');

  const rotaPertenceAoModuloPecas =
    location.pathname.startsWith('/pecas') ||
    location.pathname.startsWith('/tipos-peca') ||
    location.pathname.startsWith('/unidades-medida') ||
    location.pathname.startsWith('/motivos-baixa-estoque');

  const rotaPertenceAoModuloVendas =
    location.pathname.startsWith('/vendas') ||
    location.pathname.startsWith('/formas-pagamento');

  const rotaPertenceAoModuloSistema =
    location.pathname.startsWith('/sistema') ||
    location.pathname.startsWith('/empresas');

  const [gruposAbertos, setGruposAbertos] = useState<Record<string, boolean>>({
    Clientes: rotaPertenceAoModuloClientes,
    Veículos: rotaPertenceAoModuloVeiculos,
    Fornecedores: rotaPertenceAoModuloFornecedores,
    Peças: rotaPertenceAoModuloPecas,
    Vendas: rotaPertenceAoModuloVendas,
    Sistema: rotaPertenceAoModuloSistema,
  });

  useEffect(() => {
    if (rotaPertenceAoModuloClientes) {
      setGruposAbertos((prev) => ({ ...prev, Clientes: true }));
    }
  }, [rotaPertenceAoModuloClientes]);

  useEffect(() => {
    if (rotaPertenceAoModuloVeiculos) {
      setGruposAbertos((prev) => ({ ...prev, Veículos: true }));
    }
  }, [rotaPertenceAoModuloVeiculos]);

  useEffect(() => {
    if (rotaPertenceAoModuloFornecedores) {
      setGruposAbertos((prev) => ({ ...prev, Fornecedores: true }));
    }
  }, [rotaPertenceAoModuloFornecedores]);

  useEffect(() => {
    if (rotaPertenceAoModuloPecas) {
      setGruposAbertos((prev) => ({ ...prev, Peças: true }));
    }
  }, [rotaPertenceAoModuloPecas]);

  useEffect(() => {
    if (rotaPertenceAoModuloVendas) {
      setGruposAbertos((prev) => ({ ...prev, Vendas: true }));
    }
  }, [rotaPertenceAoModuloVendas]);

  useEffect(() => {
    if (rotaPertenceAoModuloSistema) {
      setGruposAbertos((prev) => ({ ...prev, Sistema: true }));
    }
  }, [rotaPertenceAoModuloSistema]);

  const menuItems: MenuItemConfig[] = [
    { text: 'Inicio', icon: <DashboardIcon />, path: '/' },
    {
      text: 'Sistema',
      icon: <SettingsIcon />,
      requiredRole: PerfilEnum.ADMIN,
      submenus: [
        { text: 'Empresas', icon: <BusinessIcon fontSize="small" />, path: '/empresas' },
        { text: 'Cadastro de perfis', icon: <SecurityIcon fontSize="small" />, path: '/sistema/perfis' },
        { text: 'Cadastro de usuários', icon: <ManageAccountsIcon fontSize="small" />, path: '/sistema/usuarios' },
      ],
    },
    {
      text: 'Clientes',
      icon: <PeopleIcon />,
      submenus: [
        { text: 'Cadastro de clientes', icon: <PeopleIcon fontSize="small" />, path: '/clientes' },
      ],
    },
    {
      text: 'Veículos',
      icon: <DirectionsCarIcon />,
      submenus: [
        { text: 'Cadastro de marcas', icon: <LocalOfferIcon fontSize="small" />, path: '/marcas' },
        { text: 'Cadastro de modelos', icon: <CategoryIcon fontSize="small" />, path: '/modelos' },
        { text: 'Cadastro de cores', icon: <PaletteIcon fontSize="small" />, path: '/cores' },
        { text: 'Cadastro de veículos', icon: <DirectionsCarIcon fontSize="small" />, path: '/veiculos' },
      ],
    },
    {
      text: 'Fornecedores',
      icon: <LocalShippingIcon />,
      submenus: [
        { text: 'Cadastro de fornecedores', icon: <LocalShippingIcon fontSize="small" />, path: '/fornecedores' },
      ],
    },
    {
      text: 'Peças',
      icon: <BuildIcon />,
      submenus: [
        { text: 'Cadastro de tipos de peças', icon: <CategoryIcon fontSize="small" />, path: '/tipos-peca' },
        { text: 'Cadastro de unidades de medida', icon: <StraightenIcon fontSize="small" />, path: '/unidades-medida' },
        { text: 'Cadastro de motivos de baixa', icon: <RemoveShoppingCartIcon fontSize="small" />, path: '/motivos-baixa-estoque' },
        { text: 'Cadastro de peças', icon: <BuildIcon fontSize="small" />, path: '/pecas' },
      ],
    },
    {
      text: 'Vendas',
      icon: <ShoppingCartIcon />,
      submenus: [
        { text: 'Cadastro de formas de pagamento', icon: <PaymentsIcon fontSize="small" />, path: '/formas-pagamento' },
        { text: 'Cadastro de vendas', icon: <ReceiptLongIcon fontSize="small" />, path: '/vendas' },
      ],
    },
  ];

  const menuVisivel = menuItems.filter((item) => {
    if (!item.requiredRole) {
      return true;
    }
    return Boolean(usuario?.perfis?.includes(item.requiredRole));
  });

  let larguraDrawer = 0;
  if (open && !isMobile) {
    larguraDrawer = drawerWidth;
  }

  let drawerVariant: 'temporary' | 'persistent' = 'persistent';
  if (isMobile) {
    drawerVariant = 'temporary';
  }

  const rotaEstaAtiva = (path: string): boolean => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const alternarGrupo = (nomeGrupo: string) => {
    setGruposAbertos((prev) => ({
      ...prev,
      [nomeGrupo]: !prev[nomeGrupo],
    }));
  };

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
          bgcolor: 'background.paper',
          borderRight: '1px solid',
          borderColor: 'divider',
        },
      }}
    >
      <Toolbar />
      <Box sx={{ overflow: 'auto', p: 1.5 }}>
        <Typography variant="overline" sx={{ px: 2, color: 'text.secondary', fontWeight: 700 }}>
          Módulos
        </Typography>
        <List>
          {menuVisivel.map((item) => {
            if (item.submenus && item.submenus.length > 0) {
              const algumFilhoAtivo = item.submenus.some((sub) => rotaEstaAtiva(sub.path));
              const grupoAberto = Boolean(gruposAbertos[item.text]);
              let corGrupo = 'inherit';
              let pesoGrupo = 500;
              if (algumFilhoAtivo) {
                corGrupo = 'primary.main';
                pesoGrupo = 600;
              }

              return (
                <React.Fragment key={item.text}>
                  <ListItem disablePadding sx={{ mb: 0.5 }}>
                    <ListItemButton
                      onClick={() => alternarGrupo(item.text)}
                      sx={{
                        borderRadius: 2,
                        color: corGrupo,
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 40, color: 'primary.main' }}>
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText
                        disableTypography
                        primary={
                          <Typography sx={{ fontSize: '0.9rem', fontWeight: pesoGrupo }}>
                            {item.text}
                          </Typography>
                        }
                      />
                      {grupoAberto ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
                    </ListItemButton>
                  </ListItem>

                  <Collapse in={grupoAberto} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding>
                      {item.submenus.map((sub) => {
                        const subSelecionado = rotaEstaAtiva(sub.path);
                        let corIconeSub = 'primary.main';
                        let pesoSub = 500;
                        if (subSelecionado) {
                          corIconeSub = '#ffffff';
                          pesoSub = 600;
                        }

                        return (
                          <ListItem key={sub.text} disablePadding sx={{ mb: 0.5 }}>
                            <ListItemButton
                              component={RouterLink}
                              to={sub.path}
                              selected={subSelecionado}
                              sx={{
                                pl: 3.5,
                                borderRadius: 2,
                                '&.Mui-selected': {
                                  bgcolor: (t) => (t.palette.mode === 'dark' ? 'primary.dark' : 'primary.main'),
                                  color: '#ffffff',
                                  '& .MuiListItemIcon-root': { color: '#ffffff' },
                                  '&:hover': {
                                    bgcolor: (t) => (t.palette.mode === 'dark' ? '#25267a' : 'primary.dark'),
                                  },
                                },
                              }}
                            >
                              <ListItemIcon sx={{ minWidth: 34, color: corIconeSub }}>
                                {sub.icon}
                              </ListItemIcon>
                              <ListItemText
                                disableTypography
                                primary={
                                  <Typography sx={{ fontSize: '0.85rem', fontWeight: pesoSub }}>
                                    {sub.text}
                                  </Typography>
                                }
                              />
                            </ListItemButton>
                          </ListItem>
                        );
                      })}
                    </List>
                  </Collapse>
                </React.Fragment>
              );
            }

            const isSelected = rotaEstaAtiva(item.path || '/');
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
                  to={item.path || '/'}
                  selected={isSelected}
                  sx={{
                    borderRadius: 2,
                    '&.Mui-selected': {
                      bgcolor: (t) => (t.palette.mode === 'dark' ? 'primary.dark' : 'primary.main'),
                      color: '#ffffff',
                      '& .MuiListItemIcon-root': { color: '#ffffff' },
                      '&:hover': {
                        bgcolor: (t) => (t.palette.mode === 'dark' ? '#25267a' : 'primary.dark'),
                      },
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
