import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Title, Appbar, Switch, Text, HelperText } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import api from '../../services/api';
import { colors } from '../../theme/colors';

export function RegisterProfessor() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  
  // Define se é Secretaria (Admin) ou Professor (Comum)
  const [isAdmin, setIsAdmin] = useState(false);

  async function handleRegister() {
    if (!nome || !email || !senha) {
      Alert.alert('Erro', 'Preencha todos os campos obrigatórios.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/funcionarios', {
        nome,
        email,
        senha,
        administrativo: isAdmin
      });

      Alert.alert('Sucesso', 'Funcionário cadastrado com sucesso!');
      navigation.goBack(); 
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Falha ao cadastrar. O email já pode estar em uso.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Appbar.Header style={{ backgroundColor: colors.primary }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} color="white" />
        <Appbar.Content title="Novo Funcionário" color="white" />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.content}>
        <Title style={styles.title}>Dados de Acesso</Title>

        <TextInput
          label="Nome Completo *"
          mode="outlined"
          value={nome}
          onChangeText={setNome}
          style={styles.input}
        />

        <TextInput
          label="Email de Acesso *"
          mode="outlined"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
        />

        <TextInput
          label="Senha *"
          mode="outlined"
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
          style={styles.input}
        />

        <View style={styles.switchContainer}>
          <View>
            <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Acesso Administrativo?</Text>
            <HelperText type="info" visible={true}>
              {isAdmin ? 'Sim: Acesso total (Secretaria)' : 'Não: Acesso restrito (Professor)'}
            </HelperText>
          </View>
          <Switch 
            value={isAdmin} 
            onValueChange={setIsAdmin} 
            color={colors.primary} 
          />
        </View>

        <Button 
          mode="contained" 
          onPress={handleRegister} 
          loading={loading}
          style={styles.button}
          buttonColor={colors.primary}
        >
          Salvar Cadastro
        </Button>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 20 },
  title: { marginBottom: 20, color: colors.primary },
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
  button: { marginTop: 20, paddingVertical: 6 }
});