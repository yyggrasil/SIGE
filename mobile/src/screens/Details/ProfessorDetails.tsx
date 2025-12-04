import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { TextInput, Button, Appbar, Switch, Text, HelperText } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import api from '../../services/api';
import { colors } from '../../theme/colors';

interface RouteParams {
  id: number;
}

export function ProfessorDetails() {
  const navigation = useNavigation();
  const route = useRoute();
  const { id } = route.params as RouteParams;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Estados do formulário
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  
  // Campo de senha é opcional na edição (só preenche se quiser trocar)
  const [novaSenha, setNovaSenha] = useState(''); 

  useEffect(() => {
    async function fetchProfessor() {
      try {
        const response = await api.get(`/funcionarios/${id}`);
        const prof = response.data;
        
        setNome(prof.nome);
        setEmail(prof.email);
        setIsAdmin(prof.administrativo);
      } catch (error) {
        Alert.alert('Erro', 'Não foi possível carregar os dados do funcionário.');
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    }
    fetchProfessor();
  }, [id]);

  async function handleUpdate() {
    if (!nome || !email) {
      Alert.alert('Atenção', 'Nome e Email são obrigatórios.');
      return;
    }

    setSaving(true);
    try {
      // Monta o objeto de atualização
      const dataToUpdate: any = {
        nome,
        email,
        administrativo: isAdmin
      };

      // Só envia a senha se o usuário digitou algo novo
      if (novaSenha.length > 0) {
        dataToUpdate.senha = novaSenha;
      }

      await api.put(`/funcionarios/${id}`, dataToUpdate);
      
      Alert.alert('Sucesso', 'Dados atualizados!');
      setIsEditing(false);
      setNovaSenha(''); // Limpa o campo de senha após salvar
    } catch (error) {
      Alert.alert('Erro', 'Falha ao atualizar. Verifique se o email já existe.');
    } finally {
      setSaving(false);
    }
  }

  function handleDelete() {
    Alert.alert(
      'Confirmar Exclusão',
      'Tem certeza? Se este professor tiver matérias vinculadas, elas podem ficar sem responsável.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/funcionarios/${id}`);
              Alert.alert('Sucesso', 'Funcionário removido.');
              navigation.goBack();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir.');
            }
          }
        }
      ]
    );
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
        <Appbar.Content title={isEditing ? "Editando Funcionário" : "Detalhes"} color="white" />
        {!isEditing && (
          <Appbar.Action icon="pencil" color="white" onPress={() => setIsEditing(true)} />
        )}
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.content}>
        <TextInput
          label="Nome Completo"
          mode="outlined"
          value={nome}
          onChangeText={setNome}
          disabled={!isEditing}
          style={styles.input}
        />

        <TextInput
          label="Email de Acesso"
          mode="outlined"
          value={email}
          onChangeText={setEmail}
          disabled={!isEditing}
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
        />

        {isEditing && (
          <>
            <TextInput
              label="Nova Senha (Opcional)"
              mode="outlined"
              value={novaSenha}
              onChangeText={setNovaSenha}
              placeholder="Deixe em branco para manter a atual"
              secureTextEntry
              style={styles.input}
            />
            <HelperText type="info" visible={true}>
              Preencha apenas se quiser redefinir a senha.
            </HelperText>
          </>
        )}

        <View style={styles.switchContainer}>
          <View>
            <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Acesso Administrativo</Text>
            <Text style={{ color: '#666', fontSize: 12 }}>
              {isAdmin ? 'Pode gerenciar tudo (Secretaria)' : 'Apenas lança notas (Professor)'}
            </Text>
          </View>
          <Switch 
            value={isAdmin} 
            onValueChange={setIsAdmin} 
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
              onPress={() => {
                setIsEditing(false);
                setNovaSenha('');
              }} 
              style={[styles.button, { flex: 1 }]}
              textColor="gray"
            >
              Cancelar
            </Button>
          </View>
        ) : (
          <Button 
            mode="contained" 
            onPress={handleDelete} 
            style={[styles.button, { marginTop: 40 }]}
            buttonColor={colors.error}
            icon="delete"
          >
            Excluir Funcionário
          </Button>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 20 },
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
  actionButtons: { flexDirection: 'row', marginTop: 20 }
});