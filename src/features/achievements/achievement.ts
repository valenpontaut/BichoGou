export type ExpConfig = {
  name: string;
  xp: number;
  quantity: number;
  image: string;
};

export type AchievementType = 'do exp' | 'review' | 'publish exp';
export type Category = 'Social' | 'Entretenimiento' | 'Gastronomia' | 'Deporte' | 'Naturaleza';
export type Tier = 1 | 2 | 3;

export type AchievementData = {
  'do exp': Record<Category, ExpConfig[]>;
  'review': Record<Tier, ExpConfig>;
  'publish exp': Record<Tier, ExpConfig>;
};

export const spriteData: AchievementData = {
  'do exp': {
    'Gastronomia': [
      {
        name: 'Degustador/a Local',
        xp: 90,
        quantity: 3,
        image: '../../../../assets/achievements/gastro-bronce.png',
      },
      {
        name: 'Gourmet Nómada',
        xp: 180,
        quantity: 10,
        image: '../../../../assets/achievements/gastro-bronce.png',
      },
    ],
    'Entretenimiento': [
      {
        name: 'Cazador/a de Shows',
        xp: 120,
        quantity: 2,
        image: '../../../../assets/achievements/entre-bronce.png',
      },
      {
        name: 'Maratón de Entretenimiento',
        xp: 220,
        quantity: 5,
        image: '../../../../assets/achievements/entre-bronce2.png',
      },
    ],
    'Social': [
      {
        name: 'Sociable',
        xp: 70,
        quantity: 3,
        image: '../../../../assets/achievements/social-bronce.png',
      },
    ],
    'Deporte': [
      {
        name: 'Deportista Amateur',
        xp: 100,
        quantity: 3,
        image: '../../../../assets/achievements/depo-gold.png',
      },
      {
        name: 'Pro del Parque',
        xp: 500,
        quantity: 15,
        image: '../../../../assets/achievements/depo-gold.png',
      },
    ],
    'Naturaleza': [
      {
        name: 'Explorador Verde',
        xp: 80,
        quantity: 3,
        image: '../../../../assets/achievements/naturaleza-bronce.png',
      },
    ],
  },
  'review': {
    1: {
      name: 'Crítico/a Copado',
      xp: 120,
      quantity: 3,
      image: '../../../../assets/achievements/critico-copado.png',
    },
    2: {
      name: 'Opinador Profesional',
      xp: 520,
      quantity: 8,
      image: '../../../../assets/achievements/critico-copado.png',
    },
    3: {
      name: 'Voz de la Comunidad',
      xp: 900,
      quantity: 15,
      image: '../../../../assets/achievements/critico-copado.png',
    },
  },
  'publish exp': {
    1: {
      name: 'Planero',
      xp: 120,
      quantity: 1,
      image: '../../../../assets/achievements/arquitecto-de-planes.png',
    },
    2: {
      name: 'Curador/a del Mapa',
      xp: 300,
      quantity: 5,
      image: '../../../../assets/achievements/arquitecto-de-planes.png',
    },
    3: {
      name: 'Leyenda Local',
      xp: 800,
      quantity: 10,
      image: '../../../../assets/achievements/arquitecto-de-planes.png',
    },
  },
};
