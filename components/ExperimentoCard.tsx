import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS } from '../src/constants/theme';
import { Experimento } from '../src/types/bread';

type ExperimentoCardProps = {
  experimento: Experimento;
  onPress: () => void;
  onToggleFavorito?: () => void;
};

// Cartão de uma fornada na lista. Toque abre os detalhes; a estrela só alterna favorito se
// `onToggleFavorito` for informado (no Painel ela é apenas informativa).
export function ExperimentoCard({ experimento, onPress, onToggleFavorito }: ExperimentoCardProps) {
  const estrela = (
    <Ionicons
      name={experimento.favorito ? 'star' : 'star-outline'}
      size={22}
      color={COLORS.starRating}
    />
  );

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressionado]}>
      <View style={styles.header}>
        <Text style={styles.categoria}>{experimento.categoria}</Text>
        {onToggleFavorito ? (
          <Pressable onPress={onToggleFavorito} hitSlop={10}>
            {estrela}
          </Pressable>
        ) : (
          experimento.favorito && estrela
        )}
      </View>
      <Text style={styles.titulo}>{experimento.nome}</Text>
      <Text style={styles.detalhes}>
        Hidratação: {experimento.hidratacao_pct}% | Fermentação: {experimento.fermentacao_horas}h
      </Text>
      <Text style={styles.nota}>Nota: {experimento.avaliacao.geral} ★</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pressionado: { opacity: 0.7 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  categoria: { fontSize: 12, fontWeight: 'bold', color: COLORS.accentSecondary, textTransform: 'uppercase' },
  titulo: { fontSize: 20, fontFamily: FONTS.titulo, color: COLORS.textPrimary, marginVertical: 4 },
  detalhes: { fontSize: 13, fontFamily: FONTS.mono, color: COLORS.textPrimary },
  nota: { fontSize: 14, fontWeight: 'bold', color: COLORS.starRating, marginTop: 6 },
});
