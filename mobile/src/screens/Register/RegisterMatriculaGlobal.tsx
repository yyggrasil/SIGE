import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, FlatList } from 'react-native';
import { Button, Title, Appbar, List, ActivityIndicator, Text } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import api from '../../services/api';
import { colors } from '../../theme/colors';

interface RouteParams {
  alunoId: number;
  nomeAluno: string;
}

interface ModeloEnsino {
  id: number;
  nome: string;
  descricao?: string;
}

export function RegisterMatriculaGlobal() {
  const navigation = useNavigation();
  const route = useRoute();
  const { alunoId, nomeAluno } = route.params as RouteParams;

  const [loading, setLoading] = useState(false);
  const [modelos, setModelos] = useState<ModeloEnsino[]>([]);
  const [modeloSelecionado, setModeloSelecionado] = useState<number | null>(null);
  const [loadingModelos, setLoadingModelos] = useState(true);

  // Busca os modelos de ensino (Médio, Fundamental) da API
  useEffect(() => {
    async function fetchModelos() {
      try {
        const response = await api.get('/modelos-ensino');
        setModelos(response.data);
      } catch (error) {
        Alert.alert('Erro', 'Não foi possível carregar os modelos de ensino.');
      } finally {
        setLoadingModelos(false);
      }
    }
    fetchModelos();
  }, []);

  async function handleMatricula() {
    if (!modeloSelecionado) {
      Alert.alert('Atenção', 'Selecione um modelo de ensino.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/matriculas-globais', {
        alunoId: alunoId,
        modeloEnsinoId: modeloSelecionado
      });

      Alert.alert('Sucesso', 'Matrícula no curso realizada!');
      navigation.goBack();
    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.error || 'Erro ao realizar matrícula.';
      Alert.alert('Erro', msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Appbar.Header style={{ backgroundColor: colors.primary }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} color="white" />
        <Appbar.Content title="Nova Matrícula" color="white" />
      </Appbar.Header>

      <View style={styles.content}>
        <Title style={styles.title}>Aluno: {nomeAluno}</Title>
        <Text style={styles.subtitle}>Selecione o curso para matricular:</Text>

        {loadingModelos ? (
          <ActivityIndicator animating={true} color={colors.primary} style={{ marginTop: 20 }} />
        ) : (
          <FlatList
            data={modelos}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <List.Item
                title={item.nome}
                description={item.descricao}
                left={props => <List.Icon {...props} icon="school" />}
                right={props => (
                  <List.Icon 
                    {...props} 
                    icon={modeloSelecionado === item.id ? "radiobox-marked" : "radiobox-blank"} 
                    color={modeloSelecionado === item.id ? colors.primary : '#888'}
                  />
                )}
                onPress={() => setModeloSelecionado(item.id)}
                style={{
                  backgroundColor: 'white',
                  marginBottom: 8,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: modeloSelecionado === item.id ? colors.primary : 'transparent',
                  elevation: 1
                }}
              />
            )}
            ListEmptyComponent={() => <Text style={{textAlign: 'center', marginTop: 20}}>Nenhum modelo de ensino cadastrado.</Text>}
          />
        )}

        <Button 
          mode="contained" 
          onPress={handleMatricula} 
          loading={loading}
          disabled={loading || !modeloSelecionado}
          style={styles.button}
          buttonColor={colors.primary}
        >
          Confirmar Matrícula
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { flex: 1, padding: 20 },
  title: { fontSize: 20, fontWeight: 'bold', color: colors.primary, marginBottom: 5 },
  subtitle: { fontSize: 16, marginBottom: 15, color: '#666' },
  list: { paddingBottom: 20 },
  button: { marginTop: 20, paddingVertical: 6 }
});