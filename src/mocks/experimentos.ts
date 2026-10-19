import { ExperimentoInput } from '../types/bread';

// Dados fictícios usados para popular as telas na demonstração.
// Para desligar, troque para false (o app volta a mostrar só dados reais do SQLite).
export const SEED_MOCKS = true;

export const FARINHAS_MOCK = [
  { nome: 'Manitoba', marca: 'Dalla Giovanna', proteina_pct: 14, observacoes: 'Alta força, ótima para fermentação longa' },
  { nome: 'T65', marca: 'Moinho Francês', proteina_pct: 12.5, observacoes: 'Ideal para baguetes' },
  { nome: 'Integral Orgânica', marca: 'Moinho Local', proteina_pct: 13, observacoes: null },
];

export const EXPERIMENTOS_MOCK: ExperimentoInput[] = [
  {
    nome: 'Campanha Rústico 75%',
    categoria: 'Sourdough',
    data: '2026-10-12',
    farinha_id: 1,
    farinha_g: 500,
    hidratacao_pct: 75,
    fermentacao_horas: 18,
    inoculacao_levain_pct: 20,
    clima: { temperatura: 24, umidade: 65 },
    avaliacao: { geral: 5, miolo: 5, crosta: 4 },
    observacoes: 'Autólise de 1h. Miolo aberto e crosta bem caramelizada.',
    favorito: true,
  },
  {
    nome: 'Baguete Tradicionnelle',
    categoria: 'Baguette',
    data: '2026-10-10',
    farinha_id: 2,
    farinha_g: 400,
    hidratacao_pct: 72,
    fermentacao_horas: 14,
    inoculacao_levain_pct: 15,
    clima: { temperatura: 23, umidade: 70 },
    avaliacao: { geral: 5, miolo: 4, crosta: 5 },
    observacoes: 'Poolish de 14h. Alvéolos alongados e pestana definida.',
    favorito: false,
  },
  {
    nome: 'Focaccia Alta com Alecrim',
    categoria: 'Focaccia',
    data: '2026-10-08',
    farinha_id: 1,
    farinha_g: 600,
    hidratacao_pct: 82,
    fermentacao_horas: 24,
    inoculacao_levain_pct: 10,
    clima: { temperatura: 25, umidade: 62 },
    avaliacao: { geral: 5, miolo: 5, crosta: 4 },
    observacoes: 'Fermentação no frio. Azeite generoso na assadeira.',
    favorito: true,
  },
  {
    nome: 'Ciabatta Rústica Polvilhada',
    categoria: 'Ciabatta',
    data: '2026-10-05',
    farinha_id: 2,
    farinha_g: 500,
    hidratacao_pct: 85,
    fermentacao_horas: 16,
    inoculacao_levain_pct: 20,
    clima: { temperatura: 24, umidade: 68 },
    avaliacao: { geral: 4, miolo: 5, crosta: 4 },
    observacoes: 'Massa muito úmida, difícil de modelar. Resultado leve.',
    favorito: false,
  },
  {
    nome: 'Sourdough 100% Integral',
    categoria: 'Sourdough',
    data: '2026-10-02',
    farinha_id: 3,
    farinha_g: 450,
    hidratacao_pct: 78,
    fermentacao_horas: 20,
    inoculacao_levain_pct: 22,
    clima: null,
    avaliacao: { geral: 4, miolo: 4, crosta: 4 },
    observacoes: 'Sabor terroso marcante, acidez equilibrada.',
    favorito: false,
  },
];
