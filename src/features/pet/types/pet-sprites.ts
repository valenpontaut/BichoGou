export type SpriteConfig = {
  sheet: number;
  frames: number;
  frameRate: number;
  frameWidth: number;
  frameHeight: number;
  cols: number;
  rows: number;
  scale: number;
  loop?: boolean;
};

export type PetMood = 'neutral' | 'happy' | 'angry' | 'bored' | 'hungry';

// Each pet now has entries for all moods. If you don't yet have separate
// sprite sheets for a mood, it's safe to point multiple moods to the same
// asset until distinct art is added.
export const spriteData: Record<'bear' | 'fox' | 'frog', Record<PetMood, SpriteConfig>> = {
  bear: {
    neutral: {
      sheet: require('../../../../assets/osito/neutral.png'),
      frames: 21,
      frameRate: 6,
      frameWidth: 32,
      frameHeight: 32,
      cols: 21,
      rows: 1,
      scale: 8,
      loop: true,
    },
    happy: {
      // reuse neutral sheet for now; replace with a dedicated happy sheet when available
      sheet: require('../../../../assets/osito/neutral.png'),
      frames: 21,
      frameRate: 6,
      frameWidth: 32,
      frameHeight: 32,
      cols: 21,
      rows: 1,
      scale: 8,
      loop: true,
    },
    angry: {
      // reuse angry asset if you have one; otherwise falls back to neutral
      sheet: require('../../../../assets/osito/neutral.png'),
      frames: 21,
      frameRate: 6,
      frameWidth: 32,
      frameHeight: 32,
      cols: 21,
      rows: 1,
      scale: 8,
      loop: true,
    },
    bored: {
      sheet: require('../../../../assets/osito/neutral.png'),
      frames: 21,
      frameRate: 6,
      frameWidth: 32,
      frameHeight: 32,
      cols: 21,
      rows: 1,
      scale: 8,
      loop: true,
    },
    hungry: {
      sheet: require('../../../../assets/osito/neutral.png'),
      frames: 21,
      frameRate: 6,
      frameWidth: 32,
      frameHeight: 32,
      cols: 21,
      rows: 1,
      scale: 8,
      loop: true,
    },
  },
  fox: {
    neutral: {
      sheet: require('../../../../assets/zorrito/neutral.png'),
      frames: 21,
      frameRate: 6,
      frameWidth: 32,
      frameHeight: 32,
      cols: 21,
      rows: 1,
      scale: 8,
      loop: true,
    },
    happy: {
      sheet: require('../../../../assets/zorrito/neutral.png'),
      frames: 21,
      frameRate: 6,
      frameWidth: 32,
      frameHeight: 32,
      cols: 21,
      rows: 1,
      scale: 8,
      loop: true,
    },
    angry: {
      sheet: require('../../../../assets/zorrito/neutral.png'),
      frames: 21,
      frameRate: 6,
      frameWidth: 32,
      frameHeight: 32,
      cols: 21,
      rows: 1,
      scale: 8,
      loop: true,
    },
    bored: {
      sheet: require('../../../../assets/zorrito/neutral.png'),
      frames: 21,
      frameRate: 6,
      frameWidth: 32,
      frameHeight: 32,
      cols: 21,
      rows: 1,
      scale: 8,
      loop: true,
    },
    hungry: {
      sheet: require('../../../../assets/zorrito/neutral.png'),
      frames: 21,
      frameRate: 6,
      frameWidth: 32,
      frameHeight: 32,
      cols: 21,
      rows: 1,
      scale: 8,
      loop: true,
    },
  },
  frog: {
    neutral: {
      sheet: require('../../../../assets/sapito/neutral.png'),
      frames: 21,
      frameRate: 6,
      frameWidth: 32,
      frameHeight: 32,
      cols: 21,
      rows: 1,
      scale: 8,
      loop: true,
    },
    happy: {
      sheet: require('../../../../assets/sapito/neutral.png'),
      frames: 21,
      frameRate: 6,
      frameWidth: 32,
      frameHeight: 32,
      cols: 21,
      rows: 1,
      scale: 8,
      loop: true,
    },
    angry: {
      sheet: require('../../../../assets/sapito/neutral.png'),
      frames: 21,
      frameRate: 6,
      frameWidth: 32,
      frameHeight: 32,
      cols: 21,
      rows: 1,
      scale: 8,
      loop: true,
    },
    bored: {
      sheet: require('../../../../assets/sapito/neutral.png'),
      frames: 21,
      frameRate: 6,
      frameWidth: 32,
      frameHeight: 32,
      cols: 21,
      rows: 1,
      scale: 8,
      loop: true,
    },
    hungry: {
      sheet: require('../../../../assets/sapito/neutral.png'),
      frames: 21,
      frameRate: 6,
      frameWidth: 32,
      frameHeight: 32,
      cols: 21,
      rows: 1,
      scale: 8,
      loop: true,
    },
  },
};
