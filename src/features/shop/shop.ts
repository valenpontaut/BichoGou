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
      id: 0,
      name: 'Marco Default',
      price: 0,
      image: '../../../assets/shop/default.png',
    },
    { 
      id: 1,
      name: 'Marco Basic',
      price: 5,
      image: '../../../assets/shop/basic.png',
    }, 
    { 
      id: 2,
      name: 'Marco Limon',
      price: 10,
      image: '../../../assets/shop/limon.png',
    }, 
    { 
      id: 3,
      name: 'Marco TV',
      price: 15,
      image: '../../../assets/shop/tv.png',
    }, 
  ]
};

/**
 * Helper: return a required image asset for a given shop item id
 */
export const mapShopImageById = (id?: number) => {
  // If id is explicitly 0, return the default frame asset.
  if (id === 0) return require('../../../assets/shop/default.png');
  // If id is null/undefined, fall back to default as well
  if (id === undefined || id === null) return require('../../../assets/shop/default.png');

  const item = shopData.frames.find(f => f.id === id);
  const path = item?.image ?? shopData.frames[0].image;
  const p = path.toLowerCase();
  if (p.includes('default')) return require('../../../assets/shop/default.png');
  if (p.includes('basic')) return require('../../../assets/shop/basic.png');
  if (p.includes('limon')) return require('../../../assets/shop/limon.png');
  if (p.includes('tv')) return require('../../../assets/shop/tv.png');
  return require('../../../assets/shop/default.png');
};
