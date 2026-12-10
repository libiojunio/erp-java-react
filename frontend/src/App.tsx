import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { AtendimentoRapidoPage } from './pages/atendimento/AtendimentoRapidoPage';
import { LoginPage } from './pages/login/LoginPage';
import { ClientesPage } from './pages/clientes/ClientesPage';
import { ClienteDetalhesPage } from './pages/clientes/ClienteDetalhesPage';
import { EmpresasPage } from './pages/empresas/EmpresasPage';
import { EmpresaDetalhesPage } from './pages/empresas/EmpresaDetalhesPage';
import { VeiculosPage } from './pages/veiculos/VeiculosPage';
import { VeiculoDetalhesPage } from './pages/veiculos/VeiculoDetalhesPage';
import { MarcasPage } from './pages/marcas/MarcasPage';
import { MarcaDetalhesPage } from './pages/marcas/MarcaDetalhesPage';
import { ModelosPage } from './pages/modelos/ModelosPage';
import { ModeloDetalhesPage } from './pages/modelos/ModeloDetalhesPage';
import { CoresPage } from './pages/cores/CoresPage';
import { CorDetalhesPage } from './pages/cores/CorDetalhesPage';
import { TiposProdutoPage } from './pages/tipos-produto/TiposProdutoPage';
import { TipoProdutoDetalhesPage } from './pages/tipos-produto/TipoProdutoDetalhesPage';
import { MarcasProdutoPage } from './pages/marcas-produto/MarcasProdutoPage';
import { MarcaProdutoDetalhesPage } from './pages/marcas-produto/MarcaProdutoDetalhesPage';
import { UnidadesMedidaPage } from './pages/unidades-medida/UnidadesMedidaPage';
import { UnidadeMedidaDetalhesPage } from './pages/unidades-medida/UnidadeMedidaDetalhesPage';
import { MotivosBaixaEstoquePage } from './pages/motivos-baixa-estoque/MotivosBaixaEstoquePage';
import { MotivoBaixaEstoqueDetalhesPage } from './pages/motivos-baixa-estoque/MotivoBaixaEstoqueDetalhesPage';
import { FornecedoresPage } from './pages/fornecedores/FornecedoresPage';
import { FornecedorDetalhesPage } from './pages/fornecedores/FornecedorDetalhesPage';
import { ProdutosPage } from './pages/produtos/ProdutosPage';
import { ProdutoDetalhesPage } from './pages/produtos/ProdutoDetalhesPage';
import { FormasPagamentoPage } from './pages/formas-pagamento/FormasPagamentoPage';
import { FormaPagamentoDetalhesPage } from './pages/formas-pagamento/FormaPagamentoDetalhesPage';
import { VendasPage } from './pages/vendas/VendasPage';
import { VendaDetalhesPage } from './pages/vendas/VendaDetalhesPage';
import { UsuariosPage } from './pages/usuarios/UsuariosPage';
import { UsuarioDetalhesPage } from './pages/usuarios/UsuarioDetalhesPage';
import { PerfisPage } from './pages/perfis/PerfisPage';
import { PerfilDetalhesPage } from './pages/perfis/PerfilDetalhesPage';
import { ConfirmarCadastroPage } from './pages/confirmacao/ConfirmarCadastroPage';
import { ConfirmarAlteracaoSenhaPage } from './pages/confirmacao/ConfirmarAlteracaoSenhaPage';
import { ConfirmarAlteracaoEmailPage } from './pages/confirmacao/ConfirmarAlteracaoEmailPage';
import { PerfilEnum } from './enums/PerfilEnum';

const ROTAS_FIXAS_TITULO: Record<string, string> = {
  '/': 'Início',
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
  { prefixo: '/pecas', nome: 'Produtos' },
  { prefixo: '/tipos-produto', nome: 'Tipos de produtos' },
  { prefixo: '/tipos-peca', nome: 'Tipos de produtos' },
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

  return 'Delta';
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
      <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/confirmar-cadastro" element={<ConfirmarCadastroPage />} />
      <Route path="/confirmar-alteracao-senha" element={<ConfirmarAlteracaoSenhaPage />} />
      <Route path="/confirmar-alteracao-email" element={<ConfirmarAlteracaoEmailPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="atendimento" element={<AtendimentoRapidoPage />} />

        {/* Rotas de Clientes */}
        <Route path="clientes" element={<ClientesPage />} />
        <Route path="clientes/novo" element={<ClienteDetalhesPage />} />
        <Route path="clientes/visualizar/:id" element={<ClienteDetalhesPage />} />
        <Route path="clientes/editar/:id" element={<ClienteDetalhesPage />} />

        {/* Rotas de Veículos */}
        <Route path="veiculos" element={<VeiculosPage />} />
        <Route path="veiculos/novo" element={<VeiculoDetalhesPage />} />
        <Route path="veiculos/visualizar/:id" element={<VeiculoDetalhesPage />} />
        <Route path="veiculos/editar/:id" element={<VeiculoDetalhesPage />} />

        {/* Rotas de Marcas */}
        <Route path="marcas" element={<MarcasPage />} />
        <Route path="marcas/novo" element={<MarcaDetalhesPage />} />
        <Route path="marcas/visualizar/:id" element={<MarcaDetalhesPage />} />
        <Route path="marcas/editar/:id" element={<MarcaDetalhesPage />} />

        {/* Rotas de Modelos */}
        <Route path="modelos" element={<ModelosPage />} />
        <Route path="modelos/novo" element={<ModeloDetalhesPage />} />
        <Route path="modelos/visualizar/:id" element={<ModeloDetalhesPage />} />
        <Route path="modelos/editar/:id" element={<ModeloDetalhesPage />} />

        {/* Rotas de Cores */}
        <Route path="cores" element={<CoresPage />} />
        <Route path="cores/novo" element={<CorDetalhesPage />} />
        <Route path="cores/visualizar/:id" element={<CorDetalhesPage />} />
        <Route path="cores/editar/:id" element={<CorDetalhesPage />} />

        {/* Rotas de Fornecedores */}
        <Route path="fornecedores" element={<FornecedoresPage />} />
        <Route path="fornecedores/novo" element={<FornecedorDetalhesPage />} />
        <Route path="fornecedores/visualizar/:id" element={<FornecedorDetalhesPage />} />
        <Route path="fornecedores/editar/:id" element={<FornecedorDetalhesPage />} />

        {/* Rotas de Produtos e Tipos de Produto */}
        <Route path="produtos" element={<ProdutosPage />} />
        <Route path="produtos/novo" element={<ProdutoDetalhesPage />} />
        <Route path="produtos/visualizar/:id" element={<ProdutoDetalhesPage />} />
        <Route path="produtos/editar/:id" element={<ProdutoDetalhesPage />} />

        <Route path="pecas" element={<Navigate to="/produtos" replace />} />
        <Route path="pecas/novo" element={<Navigate to="/produtos/novo" replace />} />
        <Route path="pecas/visualizar/:id" element={<ProdutoDetalhesPage />} />
        <Route path="pecas/editar/:id" element={<ProdutoDetalhesPage />} />

        <Route path="tipos-produto" element={<TiposProdutoPage />} />
        <Route path="tipos-produto/novo" element={<TipoProdutoDetalhesPage />} />
        <Route path="tipos-produto/visualizar/:id" element={<TipoProdutoDetalhesPage />} />
        <Route path="tipos-produto/editar/:id" element={<TipoProdutoDetalhesPage />} />

        <Route path="tipos-peca" element={<Navigate to="/tipos-produto" replace />} />
        <Route path="tipos-peca/novo" element={<Navigate to="/tipos-produto/novo" replace />} />
        <Route path="tipos-peca/visualizar/:id" element={<TipoProdutoDetalhesPage />} />
        <Route path="tipos-peca/editar/:id" element={<TipoProdutoDetalhesPage />} />

        <Route path="marcas-produto" element={<MarcasProdutoPage />} />
        <Route path="marcas-produto/novo" element={<MarcaProdutoDetalhesPage />} />
        <Route path="marcas-produto/visualizar/:id" element={<MarcaProdutoDetalhesPage />} />
        <Route path="marcas-produto/editar/:id" element={<MarcaProdutoDetalhesPage />} />

        <Route path="unidades-medida" element={<UnidadesMedidaPage />} />
        <Route path="unidades-medida/novo" element={<UnidadeMedidaDetalhesPage />} />
        <Route path="unidades-medida/visualizar/:id" element={<UnidadeMedidaDetalhesPage />} />
        <Route path="unidades-medida/editar/:id" element={<UnidadeMedidaDetalhesPage />} />

        <Route path="motivos-baixa-estoque" element={<MotivosBaixaEstoquePage />} />
        <Route path="motivos-baixa-estoque/novo" element={<MotivoBaixaEstoqueDetalhesPage />} />
        <Route path="motivos-baixa-estoque/visualizar/:id" element={<MotivoBaixaEstoqueDetalhesPage />} />
        <Route path="motivos-baixa-estoque/editar/:id" element={<MotivoBaixaEstoqueDetalhesPage />} />

        {/* Rotas de Vendas e Formas de Pagamento */}
        <Route path="vendas" element={<VendasPage />} />
        <Route path="vendas/novo" element={<VendaDetalhesPage />} />
        <Route path="vendas/visualizar/:id" element={<VendaDetalhesPage />} />
        <Route path="vendas/editar/:id" element={<VendaDetalhesPage />} />

        <Route path="formas-pagamento" element={<FormasPagamentoPage />} />
        <Route path="formas-pagamento/novo" element={<FormaPagamentoDetalhesPage />} />
        <Route path="formas-pagamento/visualizar/:id" element={<FormaPagamentoDetalhesPage />} />
        <Route path="formas-pagamento/editar/:id" element={<FormaPagamentoDetalhesPage />} />

        {/* Rotas de Empresas (Restritas a Administradores) */}
        <Route
          path="empresas"
          element={
            <ProtectedRoute requiredRole={PerfilEnum.ADMIN}>
              <EmpresasPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="empresas/novo"
          element={
            <ProtectedRoute requiredRole={PerfilEnum.ADMIN}>
              <EmpresaDetalhesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="empresas/visualizar/:id"
          element={
            <ProtectedRoute requiredRole={PerfilEnum.ADMIN}>
              <EmpresaDetalhesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="empresas/editar/:id"
          element={
            <ProtectedRoute requiredRole={PerfilEnum.ADMIN}>
              <EmpresaDetalhesPage />
            </ProtectedRoute>
          }
        />

        {/* Rotas do Módulo Sistema (Restritas a Administradores) */}
        <Route
          path="sistema/usuarios"
          element={
            <ProtectedRoute requiredRole={PerfilEnum.ADMIN}>
              <UsuariosPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="sistema/usuarios/novo"
          element={
            <ProtectedRoute requiredRole={PerfilEnum.ADMIN}>
              <UsuarioDetalhesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="sistema/usuarios/visualizar/:id"
          element={
            <ProtectedRoute requiredRole={PerfilEnum.ADMIN}>
              <UsuarioDetalhesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="sistema/usuarios/editar/:id"
          element={
            <ProtectedRoute requiredRole={PerfilEnum.ADMIN}>
              <UsuarioDetalhesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="sistema/perfis"
          element={
            <ProtectedRoute requiredRole={PerfilEnum.ADMIN}>
              <PerfisPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="sistema/perfis/novo"
          element={
            <ProtectedRoute requiredRole={PerfilEnum.ADMIN}>
              <PerfilDetalhesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="sistema/perfis/visualizar/:id"
          element={
            <ProtectedRoute requiredRole={PerfilEnum.ADMIN}>
              <PerfilDetalhesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="sistema/perfis/editar/:id"
          element={
            <ProtectedRoute requiredRole={PerfilEnum.ADMIN}>
              <PerfilDetalhesPage />
            </ProtectedRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  );
};

export default App;
