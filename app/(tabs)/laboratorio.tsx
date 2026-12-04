import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS } from '../../src/constants/theme';
import { CategoriaPao, Experimento } from '../../src/types/bread';
import { getExperimentos, toggleFavorito } from '../../src/services/db';
import { ExperimentoCard } from '../../components/ExperimentoCard';
import { ChipSelect } from '../../components/ChipSelect';
import { BotaoPrimario } from '../../components/BotaoPrimario';

type Filtro = 'Todos' | 'Favoritos' | CategoriaPao;

// Tela 3 — Laboratório: histórico completo de fornadas, com busca, filtros, favoritar e acesso aos detalhes.
export default function LaboratorioScreen() {
  const [experimentos, setExperimentos] = useState<Experimento[]>([]);
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('Todos');

  const carregarHistorico = async () => {
    setExperimentos(await getExperimentos());
  };

  useFocusEffect(
    useCallback(() => {
      carregarHistorico();
    }, []),
  );

  const handleFavorito = async (item: Experimento) => {
    await toggleFavorito(item.id, item.favorito);
    carregarHistorico();
  };

  if (experimentos.length === 0) {
    return (
      <View style={[styles.container, styles.vazio]}>
        <Ionicons name="flask-outline" size={48} color={COLORS.accentSecondary} />
        <Text style={styles.tituloVazio}>Sua bancada está pronta para o primeiro lote</Text>
        <Text style={styles.textoVazio}>Cada fornada registrada aparece aqui, com hidratação, clima e avaliação.</Text>
        <View style={styles.botaoVazio}>
          <BotaoPrimario titulo="+ Iniciar Primeiro Experimento" onPress={() => router.navigate('/novo')} />
        </View>
      </View>
    );
  }

  // Categorias que aparecem no histórico viram filtros, além de "Todos" e "Favoritos"
  const categorias = Array.from(new Set(experimentos.map((e) => e.categoria)));
  const opcoesFiltro: Filtro[] = ['Todos', 'Favoritos', ...categorias];

  const termo = busca.trim().toLowerCase();
  const filtrados = experimentos.filter((e) => {
    if (filtro === 'Favoritos' && !e.favorito) return false;
    if (filtro !== 'Todos' && filtro !== 'Favoritos' && e.categoria !== filtro) return false;
    if (!termo) return true;
    return `${e.nome} ${e.categoria} ${e.observacoes ?? ''}`.toLowerCase().includes(termo);
  });

  return (
    <View style={styles.container}>
      <FlatList
        data={filtrados}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.lista}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.cabecalho}>
            <Text style={styles.resumo}>
              {experimentos.length === 1 ? '1 fornada registrada' : `${experimentos.length} fornadas registradas`}
            </Text>
            <View style={styles.busca}>
              <Ionicons name="search" size={18} color={COLORS.accentSecondary} />
              <TextInput
                style={styles.buscaInput}
                value={busca}
                onChangeText={setBusca}
                placeholder="Buscar por nome, categoria ou nota..."
                placeholderTextColor={COLORS.accentSecondary}
              />
            </View>
            <ChipSelect
              opcoes={opcoesFiltro.map((f) => ({
                valor: f,
                rotulo:
                  f === 'Todos'
                    ? `Todos (${experimentos.length})`
                    : f === 'Favoritos'
                      ? `★ Favoritos (${experimentos.filter((e) => e.favorito).length})`
                      : f,
              }))}
              selecionado={filtro}
              onSelecionar={setFiltro}
            />
          </View>
        }
        ListEmptyComponent={<Text style={styles.semResultado}>Nenhuma fornada encontrada com esse filtro.</Text>}
        renderItem={({ item }) => (
          <ExperimentoCard
            experimento={item}
            onPress={() => router.push(`/experimento/${item.id}`)}
            onToggleFavorito={() => handleFavorito(item)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  lista: { padding: 16 },
  cabecalho: { gap: 12, marginBottom: 12 },
  resumo: { color: COLORS.accentSecondary, fontFamily: FONTS.mono, fontSize: 13 },
  busca: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.cardBackground,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  buscaInput: { flex: 1, paddingVertical: 10, fontSize: 15, color: COLORS.textPrimary },
  semResultado: { color: COLORS.accentSecondary, textAlign: 'center', marginTop: 24 },
  vazio: { justifyContent: 'center', alignItems: 'center', padding: 24 },
  tituloVazio: { fontFamily: FONTS.titulo, fontSize: 22, color: COLORS.textPrimary, textAlign: 'center', marginTop: 12 },
  textoVazio: { color: COLORS.accentSecondary, fontSize: 15, textAlign: 'center', marginTop: 8 },
  botaoVazio: { alignSelf: 'stretch', marginTop: 20 },
});
