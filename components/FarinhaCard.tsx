import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS } from '../src/constants/theme';
import { Farinha } from '../src/types/bread';

type FarinhaCardProps = {
  farinha: Farinha;
  totalFornadas?: number;
  onPress: () => void;
  onExcluir?: () => void;
};

// Cartão de uma farinha na despensa: nome, marca, % de proteína e quantas fornadas a usam.
export function FarinhaCard({ farinha, totalFornadas, onPress, onExcluir }: FarinhaCardProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressionado]}>
      <View style={styles.topo}>
        <Text style={styles.marca}>{farinha.marca}</Text>
        {onExcluir ? (
          <Pressable onPress={onExcluir} hitSlop={10} accessibilityLabel={`Excluir ${farinha.nome}`}>
            <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
          </Pressable>
        ) : null}
      </View>
      <Text style={styles.nome}>{farinha.nome}</Text>
      <View style={styles.linha}>
        <View style={styles.selo}>
          <Text style={styles.seloTexto}>{farinha.proteina_pct}% proteína</Text>
        </View>
        {totalFornadas !== undefined ? (
          <Text style={styles.uso}>
            {totalFornadas === 1 ? 'Presente em 1 fornada' : `Presente em ${totalFornadas} fornadas`}
          </Text>
        ) : null}
      </View>
      {farinha.observacoes ? <Text style={styles.obs}>{farinha.observacoes}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pressionado: { opacity: 0.7 },
  topo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  marca: { fontSize: 12, color: COLORS.accentSecondary, textTransform: 'uppercase', fontWeight: 'bold' },
  nome: { fontSize: 20, fontFamily: FONTS.titulo, color: COLORS.textPrimary, marginVertical: 6 },
  linha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  selo: { backgroundColor: COLORS.weatherLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  seloTexto: { color: COLORS.weather, fontFamily: FONTS.monoForte, fontSize: 13 },
  uso: { color: COLORS.accentSecondary, fontSize: 13 },
  obs: { color: COLORS.textPrimary, fontSize: 14, marginTop: 8 },
});
