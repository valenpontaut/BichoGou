export type ShopItem = {
  id: number;
  name: string;
  level: number;
  image: string;
};

export type ShopData = {
  frames: ShopItem[];
};

export const shopData: ShopData = {
  frames: [
    { 
      id: 1,
      name: 'Marco Basic',
      level: 0,
      image: '../../../../assets/shop/basic.png',
    }, 
    { 
      id: 2,
      name: 'Marco Limon',
      level: 5,
      image: '../../../../assets/shop/limon.png',
    }, 
    { 
      id: 3,
      name: 'Marco tv',
      level: 10,
      image: '../../../../assets/shop/tv.png',
    }, 
  ]
};
