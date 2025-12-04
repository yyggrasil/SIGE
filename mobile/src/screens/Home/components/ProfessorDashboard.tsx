import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet, Alert } from 'react-native';
import { Card, Title, Button, Avatar, Text, ActivityIndicator } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native'; // <--- Importação necessária
import { colors } from '../../../theme/colors';
import api from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';

interface Materia {
  id: number;
  nome: string;
  professorId: number;
  modeloEnsino: {
    nome: string;
  };
}

export function ProfessorDashboard() {
  // Hook de navegação para trocar de tela
  const navigation = useNavigation<any>(); 
  
  const [materias, setMaterias] = useState<Materia[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  async function fetchMaterias() {
    try {
      setLoading(true);
      const response = await api.get('/materias');
      
      const minhasMaterias = response.data.filter(
        (m: Materia) => m.professorId === user?.id
      );

      setMaterias(minhasMaterias);
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível carregar suas disciplinas.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMaterias();
  }, []);

  // Função atualizada para navegar de verdade
  function handleSelectMateria(id: number, nome: string) {
    navigation.navigate('ProfessorMateriaDetails', { id, nome });
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{marginTop: 10}}>Carregando disciplinas...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Title style={styles.header}>Minhas Disciplinas</Title>
      
      <FlatList 
        data={materias}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={{ paddingBottom: 20 }}
        onRefresh={fetchMaterias}
        refreshing={loading}
        renderItem={({ item }) => (
          <Card 
            style={styles.card} 
            // Agora chamamos a função passando ID e Nome
            onPress={() => handleSelectMateria(item.id, item.nome)}
          >
            <Card.Title 
              title={item.nome}
              subtitle={item.modeloEnsino?.nome || 'Disciplina Regular'}
              titleStyle={{ fontWeight: 'bold' }}
              left={(props) => <Avatar.Icon {...props} icon="book-open-variant" style={{backgroundColor: colors.secondary}} />}
              right={(props) => <Button onPress={() => handleSelectMateria(item.id, item.nome)}>Abrir</Button>}
            />
          </Card>
        )}
        ListEmptyComponent={() => (
          <Text style={{ textAlign: 'center', marginTop: 20, color: '#888' }}>
            Nenhuma disciplina vinculada ao seu cadastro.
          </Text>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { marginBottom: 16, fontSize: 20, color: colors.primary, fontWeight: 'bold' },
  card: { marginBottom: 12, backgroundColor: 'white', elevation: 2 }
});