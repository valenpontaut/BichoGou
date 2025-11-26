export type ShopItem = {
  id: number;
  name: string;
  price: number;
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
      price: 5,
      image: '../../../../assets/shop/basic.png',
    }, 
    { 
      id: 2,
      name: 'Marco Limon',
      price: 10,
      image: '../../../../assets/shop/limon.png',
    }, 
    { 
      id: 3,
      name: 'Marco tv',
      price: 15,
      image: '../../../../assets/shop/tv.png',
    }, 
  ]
};
