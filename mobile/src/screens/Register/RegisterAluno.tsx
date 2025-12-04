import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Title, HelperText, Appbar } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import api from '../../services/api';
import { colors } from '../../theme/colors';

export function RegisterAluno() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);

  // Campos do formulário
  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [email, setEmail] = useState('');
  const [nascimento, setNascimento] = useState('');
  const [telefone, setTelefone] = useState('');

  // --- FUNÇÕES DE FORMATAÇÃO (MÁSCARAS) ---

  const handleCpfChange = (text: string) => {
    // Remove tudo que não é número
    const onlyNumbers = text.replace(/\D/g, '');
    // Aplica a máscara 999.999.999-99
    const formatted = onlyNumbers
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .replace(/(-\d{2})\d+?$/, '$1'); // Impede digitar mais que o limite
    
    setCpf(formatted);
  };

  const handleDateChange = (text: string) => {
    // Remove tudo que não é número
    const onlyNumbers = text.replace(/\D/g, '');
    // Aplica a máscara DD/MM/AAAA
    const formatted = onlyNumbers
      .replace(/(\d{2})(\d)/, '$1/$2')
      .replace(/(\d{2})(\d)/, '$1/$2')
      .replace(/(\d{4})\d+?$/, '$1');
    
    setNascimento(formatted);
  };

  // --- ENVIO DO FORMULÁRIO ---

  async function handleRegister() {
    if (!nome || !cpf || !nascimento) {
      Alert.alert('Erro', 'Preencha os campos obrigatórios (Nome, CPF, Nascimento).');
      return;
    }

    if (nascimento.length !== 10) {
      Alert.alert('Erro', 'Data de nascimento incompleta. Use DD/MM/AAAA.');
      return;
    }

    setLoading(true);
    try {
      // Converte de DD/MM/AAAA para objeto Date
      const [dia, mes, ano] = nascimento.split('/');
      const dataFormatada = new Date(Number(ano), Number(mes) - 1, Number(dia));

      await api.post('/alunos', {
        nome,
        cpf, // Envia o CPF formatado (ou remova a pontuação com cpf.replace(/\D/g, '') se preferir salvar limpo)
        email,
        dataNascimento: dataFormatada.toISOString(), 
        telefone
      });

      Alert.alert('Sucesso', 'Aluno cadastrado com sucesso!');
      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Falha ao cadastrar. Verifique se o CPF já existe.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Appbar.Header style={{ backgroundColor: colors.primary }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} color="white" />
        <Appbar.Content title="Novo Aluno" color="white" />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.content}>
        <Title style={styles.title}>Dados Pessoais</Title>

        <TextInput
          label="Nome Completo *"
          mode="outlined"
          value={nome}
          onChangeText={setNome}
          style={styles.input}
        />

        <TextInput
          label="CPF *"
          mode="outlined"
          value={cpf}
          onChangeText={handleCpfChange}
          keyboardType="numeric"
          placeholder="000.000.000-00"
          maxLength={14} // Limita o tamanho do input
          style={styles.input}
        />

        <TextInput
          label="Data de Nascimento *"
          mode="outlined"
          value={nascimento}
          onChangeText={handleDateChange}
          placeholder="DD/MM/AAAA"
          keyboardType="numeric"
          maxLength={10} // Limita o tamanho do input
          style={styles.input}
        />
        <HelperText type="info">Formato: Dia/Mês/Ano</HelperText>

        <TextInput
          label="Email"
          mode="outlined"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
        />

        <TextInput
          label="Telefone"
          mode="outlined"
          value={telefone}
          onChangeText={setTelefone}
          keyboardType="phone-pad"
          placeholder="(XX) XXXXX-XXXX"
          style={styles.input}
        />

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
  button: { marginTop: 20, paddingVertical: 6 }
});