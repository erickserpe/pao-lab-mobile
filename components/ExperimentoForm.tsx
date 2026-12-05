import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { COLORS, FONTS } from '../src/constants/theme';
import { CategoriaPao, ClimaData, ExperimentoInput, Farinha } from '../src/types/bread';
import { getFarinhas } from '../src/services/db';
import { fetchClimaAtual } from '../src/services/weather';
import { lerNumero, validarFaixa } from '../src/utils/validacao';
import { FormField } from './FormField';
import { BotaoPrimario } from './BotaoPrimario';
import { ChipSelect } from './ChipSelect';
import { ClimaCard } from './ClimaCard';
import { Estrelas } from './Estrelas';

const CATEGORIAS: CategoriaPao[] = ['Sourdough', 'Ciabatta', 'Baguette', 'Focaccia', 'Brioche', 'Outro'];

type Erros = Partial<
  Record<'nome' | 'farinha' | 'farinhaG' | 'hidratacao' | 'fermentacao' | 'levain' | 'avaliacao', string>
>;

type ExperimentoFormProps = {
  // Valores de uma fornada já salva (modo edição). Sem isso, o formulário começa vazio e busca o clima atual.
  inicial?: ExperimentoInput;
  textoBotao: string;
  onSalvar: (dados: ExperimentoInput) => Promise<void>;
};

// Formulário completo de uma fornada, usado tanto em "Novo Pão" quanto em "Editar Fornada".
export function ExperimentoForm({ inicial, textoBotao, onSalvar }: ExperimentoFormProps) {
  const [nome, setNome] = useState(inicial?.nome ?? '');
  const [categoria, setCategoria] = useState<CategoriaPao>(inicial?.categoria ?? 'Sourdough');
  const [farinhaId, setFarinhaId] = useState<number | null>(inicial?.farinha_id ?? null);
  const [farinhaG, setFarinhaG] = useState(String(inicial?.farinha_g ?? 500));
  const [hidratacao, setHidratacao] = useState(String(inicial?.hidratacao_pct ?? 70));
  const [fermentacao, setFermentacao] = useState(String(inicial?.fermentacao_horas ?? 18));
  const [levain, setLevain] = useState(String(inicial?.inoculacao_levain_pct ?? 20));
  const [notaGeral, setNotaGeral] = useState(inicial?.avaliacao.geral ?? 0);
  const [notaMiolo, setNotaMiolo] = useState(inicial?.avaliacao.miolo ?? 0);
  const [notaCrosta, setNotaCrosta] = useState(inicial?.avaliacao.crosta ?? 0);
  const [observacoes, setObservacoes] = useState(inicial?.observacoes ?? '');
  const [favorito, setFavorito] = useState(inicial?.favorito ?? false);
  const [clima, setClima] = useState<ClimaData | null>(inicial?.clima ?? null);
  const [buscandoClima, setBuscandoClima] = useState(!inicial);

  const [farinhas, setFarinhas] = useState<Farinha[]>([]);
  const [erros, setErros] = useState<Erros>({});
  const [salvando, setSalvando] = useState(false);

  // Recarrega as farinhas ao voltar para a tela (ex.: depois de cadastrar uma nova na despensa)
  useFocusEffect(
    useCallback(() => {
      getFarinhas().then((lista) => {
        setFarinhas(lista);
        if (!inicial && lista.length > 0) setFarinhaId((atual) => atual ?? lista[0].id);
      });
    }, [inicial]),
  );

  // Numa fornada nova, captura o clima da bancada no momento do cadastro
  useEffect(() => {
    if (inicial) return;
    fetchClimaAtual().then((dados) => {
      setClima(dados);
      setBuscandoClima(false);
    });
  }, [inicial]);

  const validar = (): Erros => {
    const e: Erros = {};
    if (nome.trim().length < 2) e.nome = 'Dê um nome para a fornada (mínimo 2 letras).';
    if (farinhaId === null) e.farinha = 'Escolha a farinha base. Cadastre uma na despensa se a lista estiver vazia.';
    e.farinhaG = validarFaixa(lerNumero(farinhaG), 50, 5000, 'a farinha', 'g');
    e.hidratacao = validarFaixa(lerNumero(hidratacao), 50, 100, 'a hidratação', '%');
    e.fermentacao = validarFaixa(lerNumero(fermentacao), 1, 96, 'a fermentação', 'h');
    e.levain = validarFaixa(lerNumero(levain), 0, 50, 'a inoculação de levain', '%');
    if (notaGeral === 0 || notaMiolo === 0 || notaCrosta === 0)
      e.avaliacao = 'Dê de 1 a 5 estrelas para geral, miolo e crosta.';
    return e;
  };

  const salvar = async () => {
    const e = validar();
    setErros(e);
    const mensagens = Object.values(e).filter(Boolean);
    if (mensagens.length > 0) {
      Alert.alert('Confira os campos', mensagens.join('\n\n'));
      return;
    }

    setSalvando(true);
    try {
      await onSalvar({
        nome: nome.trim(),
        categoria,
        data: inicial?.data ?? new Date().toISOString().split('T')[0],
        farinha_id: farinhaId as number,
        farinha_g: Math.round(lerNumero(farinhaG)),
        hidratacao_pct: Math.round(lerNumero(hidratacao)),
        fermentacao_horas: lerNumero(fermentacao),
        inoculacao_levain_pct: lerNumero(levain),
        clima,
        avaliacao: { geral: notaGeral, miolo: notaMiolo, crosta: notaCrosta },
        observacoes: observacoes.trim(),
        favorito,
      });
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar a fornada.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      {buscandoClima ? (
        <View style={styles.climaCarregando}>
          <Text style={styles.climaCarregandoTexto}>Lendo o clima da bancada...</Text>
        </View>
      ) : (
        <ClimaCard titulo={inicial ? 'Clima registrado na fornada' : 'Microclima da bancada (será salvo)'} clima={clima} />
      )}

      <FormField label="Nome da Fornada *" value={nome} onChangeText={setNome} placeholder="Ex: Sourdough Rústico Campo" erro={erros.nome} />

      <Text style={styles.secao}>Categoria do Pão</Text>
      <ChipSelect
        opcoes={CATEGORIAS.map((c) => ({ valor: c, rotulo: c }))}
        selecionado={categoria}
        onSelecionar={setCategoria}
      />

      <View style={styles.secaoLinha}>
        <Text style={styles.secao}>Farinha Base *</Text>
        <Pressable onPress={() => router.push('/farinhas')} hitSlop={8}>
          <Text style={styles.link}>gerenciar farinhas</Text>
        </Pressable>
      </View>
      {farinhas.length > 0 ? (
        <ChipSelect
          opcoes={farinhas.map((f) => ({ valor: f.id, rotulo: `${f.nome} · ${f.proteina_pct}%` }))}
          selecionado={farinhaId}
          onSelecionar={setFarinhaId}
        />
      ) : (
        <Text style={styles.aviso}>Nenhuma farinha na despensa. Toque em "gerenciar farinhas" para cadastrar.</Text>
      )}
      {erros.farinha ? <Text style={styles.erro}>{erros.farinha}</Text> : null}

      <Text style={[styles.secao, styles.secaoTopo]}>Métricas Técnicas</Text>
      <View style={styles.duasColunas}>
        <View style={styles.coluna}>
          <FormField label="Farinha (g)" value={farinhaG} onChangeText={setFarinhaG} keyboardType="numeric" erro={erros.farinhaG} />
        </View>
        <View style={styles.coluna}>
          <FormField label="Hidratação (%)" dica="50% a 100%" value={hidratacao} onChangeText={setHidratacao} keyboardType="numeric" erro={erros.hidratacao} />
        </View>
      </View>
      <View style={styles.duasColunas}>
        <View style={styles.coluna}>
          <FormField label="Fermentação (h)" dica="1h a 96h" value={fermentacao} onChangeText={setFermentacao} keyboardType="decimal-pad" erro={erros.fermentacao} />
        </View>
        <View style={styles.coluna}>
          <FormField label="Levain (%)" dica="0% a 50%" value={levain} onChangeText={setLevain} keyboardType="decimal-pad" erro={erros.levain} />
        </View>
      </View>

      <Text style={[styles.secao, styles.secaoTopo]}>Avaliação Sensorial *</Text>
      <View style={[styles.cartao, erros.avaliacao ? styles.cartaoErro : null]}>
        <LinhaNota rotulo="Geral" nota={notaGeral} onChange={setNotaGeral} />
        <LinhaNota rotulo="Miolo" nota={notaMiolo} onChange={setNotaMiolo} />
        <LinhaNota rotulo="Crosta" nota={notaCrosta} onChange={setNotaCrosta} />
      </View>
      {erros.avaliacao ? <Text style={styles.erro}>{erros.avaliacao}</Text> : null}

      <FormField
        label="Notas de Bancada"
        value={observacoes}
        onChangeText={setObservacoes}
        placeholder="Autólise, dobras, comportamento da massa..."
        multiline
        numberOfLines={3}
        style={styles.areaTexto}
      />

      <View style={[styles.cartao, styles.favorito]}>
        <View style={styles.favoritoTexto}>
          <Text style={styles.favoritoTitulo}>Marcar como Favorito</Text>
          <Text style={styles.favoritoDica}>Fixa a fornada no topo do Painel</Text>
        </View>
        <Switch
          value={favorito}
          onValueChange={setFavorito}
          trackColor={{ true: COLORS.buttonPrimary, false: COLORS.border }}
          thumbColor="#FFF"
        />
      </View>

      <View style={styles.acao}>
        <BotaoPrimario titulo={salvando ? 'Salvando...' : textoBotao} onPress={salvar} desabilitado={salvando} />
      </View>
    </ScrollView>
  );
}

function LinhaNota({ rotulo, nota, onChange }: { rotulo: string; nota: number; onChange: (n: number) => void }) {
  return (
    <View style={styles.linhaNota}>
      <Text style={styles.rotuloNota}>{rotulo}</Text>
      <Estrelas nota={nota} tamanho={28} onChange={onChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  climaCarregando: { backgroundColor: COLORS.weatherLight, borderRadius: 12, padding: 16, marginBottom: 20 },
  climaCarregandoTexto: { color: COLORS.weather, fontStyle: 'italic' },
  secao: { fontSize: 14, fontWeight: 'bold', color: COLORS.textPrimary, marginTop: 16, marginBottom: 6 },
  secaoTopo: { marginTop: 24, fontSize: 20, fontFamily: FONTS.titulo, fontWeight: 'normal' },
  secaoLinha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  link: { color: COLORS.accentSecondary, textDecorationLine: 'underline', marginBottom: 6 },
  aviso: { color: COLORS.accentSecondary, fontStyle: 'italic' },
  erro: { color: COLORS.danger, fontSize: 13, marginTop: 4 },
  duasColunas: { flexDirection: 'row', gap: 12 },
  coluna: { flex: 1 },
  cartao: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 12,
  },
  cartaoErro: { borderColor: COLORS.danger, borderWidth: 1.5 },
  linhaNota: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rotuloNota: { fontSize: 16, color: COLORS.textPrimary, fontWeight: '600' },
  areaTexto: { height: 90, textAlignVertical: 'top' },
  favorito: { flexDirection: 'row', alignItems: 'center', marginTop: 16 },
  favoritoTexto: { flex: 1 },
  favoritoTitulo: { fontSize: 15, fontWeight: 'bold', color: COLORS.textPrimary },
  favoritoDica: { fontSize: 13, color: COLORS.accentSecondary },
  acao: { marginTop: 24, marginBottom: 48 },
});
