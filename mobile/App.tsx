import React from 'react';
import { StatusBar } from 'react-native';
import { Provider as PaperProvider, MD3LightTheme } from 'react-native-paper';
import { Routes } from './src/routes';
import { AuthProvider } from './src/contexts/AuthContext'; // <--- Importação do Contexto
import { colors } from './src/theme/colors';

// Configuração do tema visual (cores do app)
const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    secondary: colors.secondary,
    background: colors.background,
  },
};

export default function App() {
  return (
    <PaperProvider theme={theme}>
      {/* O AuthProvider deve envolver as Rotas para prover o usuário logado */}
      <AuthProvider>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <Routes />
      </AuthProvider>
    </PaperProvider>
  );
}