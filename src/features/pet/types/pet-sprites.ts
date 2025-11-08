import { ImageSourcePropType } from 'react-native';

export type SpriteConfig = {
  sheet: ImageSourcePropType;
  frames: number;
  frameRate: number;
  loop?: boolean;
};

export const spriteData: Record<'bear' | 'fox' | 'frog', { idle: SpriteConfig }> = {
  bear: {
    idle: {
      sheet: require('../../../../assets/angry-osito.png'),
      frames: 24,
      frameRate: 6,
      loop: true,
    },
  },
  fox: {
    idle: {
      sheet: require('../../../../assets/angry-osito.png'),
      frames: 24,
      frameRate: 6,
      loop: true,
    },
  },
  frog: {
    idle: {
      sheet: require('../../../../assets/angry-osito.png'),
      frames: 24,
      frameRate: 6,
      loop: true,
    },
  },
};
