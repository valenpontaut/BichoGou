export type ExpConfig = {
  id: number;
  name: string;
  xp: number;
  quantity: number;
  image: string;
};

export type AchievementType = 'do exp' | 'review' | 'publish exp';
export type Category = 'Social' | 'Entretenimiento' | 'Gastronomía' | 'Deporte' | 'Naturaleza';
export type Tier = 1 | 2 | 3;

export type AchievementData = {
  'do exp': Record<Category, ExpConfig[]>;
  'review': Record<Tier, ExpConfig>;
  'publish exp': Record<Tier, ExpConfig>;
};

export const spriteData: AchievementData = {
  'do exp': {
    'Gastronomía': [
      {
        id: 1,
        name: 'Degustador/a Local',
        xp: 90,
        quantity: 2,
        image: '../../../../assets/achievements/gastro-bronce.png',
      },
      {
        id: 2,
        name: 'Gourmet Nómada',
        xp: 180,
        quantity: 10,
        image: '../../../../assets/achievements/gastro-bronce.png',
      },
    ],
    'Entretenimiento': [
      {
        id: 3,
        name: 'Cazador/a de Shows',
        xp: 120,
        quantity: 2,
        image: '../../../../assets/achievements/entre-bronce.png',
      },
      {
        id: 4,
        name: 'Maratón de Entretenimiento',
        xp: 220,
        quantity: 5,
        image: '../../../../assets/achievements/entre-bronce2.png',
      },
    ],
    'Social': [
      {
        id: 5,
        name: 'Sociable',
        xp: 70,
        quantity: 3,
        image: '../../../../assets/achievements/social-bronce.png',
      },
    ],
    'Deporte': [
      {
        id: 6,        
        name: 'Deportista Amateur',
        xp: 100,
        quantity: 3,
        image: '../../../../assets/achievements/depo-gold.png',
      },
      {
        id: 7,
        name: 'Pro del Parque',
        xp: 500,
        quantity: 15,
        image: '../../../../assets/achievements/depo-gold.png',
      },
    ],
    'Naturaleza': [
      {
        id: 8,
        name: 'Explorador Verde',
        xp: 80,
        quantity: 3,
        image: '../../../../assets/achievements/naturaleza-bronce.png',
      },
    ],
  },
  'review': {
    1: {
      id: 9, 
      name: 'Crítico/a Timido/a',
      xp: 120,
      quantity: 1,
      image: '../../../../assets/achievements/critico-copado.png',
    },
    2: {
      id: 10, 
      name: 'Opinador Profesional',
      xp: 520,
      quantity: 8,
      image: '../../../../assets/achievements/critico-copado.png',
    },
    3: {
      id: 11,
      name: 'Voz de la Comunidad',
      xp: 900,
      quantity: 15,
      image: '../../../../assets/achievements/critico-copado.png',
    },
  },
  'publish exp': {
    1: {
      id: 12, 
      name: 'Planeador/a Estratégico/a',
      xp: 120,
      quantity: 1,
      image: '../../../../assets/achievements/arquitecto-de-planes.png',
    },
    2: {
      id: 13, 
      name: 'Curador/a del Mapa',
      xp: 300,
      quantity: 5,
      image: '../../../../assets/achievements/arquitecto-de-planes.png',
    },
    3: {
      id: 14,
      name: 'Leyenda Local',
      xp: 800,
      quantity: 10,
      image: '../../../../assets/achievements/arquitecto-de-planes.png',
    },
  },
};
