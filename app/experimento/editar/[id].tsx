import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { COLORS } from '../../../src/constants/theme';
import { ExperimentoInput } from '../../../src/types/bread';
import { getExperimentoById, updateExperimento } from '../../../src/services/db';
import { ExperimentoForm } from '../../../components/ExperimentoForm';

// Edição de uma fornada: carrega o registro e reaproveita o mesmo formulário do cadastro.
export default function EditarExperimentoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [inicial, setInicial] = useState<ExperimentoInput | null>(null);

  useEffect(() => {
    getExperimentoById(Number(id)).then((exp) => {
      if (!exp) {
        router.back();
        return;
      }
      const { id: _id, ...dados } = exp;
      setInicial(dados);
    });
  }, [id]);

  if (!inicial) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator color={COLORS.buttonPrimary} size="large" />
      </View>
    );
  }

  const salvar = async (dados: ExperimentoInput) => {
    await updateExperimento(Number(id), dados);
    router.back();
  };

  return <ExperimentoForm inicial={inicial} textoBotao="Salvar Alterações" onSalvar={salvar} />;
}

const styles = StyleSheet.create({
  centro: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center' },
});
