import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { COLORS } from '../../src/constants/theme';
import { CategoriaPao, ExperimentoInput } from '../../src/types/bread';
import { addExperimento } from '../../src/services/db';
import { FormField } from '../../components/FormField';
import { BotaoPrimario } from '../../components/BotaoPrimario';

// Tela 2 — Novo Experimento: formulário de cadastro com validação de hidratação (50% a 100%).
export default function NovoExperimentoScreen() {
  const [nome, setNome] = useState('');
  const [categoria] = useState<CategoriaPao>('Sourdough');
  const [farinhaG, setFarinhaG] = useState('500');
  const [hidratacaoPct, setHidratacaoPct] = useState('70');
  const [fermentacaoHoras, setFermentacaoHoras] = useState('24');
  const [notaGeral, setNotaGeral] = useState('5');
  const [observacoes, setObservacoes] = useState('');

  const handleSalvar = async () => {
    const hidratacao = parseInt(hidratacaoPct, 10);

    if (isNaN(hidratacao) || hidratacao < 50 || hidratacao > 100) {
      Alert.alert('Erro de Validação', 'A hidratação deve estar entre 50% e 100%.');
      return;
    }

    if (!nome.trim()) {
      Alert.alert('Erro de Validação', 'O nome do experimento é obrigatório.');
      return;
    }

    const novoExp: ExperimentoInput = {
      nome,
      categoria,
      data: new Date().toISOString().split('T')[0],
      farinha_id: 1,
      farinha_g: parseInt(farinhaG, 10) || 500,
      hidratacao_pct: hidratacao,
      fermentacao_horas: parseFloat(fermentacaoHoras) || 1,
      inoculacao_levain_pct: 20,
      avaliacao: { geral: parseInt(notaGeral, 10) || 5, miolo: 5, crosta: 5 },
      observacoes,
      favorito: false,
    };

    try {
      await addExperimento(novoExp);
      setNome('');
      setObservacoes('');
      Alert.alert('Sucesso', 'Experimento cadastrado no PaoLab!', [
        { text: 'Registrar outro' },
        { text: 'Ver no Laboratório', onPress: () => router.navigate('/laboratorio') },
      ]);
    } catch (err) {
      Alert.alert('Erro', 'Não foi possível salvar o experimento.');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <FormField label="Nome da Fornada" value={nome} onChangeText={setNome} placeholder="Ex: Pão de fermentação natural" />
      <FormField label="Farinha (g)" value={farinhaG} onChangeText={setFarinhaG} keyboardType="numeric" />
      <FormField
        label="Hidratação (%) [50% - 100%]"
        value={hidratacaoPct}
        onChangeText={setHidratacaoPct}
        keyboardType="numeric"
      />
      <FormField
        label="Fermentação Total (Horas)"
        value={fermentacaoHoras}
        onChangeText={setFermentacaoHoras}
        keyboardType="numeric"
      />
      <FormField label="Nota Geral (1 a 5)" value={notaGeral} onChangeText={setNotaGeral} keyboardType="numeric" />
      <FormField
        label="Observações"
        value={observacoes}
        onChangeText={setObservacoes}
        multiline
        numberOfLines={3}
        style={styles.areaTexto}
      />

      <View style={styles.acao}>
        <BotaoPrimario titulo="Registrar Experimento" onPress={handleSalvar} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  areaTexto: { height: 80, textAlignVertical: 'top' },
  acao: { marginTop: 20, marginBottom: 40 },
});
