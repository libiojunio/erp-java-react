import React, { Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { CarregandoCentralizado } from './components/common/CarregandoCentralizado';
import { SiteDeltaPage } from './pages/site/SiteDeltaPage';
import { PermissaoEnum } from './enums/PermissaoEnum';

function lazyNamed<T extends React.ComponentType<any>>(
  loader: () => Promise<Record<string, unknown>>,
  exportName: string,
): React.LazyExoticComponent<T> {
  return React.lazy(async () => {
    const modulo = await loader();
    return { default: modulo[exportName] as T };
  });
}

const LoginPage = lazyNamed(() => import('./pages/login/LoginPage'), 'LoginPage');
const PaginaNaoEncontradaPage = lazyNamed(
  () => import('./pages/erro/PaginaNaoEncontradaPage'),
  'PaginaNaoEncontradaPage',
);
const InicioPage = lazyNamed(() => import('./pages/inicio/InicioPage'), 'InicioPage');
const AtendimentoRapidoPage = lazyNamed(
  () => import('./pages/atendimento/AtendimentoRapidoPage'),
  'AtendimentoRapidoPage',
);
const ClientesPage = lazyNamed(() => import('./pages/clientes/ClientesPage'), 'ClientesPage');
const ClienteDetalhesPage = lazyNamed(
  () => import('./pages/clientes/ClienteDetalhesPage'),
  'ClienteDetalhesPage',
);
const EmpresasPage = lazyNamed(() => import('./pages/empresas/EmpresasPage'), 'EmpresasPage');
const EmpresaDetalhesPage = lazyNamed(
  () => import('./pages/empresas/EmpresaDetalhesPage'),
  'EmpresaDetalhesPage',
);
const VeiculosPage = lazyNamed(() => import('./pages/veiculos/VeiculosPage'), 'VeiculosPage');
const VeiculoDetalhesPage = lazyNamed(
  () => import('./pages/veiculos/VeiculoDetalhesPage'),
  'VeiculoDetalhesPage',
);
const MarcasPage = lazyNamed(() => import('./pages/marcas/MarcasPage'), 'MarcasPage');
const MarcaDetalhesPage = lazyNamed(
  () => import('./pages/marcas/MarcaDetalhesPage'),
  'MarcaDetalhesPage',
);
const ModelosPage = lazyNamed(() => import('./pages/modelos/ModelosPage'), 'ModelosPage');
const ModeloDetalhesPage = lazyNamed(
  () => import('./pages/modelos/ModeloDetalhesPage'),
  'ModeloDetalhesPage',
);
const CoresPage = lazyNamed(() => import('./pages/cores/CoresPage'), 'CoresPage');
const CorDetalhesPage = lazyNamed(() => import('./pages/cores/CorDetalhesPage'), 'CorDetalhesPage');
const TiposProdutoPage = lazyNamed(
  () => import('./pages/tipos-produto/TiposProdutoPage'),
  'TiposProdutoPage',
);
const TipoProdutoDetalhesPage = lazyNamed(
  () => import('./pages/tipos-produto/TipoProdutoDetalhesPage'),
  'TipoProdutoDetalhesPage',
);
const MarcasProdutoPage = lazyNamed(
  () => import('./pages/marcas-produto/MarcasProdutoPage'),
  'MarcasProdutoPage',
);
const MarcaProdutoDetalhesPage = lazyNamed(
  () => import('./pages/marcas-produto/MarcaProdutoDetalhesPage'),
  'MarcaProdutoDetalhesPage',
);
const UnidadesMedidaPage = lazyNamed(
  () => import('./pages/unidades-medida/UnidadesMedidaPage'),
  'UnidadesMedidaPage',
);
const UnidadeMedidaDetalhesPage = lazyNamed(
  () => import('./pages/unidades-medida/UnidadeMedidaDetalhesPage'),
  'UnidadeMedidaDetalhesPage',
);
const MotivosBaixaEstoquePage = lazyNamed(
  () => import('./pages/motivos-baixa-estoque/MotivosBaixaEstoquePage'),
  'MotivosBaixaEstoquePage',
);
const MotivoBaixaEstoqueDetalhesPage = lazyNamed(
  () => import('./pages/motivos-baixa-estoque/MotivoBaixaEstoqueDetalhesPage'),
  'MotivoBaixaEstoqueDetalhesPage',
);
const FornecedoresPage = lazyNamed(
  () => import('./pages/fornecedores/FornecedoresPage'),
  'FornecedoresPage',
);
const FornecedorDetalhesPage = lazyNamed(
  () => import('./pages/fornecedores/FornecedorDetalhesPage'),
  'FornecedorDetalhesPage',
);
const ProdutosPage = lazyNamed(() => import('./pages/produtos/ProdutosPage'), 'ProdutosPage');
const ProdutoDetalhesPage = lazyNamed(
  () => import('./pages/produtos/ProdutoDetalhesPage'),
  'ProdutoDetalhesPage',
);
const FormasPagamentoPage = lazyNamed(
  () => import('./pages/formas-pagamento/FormasPagamentoPage'),
  'FormasPagamentoPage',
);
const FormaPagamentoDetalhesPage = lazyNamed(
  () => import('./pages/formas-pagamento/FormaPagamentoDetalhesPage'),
  'FormaPagamentoDetalhesPage',
);
const VendasPage = lazyNamed(() => import('./pages/vendas/VendasPage'), 'VendasPage');
const VendaDetalhesPage = lazyNamed(
  () => import('./pages/vendas/VendaDetalhesPage'),
  'VendaDetalhesPage',
);
const UsuariosPage = lazyNamed(() => import('./pages/usuarios/UsuariosPage'), 'UsuariosPage');
const UsuarioDetalhesPage = lazyNamed(
  () => import('./pages/usuarios/UsuarioDetalhesPage'),
  'UsuarioDetalhesPage',
);
const PerfisPage = lazyNamed(() => import('./pages/perfis/PerfisPage'), 'PerfisPage');
const PerfilDetalhesPage = lazyNamed(
  () => import('./pages/perfis/PerfilDetalhesPage'),
  'PerfilDetalhesPage',
);
const ConfirmarCadastroPage = lazyNamed(
  () => import('./pages/confirmacao/ConfirmarCadastroPage'),
  'ConfirmarCadastroPage',
);
const ConfirmarAlteracaoSenhaPage = lazyNamed(
  () => import('./pages/confirmacao/ConfirmarAlteracaoSenhaPage'),
  'ConfirmarAlteracaoSenhaPage',
);
const ConfirmarAlteracaoEmailPage = lazyNamed(
  () => import('./pages/confirmacao/ConfirmarAlteracaoEmailPage'),
  'ConfirmarAlteracaoEmailPage',
);

const ROTAS_FIXAS_TITULO: Record<string, string> = {
  '/': 'Delta Lubrificantes - Super troca de óleo',
  '/inicio': 'Início',
  '/atendimento': 'Atendimento rápido',
  '/login': 'Login',
  '/confirmar-cadastro': 'Confirmação de cadastro',
  '/confirmar-alteracao-senha': 'Confirmação de senha',
  '/confirmar-alteracao-email': 'Confirmação de e-mail',
};

const MODULOS_TITULO: { prefixo: string; nome: string }[] = [
  { prefixo: '/clientes', nome: 'Clientes' },
  { prefixo: '/veiculos', nome: 'Veículos' },
  { prefixo: '/marcas', nome: 'Marcas' },
  { prefixo: '/modelos', nome: 'Modelos' },
  { prefixo: '/cores', nome: 'Cores' },
  { prefixo: '/fornecedores', nome: 'Fornecedores' },
  { prefixo: '/produtos', nome: 'Produtos' },
  { prefixo: '/tipos-produto', nome: 'Tipos de produtos' },
  { prefixo: '/marcas-produto', nome: 'Marcas de produtos' },
  { prefixo: '/unidades-medida', nome: 'Unidades de medida' },
  { prefixo: '/motivos-baixa-estoque', nome: 'Motivos de baixa' },
  { prefixo: '/formas-pagamento', nome: 'Formas de pagamento' },
  { prefixo: '/vendas', nome: 'Vendas' },
  { prefixo: '/empresas', nome: 'Empresas' },
  { prefixo: '/sistema/usuarios', nome: 'Usuários' },
  { prefixo: '/sistema/perfis', nome: 'Perfis' },
];

function obterTituloAbaPorRota(pathname: string): string {
  const tituloFixo = ROTAS_FIXAS_TITULO[pathname];
  if (tituloFixo) {
    return tituloFixo;
  }

  for (const modulo of MODULOS_TITULO) {
    if (pathname === modulo.prefixo) {
      return `${modulo.nome} pesquisa`;
    }
    if (pathname.startsWith(`${modulo.prefixo}/novo`)) {
      return `${modulo.nome} cadastro`;
    }
    if (pathname.startsWith(`${modulo.prefixo}/visualizar/`)) {
      return `${modulo.nome} visualização`;
    }
    if (pathname.startsWith(`${modulo.prefixo}/editar/`)) {
      return `${modulo.nome} edição`;
    }
    if (pathname.startsWith(`${modulo.prefixo}/`)) {
      return modulo.nome;
    }
  }

  return 'Página não encontrada (404)';
}

const TituloNavegador: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    document.title = obterTituloAbaPorRota(location.pathname);
  }, [location.pathname]);

  return null;
};

export const App: React.FC = () => {
  return (
    <>
      <TituloNavegador />
      <Suspense fallback={<CarregandoCentralizado minHeight="100vh" />}>
        <Routes>
          <Route path="/" element={<SiteDeltaPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/confirmar-cadastro" element={<ConfirmarCadastroPage />} />
          <Route path="/confirmar-alteracao-senha" element={<ConfirmarAlteracaoSenhaPage />} />
          <Route path="/confirmar-alteracao-email" element={<ConfirmarAlteracaoEmailPage />} />
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route
              path="inicio"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.INICIO_LEITURA}>
                  <InicioPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="atendimento"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.ATENDIMENTO_RAPIDO_LEITURA}>
                  <AtendimentoRapidoPage />
                </ProtectedRoute>
              }
            />

            {/* Rotas de Clientes */}
            <Route
              path="clientes"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.CLIENTES_LEITURA}>
                  <ClientesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="clientes/novo"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.CLIENTES_ESCRITA}>
                  <ClienteDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="clientes/visualizar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.CLIENTES_LEITURA}>
                  <ClienteDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="clientes/editar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.CLIENTES_ESCRITA}>
                  <ClienteDetalhesPage />
                </ProtectedRoute>
              }
            />

            {/* Rotas de Veículos */}
            <Route
              path="veiculos"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.VEICULOS_LEITURA}>
                  <VeiculosPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="veiculos/novo"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.VEICULOS_ESCRITA}>
                  <VeiculoDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="veiculos/visualizar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.VEICULOS_LEITURA}>
                  <VeiculoDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="veiculos/editar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.VEICULOS_ESCRITA}>
                  <VeiculoDetalhesPage />
                </ProtectedRoute>
              }
            />

            {/* Rotas de Marcas */}
            <Route
              path="marcas"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.MARCAS_LEITURA}>
                  <MarcasPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="marcas/novo"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.MARCAS_ESCRITA}>
                  <MarcaDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="marcas/visualizar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.MARCAS_LEITURA}>
                  <MarcaDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="marcas/editar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.MARCAS_ESCRITA}>
                  <MarcaDetalhesPage />
                </ProtectedRoute>
              }
            />

            {/* Rotas de Modelos */}
            <Route
              path="modelos"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.MODELOS_LEITURA}>
                  <ModelosPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="modelos/novo"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.MODELOS_ESCRITA}>
                  <ModeloDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="modelos/visualizar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.MODELOS_LEITURA}>
                  <ModeloDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="modelos/editar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.MODELOS_ESCRITA}>
                  <ModeloDetalhesPage />
                </ProtectedRoute>
              }
            />

            {/* Rotas de Cores */}
            <Route
              path="cores"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.CORES_LEITURA}>
                  <CoresPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="cores/novo"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.CORES_ESCRITA}>
                  <CorDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="cores/visualizar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.CORES_LEITURA}>
                  <CorDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="cores/editar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.CORES_ESCRITA}>
                  <CorDetalhesPage />
                </ProtectedRoute>
              }
            />

            {/* Rotas de Fornecedores */}
            <Route
              path="fornecedores"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.FORNECEDORES_LEITURA}>
                  <FornecedoresPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="fornecedores/novo"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.FORNECEDORES_ESCRITA}>
                  <FornecedorDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="fornecedores/visualizar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.FORNECEDORES_LEITURA}>
                  <FornecedorDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="fornecedores/editar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.FORNECEDORES_ESCRITA}>
                  <FornecedorDetalhesPage />
                </ProtectedRoute>
              }
            />

            {/* Rotas de Produtos e Tipos de Produto */}
            <Route
              path="produtos"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.PRODUTOS_LEITURA}>
                  <ProdutosPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="produtos/novo"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.PRODUTOS_ESCRITA}>
                  <ProdutoDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="produtos/visualizar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.PRODUTOS_LEITURA}>
                  <ProdutoDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="produtos/editar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.PRODUTOS_ESCRITA}>
                  <ProdutoDetalhesPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="tipos-produto"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.TIPOS_PRODUTO_LEITURA}>
                  <TiposProdutoPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="tipos-produto/novo"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.TIPOS_PRODUTO_ESCRITA}>
                  <TipoProdutoDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="tipos-produto/visualizar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.TIPOS_PRODUTO_LEITURA}>
                  <TipoProdutoDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="tipos-produto/editar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.TIPOS_PRODUTO_ESCRITA}>
                  <TipoProdutoDetalhesPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="marcas-produto"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.MARCAS_PRODUTO_LEITURA}>
                  <MarcasProdutoPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="marcas-produto/novo"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.MARCAS_PRODUTO_ESCRITA}>
                  <MarcaProdutoDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="marcas-produto/visualizar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.MARCAS_PRODUTO_LEITURA}>
                  <MarcaProdutoDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="marcas-produto/editar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.MARCAS_PRODUTO_ESCRITA}>
                  <MarcaProdutoDetalhesPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="unidades-medida"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.UNIDADES_MEDIDA_LEITURA}>
                  <UnidadesMedidaPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="unidades-medida/novo"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.UNIDADES_MEDIDA_ESCRITA}>
                  <UnidadeMedidaDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="unidades-medida/visualizar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.UNIDADES_MEDIDA_LEITURA}>
                  <UnidadeMedidaDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="unidades-medida/editar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.UNIDADES_MEDIDA_ESCRITA}>
                  <UnidadeMedidaDetalhesPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="motivos-baixa-estoque"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.MOTIVOS_BAIXA_ESTOQUE_LEITURA}>
                  <MotivosBaixaEstoquePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="motivos-baixa-estoque/novo"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.MOTIVOS_BAIXA_ESTOQUE_ESCRITA}>
                  <MotivoBaixaEstoqueDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="motivos-baixa-estoque/visualizar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.MOTIVOS_BAIXA_ESTOQUE_LEITURA}>
                  <MotivoBaixaEstoqueDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="motivos-baixa-estoque/editar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.MOTIVOS_BAIXA_ESTOQUE_ESCRITA}>
                  <MotivoBaixaEstoqueDetalhesPage />
                </ProtectedRoute>
              }
            />

            {/* Rotas de Vendas e Formas de Pagamento */}
            <Route
              path="vendas"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.VENDAS_LEITURA}>
                  <VendasPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="vendas/novo"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.VENDAS_ESCRITA}>
                  <VendaDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="vendas/visualizar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.VENDAS_LEITURA}>
                  <VendaDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="vendas/editar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.VENDAS_ESCRITA}>
                  <VendaDetalhesPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="formas-pagamento"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.FORMAS_PAGAMENTO_LEITURA}>
                  <FormasPagamentoPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="formas-pagamento/novo"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.FORMAS_PAGAMENTO_ESCRITA}>
                  <FormaPagamentoDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="formas-pagamento/visualizar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.FORMAS_PAGAMENTO_LEITURA}>
                  <FormaPagamentoDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="formas-pagamento/editar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.FORMAS_PAGAMENTO_ESCRITA}>
                  <FormaPagamentoDetalhesPage />
                </ProtectedRoute>
              }
            />

            {/* Rotas de Empresas */}
            <Route
              path="empresas"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.EMPRESAS_LEITURA}>
                  <EmpresasPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="empresas/novo"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.EMPRESAS_ESCRITA}>
                  <EmpresaDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="empresas/visualizar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.EMPRESAS_LEITURA}>
                  <EmpresaDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="empresas/editar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.EMPRESAS_ESCRITA}>
                  <EmpresaDetalhesPage />
                </ProtectedRoute>
              }
            />

            {/* Rotas do Módulo Sistema */}
            <Route
              path="sistema/usuarios"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.USUARIOS_LEITURA}>
                  <UsuariosPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="sistema/usuarios/novo"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.USUARIOS_ESCRITA}>
                  <UsuarioDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="sistema/usuarios/visualizar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.USUARIOS_LEITURA}>
                  <UsuarioDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="sistema/usuarios/editar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.USUARIOS_ESCRITA}>
                  <UsuarioDetalhesPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="sistema/perfis"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.PERFIS_LEITURA}>
                  <PerfisPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="sistema/perfis/novo"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.PERFIS_ESCRITA}>
                  <PerfilDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="sistema/perfis/visualizar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.PERFIS_LEITURA}>
                  <PerfilDetalhesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="sistema/perfis/editar/:id"
              element={
                <ProtectedRoute requiredPermission={PermissaoEnum.PERFIS_ESCRITA}>
                  <PerfilDetalhesPage />
                </ProtectedRoute>
              }
            />
          </Route>
          <Route path="*" element={<PaginaNaoEncontradaPage />} />
        </Routes>
      </Suspense>
    </>
  );
};

export default App;
