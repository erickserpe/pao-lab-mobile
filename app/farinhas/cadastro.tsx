import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { COLORS } from '../../src/constants/theme';
import { addFarinha, getFarinhaById, updateFarinha } from '../../src/services/db';
import { lerNumero, validarFaixa } from '../../src/utils/validacao';
import { FormField } from '../../components/FormField';
import { BotaoPrimario } from '../../components/BotaoPrimario';

type Erros = { nome?: string; marca?: string; proteina?: string };

// Cadastro e edição de farinha. Sem `id` na rota = nova farinha; com `id` = edição.
export default function CadastroFarinhaScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editando = Boolean(id);

  const [nome, setNome] = useState('');
  const [marca, setMarca] = useState('');
  const [proteina, setProteina] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [erros, setErros] = useState<Erros>({});

  useEffect(() => {
    if (!id) return;
    getFarinhaById(Number(id)).then((f) => {
      if (!f) return;
      setNome(f.nome);
      setMarca(f.marca);
      setProteina(String(f.proteina_pct));
      setObservacoes(f.observacoes ?? '');
    });
  }, [id]);

  const validar = (): Erros => {
    const e: Erros = {};
    if (nome.trim().length < 2) e.nome = 'Informe o nome da farinha (mínimo 2 letras).';
    if (!marca.trim()) e.marca = 'Informe a marca ou o moinho.';
    e.proteina = validarFaixa(lerNumero(proteina), 5, 20, 'o teor de proteína', '%');
    return e;
  };

  const salvar = async () => {
    const e = validar();
    setErros(e);
    if (e.nome || e.marca || e.proteina) return;

    const dados = {
      nome: nome.trim(),
      marca: marca.trim(),
      proteina_pct: lerNumero(proteina),
      observacoes: observacoes.trim() || null,
    };
    try {
      if (editando) await updateFarinha(Number(id), dados);
      else await addFarinha(dados);
      router.back();
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar a farinha.');
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: editando ? 'Editar Farinha' : 'Nova Farinha' }} />
      <FormField label="Nome da Farinha *" value={nome} onChangeText={setNome} placeholder="Ex: Manitoba Tipo 00" erro={erros.nome} />
      <FormField label="Marca / Moinho *" value={marca} onChangeText={setMarca} placeholder="Ex: Dalla Giovanna" erro={erros.marca} />
      <FormField
        label="Proteína (%) *"
        dica="Entre 5% e 20%. Farinhas de pão costumam ter de 11% a 14%."
        value={proteina}
        onChangeText={setProteina}
        keyboardType="decimal-pad"
        placeholder="Ex: 13,5"
        erro={erros.proteina}
      />
      <FormField
        label="Observações"
        value={observacoes}
        onChangeText={setObservacoes}
        placeholder="Força, absorção, para que pães ela funciona bem..."
        multiline
        numberOfLines={3}
        style={styles.areaTexto}
      />
      <View style={styles.acoes}>
        <BotaoPrimario titulo={editando ? 'Salvar Alterações' : 'Salvar Farinha na Despensa'} onPress={salvar} />
        <BotaoPrimario titulo="Cancelar" variante="secundario" onPress={() => router.back()} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  areaTexto: { height: 80, textAlignVertical: 'top' },
  acoes: { gap: 10, marginTop: 20, marginBottom: 40 },
});
