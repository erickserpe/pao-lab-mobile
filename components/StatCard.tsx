import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS } from '../src/constants/theme';

type StatCardProps = {
  valor: string | number;
  rotulo: string;
};

// Cartão simples de métrica (valor grande + legenda). Reutilizado no Painel e nos Detalhes.
export function StatCard({ valor, rotulo }: StatCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.valor}>{valor}</Text>
      <Text style={styles.rotulo}>{rotulo}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.cardBackground,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  valor: { fontSize: 24, fontFamily: FONTS.monoForte, color: COLORS.buttonPrimary },
  rotulo: { fontSize: 12, color: COLORS.accentSecondary, marginTop: 4, textAlign: 'center' },
});
