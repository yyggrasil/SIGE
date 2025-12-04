import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, Alert, Modal } from 'react-native';
import { Appbar, Card, Avatar, FAB, Text, ActivityIndicator, Button, Title, List, Divider } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import api from '../../services/api';
import { colors } from '../../theme/colors';

interface RouteParams {
  id: number;   // ID da Matéria
  nome: string; // Nome da Matéria (para o título)
}

// Aluno já matriculado
interface Matricula {
  id: number; // ID da matricula_disciplina (usado para deletar)
  aluno: {
    id: number;
    nome: string;
    cpf: string;
  };
  status: string;
  media: number;
}

// Aluno disponível para matrícula
interface AlunoDisponivel {
  matriculaGlobalId: number; // ID que usaremos para matricular
  alunoId: number;
  nome: string;
  cpf: string;
}

export function MateriaDetails() {
  const navigation = useNavigation();
  const route = useRoute();
  const { id, nome } = route.params as RouteParams;

  const [matriculas, setMatriculas] = useState<Matricula[]>([]);
  const [loading, setLoading] = useState(true);

  // --- ESTADOS PARA O MODAL DE ADICIONAR ALUNO ---
  const [modalVisible, setModalVisible] = useState(false);
  const [disponiveis, setDisponiveis] = useState<AlunoDisponivel[]>([]);
  const [loadingDisponiveis, setLoadingDisponiveis] = useState(false);

  // 1. Busca os alunos matriculados na matéria
  async function fetchMatriculados() {
    setLoading(true);
    try {
      const response = await api.get(`/matriculas-disciplina/materia/${id}`);
      setMatriculas(response.data);
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível carregar a lista de alunos.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMatriculados();
  }, [id]);

  // 2. Busca alunos disponíveis (para o Modal)
  async function fetchDisponiveis() {
    setLoadingDisponiveis(true);
    try {
      const response = await api.get(`/matriculas-disciplina/disponiveis/${id}`);
      setDisponiveis(response.data);
    } catch (error) {
      Alert.alert('Erro', 'Falha ao buscar alunos disponíveis para esta matéria.');
    } finally {
      setLoadingDisponiveis(false);
    }
  }

  // Ao abrir o modal, carrega a lista
  useEffect(() => {
    if (modalVisible) {
      fetchDisponiveis();
    }
  }, [modalVisible]);

  // 3. Adicionar Aluno (POST)
  async function handleAddAluno(aluno: AlunoDisponivel) {
    try {
      await api.post('/matriculas-disciplina', {
        materiaId: id,
        matriculaGlobalId: aluno.matriculaGlobalId
      });
      
      Alert.alert('Sucesso', `${aluno.nome} matriculado!`);
      setModalVisible(false);
      fetchMatriculados(); // Atualiza a lista principal
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível realizar a matrícula.');
    }
  }

  // 4. Remover Aluno (DELETE)
  function handleRemoveAluno(matriculaId: number, nomeAluno: string) {
    Alert.alert(
      'Remover Aluno',
      `Deseja cancelar a matrícula de ${nomeAluno} nesta matéria?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Confirmar', 
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/matriculas-disciplina/${matriculaId}`);
              fetchMatriculados(); // Atualiza a lista
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível remover o aluno.');
            }
          }
        }
      ]
    );
  }

  return (
    <View style={styles.container}>
      <Appbar.Header style={{ backgroundColor: colors.primary }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} color="white" />
        <Appbar.Content title={nome} subtitle="Diário de Classe" color="white" />
      </Appbar.Header>

      {/* LISTA DE ALUNOS MATRICULADOS */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={matriculas}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
          renderItem={({ item }) => (
            <Card style={styles.card} onPress={() => handleRemoveAluno(item.id, item.aluno.nome)}>
              <Card.Title
                title={item.aluno.nome}
                subtitle={`Média Atual: ${item.media} • Status: ${item.status}`}
                left={(props) => <Avatar.Text {...props} label={item.aluno.nome.substring(0,2)} style={{backgroundColor: colors.secondary}} />}
                right={(props) => <Avatar.Icon {...props} icon="delete-outline" size={40} style={{backgroundColor: 'transparent'}} color={colors.error} />}
              />
            </Card>
          )}
          ListEmptyComponent={() => (
            <Text style={{ textAlign: 'center', marginTop: 40, color: '#888' }}>
              Nenhum aluno matriculado nesta matéria.
            </Text>
          )}
        />
      )}

      <FAB
        icon="account-plus"
        label="Matricular Aluno"
        style={styles.fab}
        onPress={() => setModalVisible(true)}
        color="white"
      />

      {/* --- MODAL PARA ADICIONAR ALUNOS --- */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalHeader}>
          <Title>Alunos Disponíveis</Title>
          <Button onPress={() => setModalVisible(false)}>Fechar</Button>
        </View>
        
        <View style={styles.modalBody}>
          <Text style={{ marginBottom: 10, color: '#666' }}>
            Listando apenas alunos do mesmo nível de ensino que ainda não cursam esta matéria.
          </Text>

          {loadingDisponiveis ? (
            <ActivityIndicator animating={true} color={colors.primary} style={{ marginTop: 20 }} />
          ) : (
            <FlatList
              data={disponiveis}
              keyExtractor={(item) => String(item.alunoId)}
              ItemSeparatorComponent={() => <Divider />}
              renderItem={({ item }) => (
                <List.Item
                  title={item.nome}
                  description={`CPF: ${item.cpf}`}
                  left={props => <List.Icon {...props} icon="account-school" />}
                  right={props => <Button mode="text" onPress={() => handleAddAluno(item)}>Adicionar</Button>}
                />
              )}
              ListEmptyComponent={() => (
                <Text style={{ textAlign: 'center', marginTop: 20 }}>Todos os alunos elegíveis já estão matriculados.</Text>
              )}
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: { marginBottom: 10, backgroundColor: 'white' },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary,
  },
  // Modal Styles
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#eee'
  },
  modalBody: {
    flex: 1,
    padding: 16
  }
});