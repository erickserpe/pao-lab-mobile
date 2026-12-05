import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { COLORS } from '../src/constants/theme';

type Variante = 'primario' | 'secundario' | 'perigo';

type BotaoPrimarioProps = {
  titulo: string;
  onPress: () => void;
  desabilitado?: boolean;
  variante?: Variante;
};

// Botão de ação do app. `primario` = marrom "crosta" (padrão), `secundario` = contorno,
// `perigo` = vermelho para ações destrutivas (ex.: excluir).
export function BotaoPrimario({ titulo, onPress, desabilitado = false, variante = 'primario' }: BotaoPrimarioProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={desabilitado}
      style={({ pressed }) => [styles.botao, styles[variante], (pressed || desabilitado) && styles.opaco]}
    >
      <Text style={[styles.texto, variante === 'secundario' && styles.textoSecundario]}>{titulo}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  botao: { borderRadius: 8, padding: 14, alignItems: 'center', borderWidth: 1.5 },
  primario: { backgroundColor: COLORS.buttonPrimary, borderColor: COLORS.buttonPrimary },
  secundario: { backgroundColor: COLORS.cardBackground, borderColor: COLORS.buttonPrimary },
  perigo: { backgroundColor: COLORS.danger, borderColor: COLORS.danger },
  opaco: { opacity: 0.6 },
  texto: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  textoSecundario: { color: COLORS.buttonPrimary },
});
