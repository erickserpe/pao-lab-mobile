import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../src/constants/theme';

type EstrelasProps = {
  nota: number;
  total?: number;
  tamanho?: number;
};

// Exibe a nota como estrelas preenchidas/vazias (ex.: 4 de 5).
export function Estrelas({ nota, total = 5, tamanho = 16 }: EstrelasProps) {
  return (
    <View style={styles.linha}>
      {Array.from({ length: total }, (_, i) => (
        <Ionicons
          key={i}
          name={i < nota ? 'star' : 'star-outline'}
          size={tamanho}
          color={COLORS.starRating}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', gap: 2 },
});
