import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS } from '../src/constants/theme';
import { ClimaData } from '../src/types/bread';

type ClimaCardProps = {
  titulo?: string;
  clima: ClimaData | null;
};

// Mostra temperatura e umidade; exibe um aviso quando o clima não está disponível.
export function ClimaCard({ titulo = 'Ambiente Atual', clima }: ClimaCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="partly-sunny-outline" size={20} color="#FFF" />
        <Text style={styles.titulo}>{titulo}</Text>
      </View>

      {clima ? (
        <View style={styles.conteudo}>
          <Text style={styles.temperatura}>{clima.temperatura}°C</Text>
          <Text style={styles.umidade}>Umidade: {clima.umidade}%</Text>
        </View>
      ) : (
        <Text style={styles.indisponivel}>Dados climáticos indisponíveis</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.weather, borderRadius: 12, padding: 16, marginBottom: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  titulo: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  conteudo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  temperatura: { color: '#FFF', fontSize: 32, fontFamily: FONTS.monoForte },
  umidade: { color: '#E0F2F1', fontSize: 14, fontFamily: FONTS.mono },
  indisponivel: { color: '#E0F2F1', fontStyle: 'italic' },
});
