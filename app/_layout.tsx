import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { COLORS } from '../src/constants/theme';
import { initDatabase, seedMocksSeVazio } from '../src/services/db';

// Layout raiz: prepara o banco local antes de montar a navegação.
// Define a pilha principal — as abas ficam em "(tabs)" e os detalhes abrem por cima delas.
export default function RootLayout() {
  const [pronto, setPronto] = useState(false);
  const [erroDb, setErroDb] = useState<string | null>(null);

  useEffect(() => {
    const preparar = async () => {
      try {
        await initDatabase();
        await seedMocksSeVazio();
      } catch (err) {
        console.error('Erro detalhado do SQLite:', err);
        setErroDb(String(err));
      } finally {
        setPronto(true);
      }
    };
    preparar();
  }, []);

  if (!pronto) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator color={COLORS.buttonPrimary} size="large" />
        <Text style={styles.texto}>Preparando Laboratório...</Text>
      </View>
    );
  }

  if (erroDb) {
    return (
      <View style={styles.centro}>
        <Text style={[styles.texto, styles.erroTitulo]}>Ops! Erro no Banco de Dados:</Text>
        <Text style={styles.texto}>{erroDb}</Text>
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.background },
        headerTintColor: COLORS.textPrimary,
        headerTitleStyle: { fontWeight: 'bold' },
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="experimento/[id]" options={{ title: 'Detalhes do Experimento' }} />
      <Stack.Screen name="experimento/editar/[id]" options={{ title: 'Editar Fornada' }} />
      <Stack.Screen name="farinhas/index" options={{ title: 'Despensa de Farinhas' }} />
      <Stack.Screen name="farinhas/cadastro" options={{ title: 'Nova Farinha' }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  centro: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center', padding: 20 },
  texto: { color: COLORS.textPrimary, marginTop: 12, textAlign: 'center' },
  erroTitulo: { color: 'red', fontWeight: 'bold' },
});
