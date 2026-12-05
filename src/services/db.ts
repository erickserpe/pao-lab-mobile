import * as SQLite from 'expo-sqlite';
import { Experimento, ExperimentoInput, Farinha } from '../types/bread';
import { EXPERIMENTOS_MOCK, FARINHAS_MOCK, SEED_MOCKS } from '../mocks/experimentos';

const db = SQLite.openDatabaseSync('paolab.db');

// Formato bruto de uma linha retornada pelo SQLite (antes do parse dos campos JSON)
interface ExperimentoRow {
  id: number;
  nome: string;
  categoria: string;
  data: string;
  farinha_id: number;
  farinha_g: number;
  hidratacao_pct: number;
  fermentacao_horas: number;
  inoculacao_levain_pct: number;
  clima_json: string | null;
  avaliacao_json: string;
  observacoes: string | null;
  favorito: number;
}

export const initDatabase = async (): Promise<void> => {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS farinhas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      marca TEXT NOT NULL,
      proteina_pct REAL NOT NULL,
      observacoes TEXT
    );

    CREATE TABLE IF NOT EXISTS experimentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      categoria TEXT NOT NULL,
      data TEXT NOT NULL,
      farinha_id INTEGER NOT NULL,
      farinha_g INTEGER NOT NULL,
      hidratacao_pct INTEGER NOT NULL,
      fermentacao_horas REAL NOT NULL,
      inoculacao_levain_pct REAL NOT NULL,
      clima_json TEXT,
      avaliacao_json TEXT NOT NULL,
      observacoes TEXT,
      favorito INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (farinha_id) REFERENCES farinhas (id)
    );
  `);
};

// Converte uma linha crua do SQLite em um Experimento (faz o parse dos campos JSON)
const mapRowToExperimento = (row: ExperimentoRow): Experimento => ({
  id: row.id,
  nome: row.nome,
  categoria: row.categoria as Experimento['categoria'],
  data: row.data,
  farinha_id: row.farinha_id,
  farinha_g: row.farinha_g,
  hidratacao_pct: row.hidratacao_pct,
  fermentacao_horas: row.fermentacao_horas,
  inoculacao_levain_pct: row.inoculacao_levain_pct,
  clima: row.clima_json ? JSON.parse(row.clima_json) : null,
  avaliacao: JSON.parse(row.avaliacao_json),
  observacoes: row.observacoes ?? undefined,
  favorito: Boolean(row.favorito),
});

export const getExperimentos = async (): Promise<Experimento[]> => {
  const rows = await db.getAllAsync<ExperimentoRow>('SELECT * FROM experimentos ORDER BY id DESC;');
  return rows.map(mapRowToExperimento);
};

export const getExperimentoById = async (id: number): Promise<Experimento | null> => {
  const row = await db.getFirstAsync<ExperimentoRow>('SELECT * FROM experimentos WHERE id = ?;', [id]);
  return row ? mapRowToExperimento(row) : null;
};

export const getFarinhaById = async (id: number): Promise<Farinha | null> => {
  return db.getFirstAsync<Farinha>('SELECT * FROM farinhas WHERE id = ?;', [id]);
};

// ---------- Farinhas ----------

export type FarinhaInput = Omit<Farinha, 'id'>;

// Farinha + quantas fornadas usam cada uma (para a lista da despensa)
export interface FarinhaComUso extends Farinha {
  total_fornadas: number;
}

export const getFarinhas = async (): Promise<FarinhaComUso[]> => {
  return db.getAllAsync<FarinhaComUso>(
    `SELECT f.*, COUNT(e.id) AS total_fornadas
       FROM farinhas f
       LEFT JOIN experimentos e ON e.farinha_id = f.id
      GROUP BY f.id
      ORDER BY f.nome COLLATE NOCASE;`,
  );
};

export const addFarinha = async (f: FarinhaInput): Promise<number> => {
  const result = await db.runAsync(
    'INSERT INTO farinhas (nome, marca, proteina_pct, observacoes) VALUES (?, ?, ?, ?);',
    [f.nome, f.marca, f.proteina_pct, f.observacoes ?? null],
  );
  return result.lastInsertRowId;
};

export const updateFarinha = async (id: number, f: FarinhaInput): Promise<void> => {
  await db.runAsync('UPDATE farinhas SET nome = ?, marca = ?, proteina_pct = ?, observacoes = ? WHERE id = ?;', [
    f.nome,
    f.marca,
    f.proteina_pct,
    f.observacoes ?? null,
    id,
  ]);
};

// Só exclui se nenhuma fornada usa a farinha — devolve quantas fornadas impediram a exclusão.
export const deleteFarinha = async (id: number): Promise<{ ok: boolean; emUso: number }> => {
  const uso = await db.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) AS total FROM experimentos WHERE farinha_id = ?;',
    [id],
  );
  const emUso = uso?.total ?? 0;
  if (emUso > 0) return { ok: false, emUso };
  await db.runAsync('DELETE FROM farinhas WHERE id = ?;', [id]);
  return { ok: true, emUso: 0 };
};

// ---------- Experimentos ----------

export const addExperimento = async (exp: ExperimentoInput): Promise<number> => {
  const result = await db.runAsync(
    `INSERT INTO experimentos (
      nome, categoria, data, farinha_id, farinha_g, hidratacao_pct,
      fermentacao_horas, inoculacao_levain_pct, clima_json, avaliacao_json,
      observacoes, favorito
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      exp.nome,
      exp.categoria,
      exp.data,
      exp.farinha_id,
      exp.farinha_g,
      exp.hidratacao_pct,
      exp.fermentacao_horas,
      exp.inoculacao_levain_pct,
      exp.clima ? JSON.stringify(exp.clima) : null,
      JSON.stringify(exp.avaliacao),
      exp.observacoes || '',
      exp.favorito ? 1 : 0,
    ],
  );
  return result.lastInsertRowId;
};

export const updateExperimento = async (id: number, exp: ExperimentoInput): Promise<void> => {
  await db.runAsync(
    `UPDATE experimentos SET
      nome = ?, categoria = ?, data = ?, farinha_id = ?, farinha_g = ?, hidratacao_pct = ?,
      fermentacao_horas = ?, inoculacao_levain_pct = ?, clima_json = ?, avaliacao_json = ?,
      observacoes = ?, favorito = ?
     WHERE id = ?;`,
    [
      exp.nome,
      exp.categoria,
      exp.data,
      exp.farinha_id,
      exp.farinha_g,
      exp.hidratacao_pct,
      exp.fermentacao_horas,
      exp.inoculacao_levain_pct,
      exp.clima ? JSON.stringify(exp.clima) : null,
      JSON.stringify(exp.avaliacao),
      exp.observacoes || '',
      exp.favorito ? 1 : 0,
      id,
    ],
  );
};

export const deleteExperimento = async (id: number): Promise<void> => {
  await db.runAsync('DELETE FROM experimentos WHERE id = ?;', [id]);
};

export const toggleFavorito = async (id: number, atual: boolean): Promise<void> => {
  await db.runAsync('UPDATE experimentos SET favorito = ? WHERE id = ?;', [atual ? 0 : 1, id]);
};

// Popula o banco com dados fictícios na primeira execução (apenas se estiver vazio).
export const seedMocksSeVazio = async (): Promise<void> => {
  if (!SEED_MOCKS) return;

  const experimentos = await db.getFirstAsync<{ total: number }>('SELECT COUNT(*) AS total FROM experimentos;');
  if (experimentos && experimentos.total > 0) return;

  const farinhas = await db.getFirstAsync<{ total: number }>('SELECT COUNT(*) AS total FROM farinhas;');
  if (!farinhas || farinhas.total === 0) {
    for (const f of FARINHAS_MOCK) {
      await db.runAsync('INSERT INTO farinhas (nome, marca, proteina_pct, observacoes) VALUES (?, ?, ?, ?);', [
        f.nome,
        f.marca,
        f.proteina_pct,
        f.observacoes,
      ]);
    }
  }

  for (const exp of EXPERIMENTOS_MOCK) {
    await addExperimento(exp);
  }
};
