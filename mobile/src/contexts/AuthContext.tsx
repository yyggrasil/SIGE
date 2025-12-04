import React, { createContext, useState, useContext, ReactNode } from 'react';
import api from '../services/api';
import { Alert } from 'react-native';

interface User {
  id: number;
  nome: string;
  email: string;
  isAdmin: boolean;
}

interface AuthContextData {
  user: User | null;
  signIn: (email: string, senha: string) => Promise<void>;
  signOut: () => void;
  loadingAuth: boolean;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(false);

  async function signIn(email: string, senha: string) {
    setLoadingAuth(true);
    try {
      // Chama a rota /sessions do backend
      const response = await api.post('/sessions', {
        email,
        senha
      });

      const { id, nome, administrativo } = response.data;

      // Mapeia a resposta do banco para o estado do app
      // administrativo (banco) -> isAdmin (app)
      setUser({
        id,
        nome,
        email,
        isAdmin: administrativo 
      });

    } catch (error: any) {
      console.error(error);
      if (error.response?.status === 401) {
        Alert.alert('Erro', 'E-mail ou senha incorretos.');
      } else {
        Alert.alert('Erro', 'Não foi possível conectar ao servidor.\nVerifique se o backend está rodando e o IP correto.');
      }
      // Lança o erro para que a tela de Login saiba que falhou
      throw error; 
    } finally {
      setLoadingAuth(false);
    }
  }

  function signOut() {
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, signIn, signOut, loadingAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}