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
import HomeIcon from '@mui/icons-material/Home';
import BoltIcon from '@mui/icons-material/Bolt';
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
import { alpha, useTheme } from '@mui/material/styles';
import { useAuth } from '../../context/AuthContext';
import { PermissaoEnum } from '../../enums/PermissaoEnum';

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
  requiredPermission: PermissaoEnum;
}

interface MenuItemConfig {
  text: string;
  icon: React.ReactNode;
  corClaro: string;
  corEscuro: string;
  corSelecionado: string;
  path?: string;
  requiredPermission?: PermissaoEnum;
  submenus?: SubmenuItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({ open, isMobile = false, onClose }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const location = useLocation();
  const { temPermissao } = useAuth();

  const rotaCorresponde = (prefixo: string): boolean => {
    if (prefixo === '/inicio') {
      return location.pathname === '/inicio';
    }
    return location.pathname === prefixo || location.pathname.startsWith(`${prefixo}/`);
  };

  const rotaPertenceAoModuloClientes = rotaCorresponde('/clientes');

  const rotaPertenceAoModuloVeiculos =
    rotaCorresponde('/veiculos') ||
    rotaCorresponde('/marcas') ||
    rotaCorresponde('/modelos') ||
    rotaCorresponde('/cores');

  const rotaPertenceAoModuloFornecedores = rotaCorresponde('/fornecedores');

  const rotaPertenceAoModuloProdutos =
    rotaCorresponde('/produtos') ||
    rotaCorresponde('/tipos-produto') ||
    rotaCorresponde('/marcas-produto') ||
    rotaCorresponde('/unidades-medida') ||
    rotaCorresponde('/motivos-baixa-estoque');

  const rotaPertenceAoModuloVendas =
    rotaCorresponde('/vendas') ||
    rotaCorresponde('/formas-pagamento');

  const rotaPertenceAoModuloSistema =
    rotaCorresponde('/sistema') ||
    rotaCorresponde('/empresas');

  const [gruposAbertos, setGruposAbertos] = useState<Record<string, boolean>>({
    Clientes: rotaPertenceAoModuloClientes,
    Veículos: rotaPertenceAoModuloVeiculos,
    Fornecedores: rotaPertenceAoModuloFornecedores,
    Produtos: rotaPertenceAoModuloProdutos,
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
    if (rotaPertenceAoModuloProdutos) {
      setGruposAbertos((prev) => ({ ...prev, Produtos: true }));
    }
  }, [rotaPertenceAoModuloProdutos]);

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
    {
      text: 'Início',
      icon: <HomeIcon />,
      path: '/inicio',
      requiredPermission: PermissaoEnum.INICIO_LEITURA,
      corClaro: '#3949ab',
      corEscuro: '#8c9eff',
      corSelecionado: '#283593',
    },
    {
      text: 'Atendimento Rápido',
      icon: <BoltIcon />,
      path: '/atendimento',
      requiredPermission: PermissaoEnum.ATENDIMENTO_RAPIDO_LEITURA,
      corClaro: '#0f766e',
      corEscuro: '#2dd4bf',
      corSelecionado: '#115e59',
    },
    {
      text: 'Sistema',
      icon: <SettingsIcon />,
      corClaro: '#546e7a',
      corEscuro: '#b0bec5',
      corSelecionado: '#455a64',
      submenus: [
        { text: 'Empresas', icon: <BusinessIcon fontSize="small" />, path: '/empresas', requiredPermission: PermissaoEnum.EMPRESAS_LEITURA },
        { text: 'Cadastro de perfis', icon: <SecurityIcon fontSize="small" />, path: '/sistema/perfis', requiredPermission: PermissaoEnum.PERFIS_LEITURA },
        { text: 'Cadastro de usuários', icon: <ManageAccountsIcon fontSize="small" />, path: '/sistema/usuarios', requiredPermission: PermissaoEnum.USUARIOS_LEITURA },
      ],
    },
    {
      text: 'Clientes',
      icon: <PeopleIcon />,
      corClaro: '#0284c7',
      corEscuro: '#38bdf8',
      corSelecionado: '#0369a1',
      submenus: [
        { text: 'Cadastro de clientes', icon: <PeopleIcon fontSize="small" />, path: '/clientes', requiredPermission: PermissaoEnum.CLIENTES_LEITURA },
      ],
    },
    {
      text: 'Veículos',
      icon: <DirectionsCarIcon />,
      corClaro: '#d97706',
      corEscuro: '#fbbf24',
      corSelecionado: '#b45309',
      submenus: [
        { text: 'Cadastro de marcas', icon: <LocalOfferIcon fontSize="small" />, path: '/marcas', requiredPermission: PermissaoEnum.MARCAS_LEITURA },
        { text: 'Cadastro de modelos', icon: <CategoryIcon fontSize="small" />, path: '/modelos', requiredPermission: PermissaoEnum.MODELOS_LEITURA },
        { text: 'Cadastro de cores', icon: <PaletteIcon fontSize="small" />, path: '/cores', requiredPermission: PermissaoEnum.CORES_LEITURA },
        { text: 'Cadastro de veículos', icon: <DirectionsCarIcon fontSize="small" />, path: '/veiculos', requiredPermission: PermissaoEnum.VEICULOS_LEITURA },
      ],
    },
    {
      text: 'Fornecedores',
      icon: <LocalShippingIcon />,
      corClaro: '#ea580c',
      corEscuro: '#fb923c',
      corSelecionado: '#c2410c',
      submenus: [
        { text: 'Cadastro de fornecedores', icon: <LocalShippingIcon fontSize="small" />, path: '/fornecedores', requiredPermission: PermissaoEnum.FORNECEDORES_LEITURA },
      ],
    },
    {
      text: 'Produtos',
      icon: <BuildIcon />,
      corClaro: '#0d9488',
      corEscuro: '#2dd4bf',
      corSelecionado: '#0f766e',
      submenus: [
        { text: 'Cadastro de tipos de produtos', icon: <CategoryIcon fontSize="small" />, path: '/tipos-produto', requiredPermission: PermissaoEnum.TIPOS_PRODUTO_LEITURA },
        { text: 'Cadastro de marcas de produtos', icon: <LocalOfferIcon fontSize="small" />, path: '/marcas-produto', requiredPermission: PermissaoEnum.MARCAS_PRODUTO_LEITURA },
        { text: 'Cadastro de unidades de medida', icon: <StraightenIcon fontSize="small" />, path: '/unidades-medida', requiredPermission: PermissaoEnum.UNIDADES_MEDIDA_LEITURA },
        { text: 'Cadastro de motivos de baixa', icon: <RemoveShoppingCartIcon fontSize="small" />, path: '/motivos-baixa-estoque', requiredPermission: PermissaoEnum.MOTIVOS_BAIXA_ESTOQUE_LEITURA },
        { text: 'Cadastro de produtos', icon: <BuildIcon fontSize="small" />, path: '/produtos', requiredPermission: PermissaoEnum.PRODUTOS_LEITURA },
      ],
    },
    {
      text: 'Vendas',
      icon: <ShoppingCartIcon />,
      corClaro: '#16a34a',
      corEscuro: '#4ade80',
      corSelecionado: '#15803d',
      submenus: [
        { text: 'Cadastro de formas de pagamento', icon: <PaymentsIcon fontSize="small" />, path: '/formas-pagamento', requiredPermission: PermissaoEnum.FORMAS_PAGAMENTO_LEITURA },
        { text: 'Cadastro de vendas', icon: <ReceiptLongIcon fontSize="small" />, path: '/vendas', requiredPermission: PermissaoEnum.VENDAS_LEITURA },
      ],
    },
  ];

  const menuVisivel = menuItems
    .map((item) => {
      if (item.submenus && item.submenus.length > 0) {
        const submenusVisiveis = item.submenus.filter((sub) => temPermissao(sub.requiredPermission));
        if (submenusVisiveis.length === 0) {
          return null;
        }
        return {
          ...item,
          submenus: submenusVisiveis,
        };
      }
      if (item.requiredPermission && !temPermissao(item.requiredPermission)) {
        return null;
      }
      return item;
    })
    .filter((item): item is MenuItemConfig => item !== null);

  let larguraDrawer = 0;
  if (open && !isMobile) {
    larguraDrawer = drawerWidth;
  }

  let drawerVariant: 'temporary' | 'persistent' = 'persistent';
  if (isMobile) {
    drawerVariant = 'temporary';
  }

  const rotaEstaAtiva = (path: string): boolean => rotaCorresponde(path);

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
            const corModulo = isDark ? item.corEscuro : item.corClaro;

            if (item.submenus && item.submenus.length > 0) {
              const algumFilhoAtivo = item.submenus.some((sub) => rotaEstaAtiva(sub.path));
              const grupoAberto = Boolean(gruposAbertos[item.text]);
              const corGrupo = algumFilhoAtivo ? corModulo : 'inherit';
              const pesoGrupo = algumFilhoAtivo ? 700 : 500;

              return (
                <React.Fragment key={item.text}>
                  <ListItem disablePadding sx={{ mb: 0.5 }}>
                    <ListItemButton
                      onClick={() => alternarGrupo(item.text)}
                      sx={{
                        borderRadius: 2,
                        color: corGrupo,
                        borderLeft: '3px solid',
                        borderColor: algumFilhoAtivo ? corModulo : 'transparent',
                        bgcolor: algumFilhoAtivo ? alpha(corModulo, isDark ? 0.14 : 0.08) : 'transparent',
                        '&:hover': {
                          bgcolor: alpha(corModulo, isDark ? 0.18 : 0.12),
                        },
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 38, color: corModulo }}>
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
                    <List
                      component="div"
                      disablePadding
                      sx={{
                        ml: 2.25,
                        pl: 1,
                        mb: 0.5,
                        borderLeft: '2px solid',
                        borderColor: alpha(corModulo, isDark ? 0.35 : 0.28),
                      }}
                    >
                      {item.submenus.map((sub) => {
                        const subSelecionado = rotaEstaAtiva(sub.path);
                        const corIconeSub = subSelecionado ? '#ffffff' : corModulo;
                        const pesoSub = subSelecionado ? 600 : 500;

                        return (
                          <ListItem key={sub.text} disablePadding sx={{ mb: 0.5 }}>
                            <ListItemButton
                              component={RouterLink}
                              to={sub.path}
                              selected={subSelecionado}
                              sx={{
                                pl: 1.5,
                                borderRadius: 2,
                                '&:hover': {
                                  bgcolor: alpha(corModulo, isDark ? 0.16 : 0.1),
                                },
                                '&.Mui-selected': {
                                  bgcolor: item.corSelecionado,
                                  color: '#ffffff',
                                  '& .MuiListItemIcon-root': { color: '#ffffff' },
                                  '&:hover': {
                                    bgcolor: item.corSelecionado,
                                    filter: 'brightness(1.08)',
                                  },
                                },
                              }}
                            >
                              <ListItemIcon sx={{ minWidth: 32, color: corIconeSub }}>
                                {sub.icon}
                              </ListItemIcon>
                              <ListItemText
                                disableTypography
                                primary={
                                  <Typography sx={{ fontSize: '0.84rem', fontWeight: pesoSub }}>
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

            const isSelected = rotaEstaAtiva(item.path || '/inicio');
            const corIcone = isSelected ? '#ffffff' : corModulo;
            const pesoFonte = isSelected ? 600 : 500;

            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  component={RouterLink}
                  to={item.path || '/inicio'}
                  selected={isSelected}
                  sx={{
                    borderRadius: 2,
                    borderLeft: '3px solid',
                    borderColor: isSelected ? corModulo : 'transparent',
                    '&:hover': {
                      bgcolor: alpha(corModulo, isDark ? 0.16 : 0.1),
                    },
                    '&.Mui-selected': {
                      bgcolor: item.corSelecionado,
                      color: '#ffffff',
                      '& .MuiListItemIcon-root': { color: '#ffffff' },
                      '&:hover': {
                        bgcolor: item.corSelecionado,
                        filter: 'brightness(1.08)',
                      },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 38, color: corIcone }}>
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
