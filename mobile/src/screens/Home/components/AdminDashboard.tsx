import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { SegmentedButtons, Card, FAB, Avatar, ActivityIndicator, Text } from 'react-native-paper';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { colors } from '../../../theme/colors';
import api from '../../../services/api';

interface Funcionario {
  id: number;
  nome: string;
  email: string;
  administrativo: boolean;
}

export function AdminDashboard() {
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();

  const [view, setView] = useState('alunos');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function fetchData() {
    setLoading(true);
    try {
      let response;
      
      if (view === 'alunos') {
        response = await api.get('/alunos');
        setData(response.data);
      } 
      else if (view === 'professores') {
        response = await api.get('/funcionarios');
        const profs = response.data.filter((f: Funcionario) => !f.administrativo);
        setData(profs);
      } 
      else if (view === 'materias') {
        response = await api.get('/materias');
        setData(response.data);
      }

    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Falha ao carregar dados do servidor.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isFocused) {
      fetchData();
    }
  }, [view, isFocused]);

  // --- LÓGICA DE CLIQUE ATUALIZADA COMPLETA ---
  function handleItemPress(item: any) {
    if (view === 'alunos') {
      navigation.navigate('StudentDetails', { id: item.id });
    } 
    else if (view === 'professores') {
      navigation.navigate('ProfessorDetails', { id: item.id });
    } 
    else if (view === 'materias') {
      // Agora navega para os detalhes da matéria (Diário de Classe)
      navigation.navigate('MateriaDetails', { id: item.id, nome: item.nome });
    }
  }

  const renderItem = ({ item }: { item: any }) => {
    let title = item.nome;
    let subtitle = '';
    let icon = '';
    let iconColor = colors.primary;

    if (view === 'alunos') {
      subtitle = `Status: ${item.status}`;
      icon = 'account-school';
      iconColor = item.status === 'ATIVO' ? 'green' : 'red';
    } else if (view === 'professores') {
      subtitle = item.email;
      icon = 'teach';
      iconColor = colors.secondary;
    } else if (view === 'materias') {
      subtitle = `${item.modeloEnsino?.nome || ''} - Prof. ${item.professor?.nome || '?'}`;
      icon = 'book-open-variant';
    }

    return (
      <Card 
        style={styles.card} 
        onPress={() => handleItemPress(item)}
      >
        <Card.Title
          title={title}
          subtitle={subtitle}
          left={(props) => <Avatar.Icon {...props} icon={icon} style={{ backgroundColor: iconColor }} />}
          right={(props) => <Avatar.Icon {...props} icon="chevron-right" size={24} style={{backgroundColor: 'transparent'}} color="#ccc" />}
        />
      </Card>
    );
  };

  function handleAdd() {
    if (view === 'alunos') navigation.navigate('RegisterAluno');
    else if (view === 'professores') navigation.navigate('RegisterProfessor');
    else if (view === 'materias') navigation.navigate('RegisterMateria');
  }

  return (
    <View style={styles.container}>
      <View style={styles.toggleContainer}>
        <SegmentedButtons
          value={view}
          onValueChange={setView}
          buttons={[
            { value: 'alunos', label: 'Alunos' },
            { value: 'professores', label: 'Profs' },
            { value: 'materias', label: 'Matérias' },
          ]}
        />
      </View>

      {loading && data.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ marginTop: 10 }}>Carregando...</Text>
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingBottom: 80 }}
          renderItem={renderItem}
          onRefresh={fetchData} 
          refreshing={loading}
          ListEmptyComponent={() => (
            <Text style={{ textAlign: 'center', marginTop: 20, color: '#888' }}>
              Nenhum registro encontrado.
            </Text>
          )}
        />
      )}

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={handleAdd}
        color="white"
        label={view === 'professores' ? 'Novo Prof' : view === 'materias' ? 'Nova Matéria' : 'Novo Aluno'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  toggleContainer: { marginBottom: 16 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: { marginBottom: 12, backgroundColor: 'white', elevation: 2 },
  fab: { position: 'absolute', margin: 16, right: 0, bottom: 0, backgroundColor: colors.primary },
});