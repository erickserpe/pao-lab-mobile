import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { COLORS } from '../src/constants/theme';

export type OpcaoChip<T> = { valor: T; rotulo: string };

type ChipSelectProps<T> = {
  opcoes: OpcaoChip<T>[];
  selecionado: T | null;
  onSelecionar: (valor: T) => void;
};

// Linha rolável de "chips" para escolher uma opção (categoria do pão, farinha base...).
// É genérico: funciona com valores de qualquer tipo (texto, número).
export function ChipSelect<T>({ opcoes, selecionado, onSelecionar }: ChipSelectProps<T>) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.linha}>
      {opcoes.map((opcao) => {
        const ativo = opcao.valor === selecionado;
        return (
          <Pressable
            key={String(opcao.valor)}
            onPress={() => onSelecionar(opcao.valor)}
            style={[styles.chip, ativo && styles.chipAtivo]}
          >
            <Text style={[styles.texto, ativo && styles.textoAtivo]}>{ativo ? `✓ ${opcao.rotulo}` : opcao.rotulo}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  linha: { gap: 8, paddingVertical: 4 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.cardBackground,
  },
  chipAtivo: { backgroundColor: COLORS.buttonPrimary, borderColor: COLORS.buttonPrimary },
  texto: { color: COLORS.textPrimary, fontSize: 14 },
  textoAtivo: { color: '#FFF', fontWeight: 'bold' },
});
