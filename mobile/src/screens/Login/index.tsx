import React, { useState } from 'react';
import { View, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Text, Title } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native'; 
import { useAuth } from '../../contexts/AuthContext';
import { colors } from '../../theme/colors';

export function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  
  // Pegamos a função de login e o estado de carregamento do contexto
  const { signIn, loadingAuth } = useAuth();
  const navigation = useNavigation();

  async function handleLogin() {
    if (!email || !senha) {
      Alert.alert('Atenção', 'Preencha email e senha.');
      return;
    }

    try {
      // Agora chamamos o signIn passando os dois parâmetros
      // Se der erro (401), o próprio AuthContext lança o erro e cai no catch
      await signIn(email, senha);
      
      // Se passar pelo await sem erro, significa que logou com sucesso
      navigation.navigate('Home'); 
      
    } catch (error) {
      // O erro já é tratado com Alert dentro do AuthContext ou aqui se preferir
      // Não precisamos fazer nada aqui além de impedir a navegação
      console.log("Falha no login");
    }
  }

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.form}>
        <Title style={styles.title}>Sistema SIGE</Title>
        <Text style={styles.subtitle}>Acesso Restrito</Text>

        <TextInput
          label="Email"
          mode="outlined"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
          outlineColor={colors.primary}
          activeOutlineColor={colors.primary}
          left={<TextInput.Icon icon="email" color="#888" />}
        />

        <TextInput
          label="Senha"
          mode="outlined"
          value={senha}
          onChangeText={setSenha}
          secureTextEntry={!mostrarSenha}
          style={styles.input}
          outlineColor={colors.primary}
          activeOutlineColor={colors.primary}
          left={<TextInput.Icon icon="lock" color="#888" />}
          right={
            <TextInput.Icon 
              icon={mostrarSenha ? "eye-off" : "eye"} 
              onPress={() => setMostrarSenha(!mostrarSenha)} 
            />
          }
        />

        <Button 
          mode="contained" 
          onPress={handleLogin} 
          loading={loadingAuth}
          disabled={loadingAuth}
          style={styles.button}
          buttonColor={colors.primary}
          contentStyle={{ height: 50 }}
        >
          Entrar
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f2f5',
    justifyContent: 'center',
    padding: 20,
  },
  form: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    textAlign: 'center',
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 4,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
    fontSize: 16,
  },
  input: {
    marginBottom: 16,
    backgroundColor: 'white',
  },
  button: {
    marginTop: 10,
    borderRadius: 8,
  }
});