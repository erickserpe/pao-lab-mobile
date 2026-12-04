import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../src/constants/theme';

type EstrelasProps = {
  nota: number;
  total?: number;
  tamanho?: number;
  onChange?: (nota: number) => void;
};

// Exibe a nota como estrelas preenchidas/vazias (ex.: 4 de 5).
// Com `onChange`, vira um campo: tocar na estrela N define a nota N.
export function Estrelas({ nota, total = 5, tamanho = 16, onChange }: EstrelasProps) {
  return (
    <View style={styles.linha}>
      {Array.from({ length: total }, (_, i) => {
        const estrela = (
          <Ionicons
            key={i}
            name={i < nota ? 'star' : 'star-outline'}
            size={tamanho}
            color={COLORS.starRating}
          />
        );
        if (!onChange) return estrela;
        return (
          <Pressable key={i} onPress={() => onChange(i + 1)} hitSlop={6} accessibilityLabel={`Nota ${i + 1}`}>
            {estrela}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', gap: 2 },
});
