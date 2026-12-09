import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { ClientesPage } from './pages/ClientesPage';
import { ClienteDetalhesPage } from './pages/ClienteDetalhesPage';
import { EmpresasPage } from './pages/EmpresasPage';
import { EmpresaDetalhesPage } from './pages/EmpresaDetalhesPage';
import { VeiculosPage } from './pages/VeiculosPage';
import { VeiculoDetalhesPage } from './pages/VeiculoDetalhesPage';
import { MarcasPage } from './pages/MarcasPage';
import { MarcaDetalhesPage } from './pages/MarcaDetalhesPage';
import { ModelosPage } from './pages/ModelosPage';
import { ModeloDetalhesPage } from './pages/ModeloDetalhesPage';
import { CoresPage } from './pages/CoresPage';
import { CorDetalhesPage } from './pages/CorDetalhesPage';
import { TiposProdutoPage } from './pages/TiposProdutoPage';
import { TipoProdutoDetalhesPage } from './pages/TipoProdutoDetalhesPage';
import { UnidadesMedidaPage } from './pages/UnidadesMedidaPage';
import { UnidadeMedidaDetalhesPage } from './pages/UnidadeMedidaDetalhesPage';
import { MotivosBaixaEstoquePage } from './pages/MotivosBaixaEstoquePage';
import { MotivoBaixaEstoqueDetalhesPage } from './pages/MotivoBaixaEstoqueDetalhesPage';
import { FornecedoresPage } from './pages/FornecedoresPage';
import { FornecedorDetalhesPage } from './pages/FornecedorDetalhesPage';
import { ProdutosPage } from './pages/ProdutosPage';
import { ProdutoDetalhesPage } from './pages/ProdutoDetalhesPage';
import { FormasPagamentoPage } from './pages/FormasPagamentoPage';
import { FormaPagamentoDetalhesPage } from './pages/FormaPagamentoDetalhesPage';
import { VendasPage } from './pages/VendasPage';
import { VendaDetalhesPage } from './pages/VendaDetalhesPage';
import { UsuariosPage } from './pages/UsuariosPage';
import { UsuarioDetalhesPage } from './pages/UsuarioDetalhesPage';
import { PerfisPage } from './pages/PerfisPage';
import { PerfilDetalhesPage } from './pages/PerfilDetalhesPage';
import { ConfirmarCadastroPage } from './pages/ConfirmarCadastroPage';
import { ConfirmarAlteracaoSenhaPage } from './pages/ConfirmarAlteracaoSenhaPage';
import { ConfirmarAlteracaoEmailPage } from './pages/ConfirmarAlteracaoEmailPage';
import { PerfilEnum } from './enums/PerfilEnum';

export const App: React.FC = () => {
  return (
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
  );
};

export default App;
