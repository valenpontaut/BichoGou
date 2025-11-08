export type SpriteConfig = {
  sheet: number;
  frames: number;
  frameRate: number;
  frameWidth: number;
  frameHeight: number;
  cols: number;
  rows: number;
  loop?: boolean;
};

export const spriteData: Record<'bear' | 'fox' | 'frog', { idle: SpriteConfig }> = {
  bear: {
    idle: {
      sheet: require('../../../../assets/angry-osito.png'),
      frames: 24,
      frameRate: 6,
      frameWidth: 32,
      frameHeight: 32,
      cols: 24,
      rows: 1,
      loop: true,
    },
  },
  fox: {
    idle: {
      sheet: require('../../../../assets/angry-osito.png'),
      frames: 24,
      frameRate: 6,
      frameWidth: 32,
      frameHeight: 32,
      cols: 24,
      rows: 1,
      loop: true,
    },
  },
  frog: {
    idle: {
      sheet: require('../../../../assets/angry-osito.png'),
      frames: 24,
      frameRate: 6,
      frameWidth: 32,
      frameHeight: 32,
      cols: 24,
      rows: 1,
      loop: true,
    },
  },
};
