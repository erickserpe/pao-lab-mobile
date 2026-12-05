import React, { useState } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { ExperimentoInput } from '../../src/types/bread';
import { addExperimento } from '../../src/services/db';
import { ExperimentoForm } from '../../components/ExperimentoForm';

// Tela 2 — Novo Experimento: cadastro de uma fornada com farinha, métricas, clima e avaliação sensorial.
export default function NovoExperimentoScreen() {
  // Trocar a chave remonta o formulário vazio depois de salvar
  const [chaveFormulario, setChaveFormulario] = useState(0);

  const salvar = async (dados: ExperimentoInput) => {
    const id = await addExperimento(dados);
    setChaveFormulario((k) => k + 1);
    Alert.alert('Fornada registrada!', `"${dados.nome}" foi salva no diário.`, [
      { text: 'Registrar outra' },
      { text: 'Ver ficha técnica', onPress: () => router.push(`/experimento/${id}`) },
      { text: 'Ir para o Laboratório', onPress: () => router.navigate('/laboratorio') },
    ]);
  };

  return <ExperimentoForm key={chaveFormulario} textoBotao="Salvar Experimento" onSalvar={salvar} />;
}
