import React, { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { COLORS, FONTS } from '../../src/constants/theme';
import { Experimento, Farinha } from '../../src/types/bread';
import { deleteExperimento, getExperimentoById, getFarinhaById } from '../../src/services/db';
import { ClimaCard } from '../../components/ClimaCard';
import { StatCard } from '../../components/StatCard';
import { Estrelas } from '../../components/Estrelas';
import { BotaoPrimario } from '../../components/BotaoPrimario';
import { ConfirmarModal } from '../../components/ConfirmarModal';

// Tela de detalhes — rota dinâmica /experimento/[id], aberta a partir das listas.
export default function DetalhesExperimentoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [experimento, setExperimento] = useState<Experimento | null>(null);
  const [farinha, setFarinha] = useState<Farinha | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [confirmarExclusao, setConfirmarExclusao] = useState(false);

  // Recarrega ao voltar da tela de edição
  useFocusEffect(
    useCallback(() => {
      const carregar = async () => {
        const exp = await getExperimentoById(Number(id));
        setExperimento(exp);
        setFarinha(exp ? await getFarinhaById(exp.farinha_id) : null);
        setCarregando(false);
      };
      carregar();
    }, [id]),
  );

  const excluir = async () => {
    setConfirmarExclusao(false);
    await deleteExperimento(Number(id));
    router.back();
  };

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator color={COLORS.buttonPrimary} size="large" />
      </View>
    );
  }

  if (!experimento) {
    return (
      <View style={styles.centro}>
        <Text style={styles.vazio}>Experimento não encontrado.</Text>
      </View>
    );
  }

  const { avaliacao } = experimento;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.categoria}>
        {experimento.favorito ? '★ Favorito · ' : ''}
        {experimento.categoria}
      </Text>
      <Text style={styles.titulo}>{experimento.nome}</Text>
      <Text style={styles.subtitulo}>
        {experimento.data} · {farinha ? `${farinha.nome} ${farinha.marca} (${farinha.proteina_pct}% prot.)` : 'Farinha não informada'}
      </Text>

      <View style={styles.linha}>
        <StatCard valor={`${experimento.hidratacao_pct}%`} rotulo="Hidratação" />
        <StatCard valor={`${experimento.fermentacao_horas}h`} rotulo="Fermentação" />
      </View>
      <View style={styles.linha}>
        <StatCard valor={`${experimento.farinha_g}g`} rotulo="Farinha" />
        <StatCard valor={`${experimento.inoculacao_levain_pct}%`} rotulo="Levain" />
      </View>

      <ClimaCard titulo="Clima da Bancada" clima={experimento.clima ?? null} />

      <Text style={styles.secao}>Avaliação Sensorial</Text>
      <View style={styles.avaliacao}>
        <LinhaNota rotulo="Geral" nota={avaliacao.geral} />
        <LinhaNota rotulo="Miolo" nota={avaliacao.miolo} />
        <LinhaNota rotulo="Crosta" nota={avaliacao.crosta} />
      </View>

      {experimento.observacoes ? (
        <>
          <Text style={styles.secao}>Notas de Bancada</Text>
          <Text style={styles.observacoes}>{experimento.observacoes}</Text>
        </>
      ) : null}

      <View style={styles.acoes}>
        <BotaoPrimario
          titulo="Editar Registro"
          variante="secundario"
          onPress={() => router.push(`/experimento/editar/${experimento.id}`)}
        />
        <BotaoPrimario titulo="Excluir Experimento" variante="perigo" onPress={() => setConfirmarExclusao(true)} />
      </View>

      <ConfirmarModal
        visivel={confirmarExclusao}
        titulo={`Excluir "${experimento.nome}"?`}
        mensagem="O registro de hidratação, fermentação, clima e avaliação sensorial será apagado do diário. Essa ação não pode ser desfeita."
        textoConfirmar="Excluir Experimento"
        textoCancelar="Cancelar e Manter Fornada"
        onConfirmar={excluir}
        onCancelar={() => setConfirmarExclusao(false)}
      />
    </ScrollView>
  );
}

function LinhaNota({ rotulo, nota }: { rotulo: string; nota: number }) {
  return (
    <View style={styles.linhaNota}>
      <Text style={styles.rotuloNota}>{rotulo}</Text>
      <Estrelas nota={nota} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  centro: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center' },
  vazio: { color: COLORS.accentSecondary, fontSize: 16 },
  categoria: { fontSize: 12, fontWeight: 'bold', color: COLORS.accentSecondary, textTransform: 'uppercase' },
  titulo: { fontSize: 30, fontFamily: FONTS.tituloForte, color: COLORS.textPrimary, marginVertical: 4 },
  subtitulo: { fontSize: 14, color: COLORS.accentSecondary, marginBottom: 16 },
  linha: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  secao: { fontSize: 22, fontFamily: FONTS.titulo, color: COLORS.textPrimary, marginBottom: 12, marginTop: 8 },
  avaliacao: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 10,
    marginBottom: 12,
  },
  linhaNota: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rotuloNota: { fontSize: 15, color: COLORS.textPrimary, fontWeight: '600' },
  observacoes: { fontSize: 15, color: COLORS.textPrimary, lineHeight: 22 },
  acoes: { gap: 10, marginTop: 24, marginBottom: 48 },
});
