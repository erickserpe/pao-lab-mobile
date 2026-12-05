import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { Fraunces_700Bold } from '@expo-google-fonts/fraunces/700Bold';
import { JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono/500Medium';
import { JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono/700Bold';
import { COLORS, FONTS } from '../src/constants/theme';
import { initDatabase, seedMocksSeVazio } from '../src/services/db';

// Layout raiz: carrega as fontes do design system e prepara o banco local antes de montar a navegação.
// Define a pilha principal — as abas ficam em "(tabs)" e os detalhes abrem por cima delas.
export default function RootLayout() {
  const [pronto, setPronto] = useState(false);
  const [erroDb, setErroDb] = useState<string | null>(null);
  // Se as fontes falharem, o app segue com a fonte do sistema em vez de travar
  const [fontesCarregadas, erroFontes] = useFonts({
    Fraunces_600SemiBold,
    Fraunces_700Bold,
    JetBrainsMono_500Medium,
    JetBrainsMono_700Bold,
  });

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

  if (!pronto || (!fontesCarregadas && !erroFontes)) {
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
        headerTitleStyle: { fontFamily: FONTS.titulo, fontSize: 20 },
        headerShadowVisible: false,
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
