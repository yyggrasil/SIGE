import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, Alert, Modal, TouchableOpacity } from 'react-native';
import { Appbar, Card, Avatar, Text, ActivityIndicator, Chip, Button, Portal, Dialog, TextInput, Divider, Title, Paragraph } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import api from '../../services/api';
import { colors } from '../../theme/colors';

interface RouteParams {
  id: number;
  nome: string;
}

interface Nota {
  id: number;
  numeroProva: number;
  valorNota: number;
}

interface Frequencia {
  id: number;
  presente: boolean;
  dataAula: string;
}

interface Matricula {
  id: number;
  aluno: {
    id: number;
    nome: string;
  };
  status: string;
  media: number;
  notas: Nota[];
  frequencias: Frequencia[];
}

interface MateriaInfo {
  cargaHorariaMinima: number;
  mediaAprovacao: number;
  numeroProvasNecessarias: number;
}

export function ProfessorMateriaDetails() {
  const navigation = useNavigation();
  const route = useRoute();
  const { id: materiaId, nome } = route.params as RouteParams;

  const [loading, setLoading] = useState(true);
  const [matriculas, setMatriculas] = useState<Matricula[]>([]);
  const [materiaInfo, setMateriaInfo] = useState<MateriaInfo | null>(null);

  // --- ESTADOS DE CONTROLE ---
  const [selectedMatricula, setSelectedMatricula] = useState<Matricula | null>(null);
  const [menuVisible, setMenuVisible] = useState(false);
  
  // Controle do Modal de Notas (Criar ou Editar)
  const [notaModalVisible, setNotaModalVisible] = useState(false);
  const [editingNota, setEditingNota] = useState<Nota | null>(null); // Se null = Criando, Se objeto = Editando

  // Inputs do Formulário
  const [numeroProva, setNumeroProva] = useState('');
  const [valorNota, setValorNota] = useState('');
  const [saving, setSaving] = useState(false);

  // --- CARREGAMENTO DE DADOS ---
  async function fetchDados() {
    setLoading(true);
    try {
      const resTurma = await api.get(`/matriculas-disciplina/materia/${materiaId}`);
      const resMateria = await api.get(`/materias/${materiaId}`);
      
      setMatriculas(resTurma.data);
      if (resMateria.data) {
        setMateriaInfo({
          cargaHorariaMinima: resMateria.data.cargaHorariaMinima,
          mediaAprovacao: resMateria.data.mediaAprovacao,
          numeroProvasNecessarias: resMateria.data.numeroProvasNecessarias
        });
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar os dados da turma.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDados();
  }, [materiaId]);

  // --- LÓGICA DE STATUS ---
  function getSituacaoAluno(matricula: Matricula) {
    if (!materiaInfo) return { status: 'Carregando...', color: '#888' };

    const numProvasFeitas = matricula.notas.length;
    const somaNotas = matricula.notas.reduce((acc, n) => acc + n.valorNota, 0);
    const mediaAtual = numProvasFeitas > 0 ? somaNotas / numProvasFeitas : 0;
    
    // Contagem de Aulas (1 Presença = 1 Aula)
    const aulasCumpridas = matricula.frequencias.filter(f => f.presente).length;

    const { numeroProvasNecessarias, cargaHorariaMinima, mediaAprovacao } = materiaInfo;

    const concluiuProvas = numProvasFeitas >= numeroProvasNecessarias;
    const concluiuCarga = aulasCumpridas >= cargaHorariaMinima;
    const passouMedia = mediaAtual >= mediaAprovacao;

    if (concluiuProvas && !passouMedia) return { status: 'Reprovado (Nota)', color: colors.error };
    if (concluiuProvas && passouMedia && concluiuCarga) return { status: 'Aprovado', color: 'green' };
    if (concluiuProvas && passouMedia && !concluiuCarga) return { status: 'Pendente Carga Horária', color: 'orange' };
    
    return { status: 'Cursando', color: colors.primary };
  }

  // --- AÇÕES DE NOTAS ---

  // Abrir modal para CRIAR nova nota
  function handleOpenCreateNota() {
    setEditingNota(null); // Modo criação
    setNumeroProva('');
    setValorNota('');
    setMenuVisible(false);
    setNotaModalVisible(true);
  }

  // Abrir modal para EDITAR nota existente
  function handleOpenEditNota(nota: Nota, matricula: Matricula) {
    setSelectedMatricula(matricula);
    setEditingNota(nota); // Modo edição
    setNumeroProva(String(nota.numeroProva));
    setValorNota(String(nota.valorNota));
    setNotaModalVisible(true);
  }

  // Salvar (POST ou PUT)
  async function handleSaveNota() {
    if (!selectedMatricula || !numeroProva || !valorNota) return;

    setSaving(true);
    try {
      const valor = Number(valorNota.replace(',', '.'));
      const prova = Number(numeroProva);

      if (editingNota) {
        // Atualizar Nota Existente
        await api.put(`/notas/${editingNota.id}`, {
          valorNota: valor
        });
        Alert.alert('Sucesso', 'Nota atualizada!');
      } else {
        // Criar Nova Nota
        await api.post('/notas', {
          matriculaDisciplinaId: selectedMatricula.id,
          numeroProva: prova,
          valorNota: valor
        });
        Alert.alert('Sucesso', 'Nota lançada!');
      }

      setNotaModalVisible(false);
      fetchDados(); // Recarrega a tela
    } catch (error: any) {
      const msg = error.response?.data?.error || 'Erro ao salvar nota.';
      Alert.alert('Erro', msg);
    } finally {
      setSaving(false);
    }
  }

  // Excluir Nota
  function handleDeleteNota() {
    if (!editingNota) return;

    Alert.alert('Excluir Nota', 'Tem certeza que deseja apagar esta nota?', [
      { text: 'Cancelar', style: 'cancel' },
      { 
        text: 'Excluir', 
        style: 'destructive', 
        onPress: async () => {
          try {
            await api.delete(`/notas/${editingNota.id}`);
            setNotaModalVisible(false);
            fetchDados();
          } catch (error) {
            Alert.alert('Erro', 'Não foi possível excluir.');
          }
        }
      }
    ]);
  }

  // --- AÇÃO DE FREQUÊNCIA ---
  async function handleLancarFrequencia() {
    if (!selectedMatricula) return;
    try {
      await api.post('/frequencias', {
        matriculaDisciplinaId: selectedMatricula.id,
        dataAula: new Date().toISOString(),
        presente: true
      });
      Alert.alert('Sucesso', 'Presença registrada!');
      setMenuVisible(false);
      fetchDados();
    } catch (error) {
      Alert.alert('Erro', 'Falha ao registrar presença.');
    }
  }

  // --- RENDERIZAÇÃO ---
  const renderItem = ({ item }: { item: Matricula }) => {
    const situacao = getSituacaoAluno(item);
    const notasOrdenadas = item.notas.sort((a, b) => a.numeroProva - b.numeroProva);
    const aulasCumpridas = item.frequencias.filter(f => f.presente).length;

    return (
      <Card style={styles.card}>
        <TouchableOpacity onPress={() => { setSelectedMatricula(item); setMenuVisible(true); }}>
          <Card.Title
            title={item.aluno.nome}
            titleStyle={{ fontWeight: 'bold' }}
            left={(props) => <Avatar.Text {...props} label={item.aluno.nome.substring(0, 2).toUpperCase()} style={{ backgroundColor: colors.secondary }} />}
          />
          <Card.Content>
            <View style={styles.infoRow}>
              <Text style={{fontWeight: 'bold'}}>Situação:</Text>
              <Text style={{color: situacao.color, flex: 1, marginLeft: 5, fontWeight: 'bold'}}>{situacao.status}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text>Carga Horária: {aulasCumpridas} / {materiaInfo?.cargaHorariaMinima || '?'} aulas</Text>
            </View>
          </Card.Content>
        </TouchableOpacity>

        <Divider style={{ marginVertical: 8 }} />

        <Card.Content>
          <Text style={styles.labelNotas}>Notas (Toque para editar):</Text>
          <View style={styles.notasContainer}>
            {notasOrdenadas.length > 0 ? (
              notasOrdenadas.map((nota) => (
                <Chip 
                  key={nota.id} 
                  style={styles.chip} 
                  textStyle={{ fontSize: 12 }}
                  onPress={() => handleOpenEditNota(nota, item)} // Abre edição ao clicar no chip
                >
                  P{nota.numeroProva}: {nota.valorNota}
                </Chip>
              ))
            ) : (
              <Text style={{ color: '#888', fontStyle: 'italic', fontSize: 12 }}>Sem notas</Text>
            )}
          </View>
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <Appbar.Header style={{ backgroundColor: colors.primary }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} color="white" />
        <Appbar.Content title={nome} subtitle="Diário de Classe" color="white" />
        <Appbar.Action icon="reload" onPress={fetchDados} color="white" />
      </Appbar.Header>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ marginTop: 10 }}>Atualizando...</Text>
        </View>
      ) : (
        <FlatList
          data={matriculas}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          renderItem={renderItem}
          ListEmptyComponent={() => <Text style={styles.emptyText}>Nenhum aluno nesta turma.</Text>}
        />
      )}

      {/* --- MENU DE OPÇÕES (Ao clicar no card) --- */}
      <Portal>
        <Dialog visible={menuVisible} onDismiss={() => setMenuVisible(false)}>
          <Dialog.Title>Gerenciar Aluno</Dialog.Title>
          <Dialog.Content>
            <Paragraph>Aluno: {selectedMatricula?.aluno.nome}</Paragraph>
          </Dialog.Content>
          <Dialog.Actions style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <Button mode="contained" icon="calendar-check" onPress={handleLancarFrequencia} style={{ marginBottom: 10 }} buttonColor={colors.secondary}>
              Registrar Presença (+1 Aula)
            </Button>
            <Button mode="contained" icon="file-document-edit" onPress={handleOpenCreateNota} buttonColor={colors.primary}>
              Lançar Nova Nota
            </Button>
            <Button onPress={() => setMenuVisible(false)} textColor="gray">Cancelar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* --- MODAL DE NOTAS (Criação e Edição) --- */}
      <Modal visible={notaModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Title style={{ textAlign: 'center', color: colors.primary, marginBottom: 10 }}>
              {editingNota ? 'Editar Nota' : 'Lançar Nota'}
            </Title>
            <Text style={{ textAlign: 'center', marginBottom: 20 }}>{selectedMatricula?.aluno.nome}</Text>

            <TextInput
              label="Número da Prova (Ex: 1)"
              mode="outlined"
              keyboardType="numeric"
              value={numeroProva}
              onChangeText={setNumeroProva}
              disabled={!!editingNota} // Não deixa mudar o número da prova na edição (opcional)
              style={styles.input}
            />

            <TextInput
              label="Valor da Nota (0 a 10)"
              mode="outlined"
              keyboardType="numeric"
              value={valorNota}
              onChangeText={setValorNota}
              style={styles.input}
            />

            <View style={styles.modalButtons}>
              <Button mode="contained" onPress={handleSaveNota} loading={saving} style={{ flex: 1, marginRight: 5 }} buttonColor={colors.primary}>
                Salvar
              </Button>
              <Button onPress={() => setNotaModalVisible(false)} style={{ flex: 1 }} textColor="gray">
                Cancelar
              </Button>
            </View>

            {editingNota && (
              <Button mode="outlined" icon="delete" onPress={handleDeleteNota} style={{ marginTop: 20, borderColor: colors.error }} textColor={colors.error}>
                Excluir Nota
              </Button>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: { marginBottom: 12, backgroundColor: 'white', elevation: 2 },
  infoRow: { flexDirection: 'row', marginBottom: 4 },
  labelNotas: { fontWeight: 'bold', marginBottom: 6, marginTop: 8, color: '#555', fontSize: 12 },
  notasContainer: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: { marginRight: 8, marginBottom: 4, backgroundColor: '#f0f0f0', height: 32 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: 'white', padding: 20, borderRadius: 10 },
  input: { marginBottom: 15, backgroundColor: 'white' },
  modalButtons: { flexDirection: 'row', marginTop: 10 },
  emptyText: { textAlign: 'center', marginTop: 40, color: '#888' }
});