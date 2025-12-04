import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, Modal, FlatList } from 'react-native';
import { TextInput, Button, Title, Appbar, Text, List, ActivityIndicator } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import api from '../../services/api';
import { colors } from '../../theme/colors';

// Tipagem dos dados que vêm da API
interface Professor {
  id: number;
  nome: string;
  administrativo: boolean;
}

interface ModeloEnsino {
  id: number;
  nome: string;
}

export function RegisterMateria() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);

  // Campos de Texto
  const [nome, setNome] = useState('');
  const [cargaHoraria, setCargaHoraria] = useState('');

  // --- ESTADOS PARA O SELETOR DE MODELO DE ENSINO ---
  const [modelos, setModelos] = useState<ModeloEnsino[]>([]);
  const [modeloSelecionado, setModeloSelecionado] = useState<ModeloEnsino | null>(null);
  const [modalModeloVisible, setModalModeloVisible] = useState(false);

  // --- ESTADOS PARA O SELETOR DE PROFESSOR ---
  const [professores, setProfessores] = useState<Professor[]>([]);
  const [professorSelecionado, setProfessorSelecionado] = useState<Professor | null>(null);
  const [modalProfessorVisible, setModalProfessorVisible] = useState(false);

  // Carrega os dados (Modelos e Professores) ao abrir a tela
  useEffect(() => {
    async function loadData() {
      try {
        // Faz as duas requisições em paralelo para ser mais rápido
        const [resModelos, resProfs] = await Promise.all([
          api.get('/modelos-ensino'),
          api.get('/funcionarios')
        ]);

        setModelos(resModelos.data);
        
        // Filtra apenas professores (quem não é administrativo)
        const listaProfs = resProfs.data.filter((p: Professor) => !p.administrativo);
        setProfessores(listaProfs);

      } catch (error) {
        console.error("Erro ao carregar dados", error);
        Alert.alert('Erro', 'Não foi possível carregar as listas de cadastro.');
      }
    }
    loadData();
  }, []);

  async function handleRegister() {
    if (!nome || !cargaHoraria || !professorSelecionado || !modeloSelecionado) {
      Alert.alert('Atenção', 'Preencha todos os campos e selecione as opções.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/materias', {
        nome,
        cargaHorariaMinima: Number(cargaHoraria),
        modeloEnsinoId: modeloSelecionado.id, // Usa o ID do objeto selecionado
        professorId: professorSelecionado.id,
        mediaAprovacao: 5.0,
        numeroProvasNecessarias: 4
      });

      Alert.alert('Sucesso', 'Matéria cadastrada!');
      navigation.goBack(); 
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Falha ao cadastrar matéria.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Appbar.Header style={{ backgroundColor: colors.primary }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} color="white" />
        <Appbar.Content title="Nova Matéria" color="white" />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.content}>
        <Title style={styles.title}>Detalhes da Disciplina</Title>

        <TextInput
          label="Nome da Matéria *"
          placeholder="Ex: Matemática Financeira"
          mode="outlined"
          value={nome}
          onChangeText={setNome}
          style={styles.input}
        />

        <TextInput
          label="Carga Horária Mínima (Horas) *"
          mode="outlined"
          value={cargaHoraria}
          onChangeText={setCargaHoraria}
          keyboardType="numeric"
          style={styles.input}
        />

        {/* --- SELETOR DE MODELO DE ENSINO --- */}
        <View style={styles.section}>
          <Text style={styles.label}>Modelo de Ensino:</Text>
          <Button 
            mode="outlined" 
            onPress={() => setModalModeloVisible(true)}
            textColor={colors.text}
            style={styles.selectorButton}
            contentStyle={{ justifyContent: 'flex-start' }}
            icon="school"
          >
            {modeloSelecionado ? modeloSelecionado.nome : "Selecione o Modelo..."}
          </Button>
        </View>

        {/* --- SELETOR DE PROFESSOR --- */}
        <View style={styles.section}>
          <Text style={styles.label}>Professor Responsável:</Text>
          <Button 
            mode="outlined" 
            onPress={() => setModalProfessorVisible(true)}
            textColor={colors.text}
            style={styles.selectorButton}
            contentStyle={{ justifyContent: 'flex-start' }}
            icon="account-tie"
          >
            {professorSelecionado ? professorSelecionado.nome : "Selecione um Professor..."}
          </Button>
        </View>

        <Button 
          mode="contained" 
          onPress={handleRegister} 
          loading={loading}
          style={styles.button}
          buttonColor={colors.primary}
        >
          Salvar Matéria
        </Button>
      </ScrollView>

      {/* --- MODAL DE MODELOS DE ENSINO --- */}
      <Modal visible={modalModeloVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Title style={{ marginBottom: 10 }}>Modelos de Ensino</Title>
            {modelos.length === 0 ? (
              <Text style={{ textAlign: 'center', margin: 20 }}>Nenhum modelo cadastrado.</Text>
            ) : (
              <FlatList
                data={modelos}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => (
                  <List.Item
                    title={item.nome}
                    left={props => <List.Icon {...props} icon="school" />}
                    onPress={() => {
                      setModeloSelecionado(item);
                      setModalModeloVisible(false);
                    }}
                    style={{ backgroundColor: modeloSelecionado?.id === item.id ? '#f0f0f0' : 'white' }}
                  />
                )}
              />
            )}
            <Button onPress={() => setModalModeloVisible(false)} style={{ marginTop: 10 }}>
              Cancelar
            </Button>
          </View>
        </View>
      </Modal>

      {/* --- MODAL DE PROFESSORES --- */}
      <Modal visible={modalProfessorVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Title style={{ marginBottom: 10 }}>Professores Disponíveis</Title>
            {professores.length === 0 ? (
              <ActivityIndicator animating={true} color={colors.primary} style={{ margin: 20 }} />
            ) : (
              <FlatList
                data={professores}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => (
                  <List.Item
                    title={item.nome}
                    left={props => <List.Icon {...props} icon="account" />}
                    onPress={() => {
                      setProfessorSelecionado(item);
                      setModalProfessorVisible(false);
                    }}
                    style={{ backgroundColor: professorSelecionado?.id === item.id ? '#f0f0f0' : 'white' }}
                  />
                )}
              />
            )}
            <Button onPress={() => setModalProfessorVisible(false)} style={{ marginTop: 10 }}>
              Cancelar
            </Button>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 20 },
  title: { marginBottom: 20, color: colors.primary },
  input: { marginBottom: 12, backgroundColor: 'white' },
  section: { marginVertical: 10 },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 5, color: '#555' },
  selectorButton: { borderColor: '#888', backgroundColor: 'white', paddingVertical: 4 },
  button: { marginTop: 20, paddingVertical: 6 },
  
  // Estilos do Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: 'white', borderRadius: 10, padding: 20, maxHeight: '80%', elevation: 5 }
});