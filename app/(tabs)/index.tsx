import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { COLORS, FONTS } from '../../src/constants/theme';
import { fetchClimaAtual } from '../../src/services/weather';
import { getExperimentos } from '../../src/services/db';
import { ClimaData, Experimento } from '../../src/types/bread';
import { ClimaCard } from '../../components/ClimaCard';
import { StatCard } from '../../components/StatCard';
import { ExperimentoCard } from '../../components/ExperimentoCard';
import { BotaoPrimario } from '../../components/BotaoPrimario';

// Tela 1 — Painel: clima da bancada, estatísticas e as fornadas mais recentes.
export default function PainelScreen() {
  const [clima, setClima] = useState<ClimaData | null>(null);
  const [experimentos, setExperimentos] = useState<Experimento[]>([]);
  const [atualizando, setAtualizando] = useState(false);

  const carregarDados = async () => {
    setAtualizando(true);
    const [climaData, expsData] = await Promise.all([fetchClimaAtual(), getExperimentos()]);
    setClima(climaData);
    setExperimentos(expsData);
    setAtualizando(false);
  };

  // Recarrega sempre que a aba ganha foco (ex.: depois de registrar uma nova fornada)
  useFocusEffect(
    useCallback(() => {
      carregarDados();
    }, []),
  );

  const total = experimentos.length;
  const notaMedia =
    total > 0 ? (experimentos.reduce((soma, e) => soma + e.avaliacao.geral, 0) / total).toFixed(1) : '0.0';

  // Favorito mais bem avaliado (empate: o mais recente, que já vem primeiro na lista)
  const destaque = experimentos
    .filter((e) => e.favorito)
    .reduce<Experimento | null>((melhor, e) => (!melhor || e.avaliacao.geral > melhor.avaliacao.geral ? e : melhor), null);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={atualizando} onRefresh={carregarDados} />}
    >
      <ClimaCard clima={clima} />

      <Text style={styles.secao}>Estatísticas do Laboratório</Text>
      <View style={styles.linha}>
        <StatCard valor={total} rotulo="Fornadas" />
        <StatCard valor={`${notaMedia} ★`} rotulo="Média Geral" />
      </View>

      {destaque ? (
        <>
          <Text style={styles.secao}>Experimento em Destaque</Text>
          <ExperimentoCard experimento={destaque} onPress={() => router.push(`/experimento/${destaque.id}`)} />
        </>
      ) : null}

      <Text style={styles.secao}>Fornadas Recentes</Text>
      {experimentos.slice(0, 3).map((exp) => (
        <ExperimentoCard key={exp.id} experimento={exp} onPress={() => router.push(`/experimento/${exp.id}`)} />
      ))}

      <View style={styles.acao}>
        <BotaoPrimario titulo="Registrar Nova Fornada" onPress={() => router.navigate('/novo')} />
        <BotaoPrimario titulo="Despensa de Farinhas" variante="secundario" onPress={() => router.push('/farinhas')} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  secao: { fontSize: 22, fontFamily: FONTS.titulo, color: COLORS.textPrimary, marginBottom: 12, marginTop: 8 },
  linha: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  acao: { marginTop: 8, marginBottom: 40, gap: 10 },
});
