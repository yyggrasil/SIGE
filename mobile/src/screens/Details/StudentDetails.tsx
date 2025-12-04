import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { TextInput, Button, Title, Appbar, Switch, Text, Divider } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import api from '../../services/api';
import { colors } from '../../theme/colors';

interface RouteParams {
  id: number;
}

export function StudentDetails() {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { id } = route.params as RouteParams;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Estados do formulário
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [cpf, setCpf] = useState('');
  const [statusAtivo, setStatusAtivo] = useState(true);

  // Busca dados do aluno
  useEffect(() => {
    async function fetchAluno() {
      try {
        const response = await api.get(`/alunos/${id}`);
        const aluno = response.data;
        
        setNome(aluno.nome);
        setCpf(aluno.cpf);
        setEmail(aluno.email || '');
        setTelefone(aluno.telefone || '');
        setStatusAtivo(aluno.status === 'ATIVO');
      } catch (error) {
        Alert.alert('Erro', 'Não foi possível carregar os dados do aluno.');
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    }
    fetchAluno();
  }, [id]);

  async function handleUpdate() {
    setSaving(true);
    try {
      await api.put(`/alunos/${id}`, {
        nome,
        email,
        telefone,
        status: statusAtivo ? 'ATIVO' : 'INATIVO'
      });
      Alert.alert('Sucesso', 'Dados atualizados!');
      setIsEditing(false);
    } catch (error) {
      Alert.alert('Erro', 'Falha ao atualizar dados.');
    } finally {
      setSaving(false);
    }
  }

  function handleDelete() {
    Alert.alert(
      'Confirmar Exclusão',
      'Tem certeza que deseja remover este aluno? Essa ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/alunos/${id}`);
              Alert.alert('Sucesso', 'Aluno removido.');
              navigation.goBack();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir. O aluno pode ter matrículas ativas.');
            }
          }
        }
      ]
    );
  }

  // Navega para a tela de Matrícula Global
  function handleNavigateToMatricula() {
    navigation.navigate('RegisterMatriculaGlobal', {
      alunoId: id,
      nomeAluno: nome
    });
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Appbar.Header style={{ backgroundColor: colors.primary }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} color="white" />
        <Appbar.Content title={isEditing ? "Editando Aluno" : "Detalhes do Aluno"} color="white" />
        {!isEditing && (
          <Appbar.Action icon="pencil" color="white" onPress={() => setIsEditing(true)} />
        )}
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.content}>
        <Title style={styles.sectionTitle}>Dados Pessoais</Title>
        
        <TextInput
          label="Nome Completo"
          mode="outlined"
          value={nome}
          onChangeText={setNome}
          disabled={!isEditing}
          style={styles.input}
        />

        <TextInput
          label="CPF"
          mode="outlined"
          value={cpf}
          disabled={true}
          style={[styles.input, { backgroundColor: '#e0e0e0' }]}
        />

        <TextInput
          label="Email"
          mode="outlined"
          value={email}
          onChangeText={setEmail}
          disabled={!isEditing}
          keyboardType="email-address"
          style={styles.input}
        />

        <TextInput
          label="Telefone"
          mode="outlined"
          value={telefone}
          onChangeText={setTelefone}
          disabled={!isEditing}
          keyboardType="phone-pad"
          style={styles.input}
        />

        <View style={styles.switchContainer}>
          <Text style={{ fontSize: 16 }}>Status: {statusAtivo ? 'ATIVO' : 'INATIVO'}</Text>
          <Switch 
            value={statusAtivo} 
            onValueChange={setStatusAtivo} 
            disabled={!isEditing}
            color={colors.primary}
          />
        </View>

        {isEditing ? (
          <View style={styles.actionButtons}>
            <Button 
              mode="contained" 
              onPress={handleUpdate} 
              loading={saving}
              style={[styles.button, { flex: 1, marginRight: 8 }]}
              buttonColor="green"
            >
              Salvar
            </Button>
            <Button 
              mode="outlined" 
              onPress={() => setIsEditing(false)} 
              style={[styles.button, { flex: 1 }]}
              textColor="gray"
            >
              Cancelar
            </Button>
          </View>
        ) : (
          <View style={{ marginTop: 20 }}>
            <Title style={styles.sectionTitle}>Gestão Acadêmica</Title>
            
            <Button 
              mode="contained" 
              icon="school"
              onPress={handleNavigateToMatricula}
              style={styles.actionButton}
              buttonColor={colors.secondary}
            >
              Matricular em Curso (Modelo)
            </Button>

            <Divider style={{ marginVertical: 20 }} />

            <Button 
              mode="outlined" 
              onPress={handleDelete} 
              style={styles.deleteButton}
              textColor={colors.error}
              icon="delete"
            >
              Excluir Aluno
            </Button>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 20 },
  sectionTitle: { fontSize: 18, color: colors.primary, marginBottom: 10, marginTop: 10 },
  input: { marginBottom: 12, backgroundColor: 'white' },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 10,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  button: { paddingVertical: 6 },
  actionButton: { marginBottom: 10, paddingVertical: 6 },
  deleteButton: { borderColor: colors.error, borderWidth: 1 },
  actionButtons: { flexDirection: 'row', marginTop: 20 }
});