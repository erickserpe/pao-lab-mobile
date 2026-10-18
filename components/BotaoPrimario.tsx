import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { COLORS } from '../src/constants/theme';

type BotaoPrimarioProps = {
  titulo: string;
  onPress: () => void;
  desabilitado?: boolean;
};

// Botão de ação principal do app (marrom "crosta"), com estado desabilitado.
export function BotaoPrimario({ titulo, onPress, desabilitado = false }: BotaoPrimarioProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={desabilitado}
      style={({ pressed }) => [styles.botao, (pressed || desabilitado) && styles.opaco]}
    >
      <Text style={styles.texto}>{titulo}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  botao: {
    backgroundColor: COLORS.buttonPrimary,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  opaco: { opacity: 0.6 },
  texto: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
});
