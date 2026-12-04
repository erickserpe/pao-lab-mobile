import React from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { COLORS } from '../src/constants/theme';

type FormFieldProps = TextInputProps & {
  label: string;
  dica?: string;
  erro?: string;
};

// Campo de formulário (rótulo + input). Aceita todas as props de um TextInput.
// Quando recebe `erro`, pinta a borda de vermelho e mostra a mensagem embaixo do campo.
export function FormField({ label, dica, erro, style, ...inputProps }: FormFieldProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      {dica ? <Text style={styles.dica}>{dica}</Text> : null}
      <TextInput
        style={[styles.input, erro ? styles.inputErro : null, style]}
        placeholderTextColor={COLORS.accentSecondary}
        {...inputProps}
      />
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 12 },
  label: { fontSize: 14, fontWeight: 'bold', color: COLORS.textPrimary, marginBottom: 4 },
  dica: { fontSize: 12, color: COLORS.accentSecondary, marginBottom: 4 },
  input: {
    backgroundColor: COLORS.cardBackground,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  inputErro: { borderColor: COLORS.danger, borderWidth: 1.5 },
  erro: { color: COLORS.danger, fontSize: 13, marginTop: 4 },
});
