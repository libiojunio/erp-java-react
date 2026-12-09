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
