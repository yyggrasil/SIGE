import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Appbar } from 'react-native-paper';
import { useAuth } from '../../contexts/AuthContext';
import { colors } from '../../theme/colors';

import { AdminDashboard } from './components/AdminDashboard';
import { ProfessorDashboard } from './components/ProfessorDashboard';

export function Home() {
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <Appbar.Header style={{ backgroundColor: colors.primary }}>
        <Appbar.Content 
          title="Portal SIGE" 
          subtitle={`Olá, ${user?.nome || 'Usuário'}`} 
          color="white" 
        />
      </Appbar.Header>

      {/* Renderização Condicional do Dashboard */}
      {user?.isAdmin ? <AdminDashboard /> : <ProfessorDashboard />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
});