import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Empresa,
  Usuario,
  LoginResponseData,
  AuthContextType,
} from '../types/auth';
import { ApiResponse } from '../types/comum';
import { STORAGE_KEYS } from '../constants/textos';
import { limparTodosCachesLocais } from '../services/cacheLocalService';
import { temPermissaoUsuario, usuarioEhAdmin } from '../enums/PermissaoEnum';

export type { Empresa, Usuario, AuthContextType };

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function lerCacheJson<T>(chave: string): T | null {
  const salvo = localStorage.getItem(chave);
  if (salvo) {
    try {
      return JSON.parse(salvo);
    } catch {
      return null;
    }
  }
  return null;
}

function salvarDadosEmpresaAtiva(data: LoginResponseData) {
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.usuario));
  if (data.empresaAtiva) {
    localStorage.setItem(STORAGE_KEYS.EMPRESA_ATIVA, JSON.stringify(data.empresaAtiva));
    localStorage.setItem(STORAGE_KEYS.EMPRESA_ATIVA_ID, data.empresaAtiva.id.toString());
  }
}

function limparCacheSessao() {
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);
  localStorage.removeItem(STORAGE_KEYS.EMPRESA_ATIVA);
  localStorage.removeItem(STORAGE_KEYS.EMPRESA_ATIVA_ID);
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [usuario, setUsuario] = useState<Usuario | null>(() => lerCacheJson<Usuario>(STORAGE_KEYS.USER));
  const [empresaAtiva, setEmpresaAtiva] = useState<Empresa | null>(() => lerCacheJson<Empresa>(STORAGE_KEYS.EMPRESA_ATIVA));
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem(STORAGE_KEYS.TOKEN);

    if (!storedToken) {
      setIsLoading(false);
      return;
    }

    api.get<ApiResponse<LoginResponseData>>('/auth/me')
      .then((res) => {
        const data = res.data.dados;
        setUsuario(data.usuario);
        setEmpresaAtiva(data.empresaAtiva);
        setEmpresas(data.empresas || []);
        salvarDadosEmpresaAtiva(data);
      })
      .catch(() => {
        limparCacheSessao();
        setUsuario(null);
        setEmpresaAtiva(null);
        setEmpresas([]);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const login = async (email: string, senha: string): Promise<LoginResponseData> => {
    setIsLoading(true);
    try {
      const res = await api.post<ApiResponse<LoginResponseData>>('/auth/login', { email, senha });
      const data = res.data.dados;

      limparTodosCachesLocais();
      localStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
      salvarDadosEmpresaAtiva(data);

      setUsuario(data.usuario);
      setEmpresaAtiva(data.empresaAtiva);
      setEmpresas(data.empresas || []);
      return data;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    limparCacheSessao();
    setUsuario(null);
    setEmpresaAtiva(null);
    setEmpresas([]);
    window.location.href = '/login';
  };

  const selecionarEmpresa = async (empresaId: number) => {
    try {
      const res = await api.post<ApiResponse<LoginResponseData>>('/auth/empresa-ativa', { empresaId });
      const data = res.data.dados;

      limparTodosCachesLocais();
      localStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
      salvarDadosEmpresaAtiva(data);

      setUsuario(data.usuario);
      setEmpresaAtiva(data.empresaAtiva);
      setEmpresas(data.empresas || []);
    } catch (err) {
      console.error('Erro ao trocar empresa ativa:', err);
      throw err;
    }
  };

  const ehAdmin = usuarioEhAdmin(usuario);

  const temPermissao = (permissao?: string) => temPermissaoUsuario(usuario, permissao);

  return (
    <AuthContext.Provider
      value={{
        usuario,
        empresaAtiva,
        empresas,
        isAuthenticated: !!usuario,
        isLoading,
        ehAdmin,
        temPermissao,
        login,
        logout,
        selecionarEmpresa,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};
