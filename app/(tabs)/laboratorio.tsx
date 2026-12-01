import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { COLORS } from '../../src/constants/theme';
import { Experimento } from '../../src/types/bread';
import { getExperimentos, toggleFavorito } from '../../src/services/db';
import { ExperimentoCard } from '../../components/ExperimentoCard';

// Tela 3 — Laboratório: histórico completo de fornadas, com favoritar e acesso aos detalhes.
export default function LaboratorioScreen() {
  const [experimentos, setExperimentos] = useState<Experimento[]>([]);

  const carregarHistorico = async () => {
    setExperimentos(await getExperimentos());
  };

  useFocusEffect(
    useCallback(() => {
      carregarHistorico();
    }, []),
  );

  const handleFavorito = async (item: Experimento) => {
    await toggleFavorito(item.id, item.favorito);
    carregarHistorico();
  };

  if (experimentos.length === 0) {
    return (
      <View style={[styles.container, styles.vazio]}>
        <Text style={styles.textoVazio}>Nenhum experimento registrado ainda.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={experimentos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <ExperimentoCard
            experimento={item}
            onPress={() => router.push(`/experimento/${item.id}`)}
            onToggleFavorito={() => handleFavorito(item)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  vazio: { justifyContent: 'center', alignItems: 'center' },
  textoVazio: { color: COLORS.accentSecondary, fontSize: 16 },
});
