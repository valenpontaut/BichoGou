import { db, doc, getDoc, updateDoc, arrayUnion } from '../lib/firebase';

/**
 * Purchase a shop item for a user. Validates coins and updates Firestore.
 * @param userId - User ID
 * @param itemId - Shop item ID (number)
 * @param itemPrice - Price in coins
 * @returns Success status
 */
export const purchaseShopItem = async (
  userId: string,
  itemId: number,
  itemPrice: number
): Promise<{ success: boolean; message?: string }> => {
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      return { success: false, message: 'Usuario no encontrado' };
    }
    
    const userData = userSnap.data();
    const currentCoins = typeof userData.coins === 'number' ? userData.coins : 0;
    const ownedItems: number[] = Array.isArray(userData.ownedShopItems) 
      ? userData.ownedShopItems 
      : [];
    
    // Check if user already owns this item
    if (ownedItems.includes(itemId)) {
      return { success: false, message: 'Ya tienes este item' };
    }
    
    // Check if user has enough coins
    if (currentCoins < itemPrice) {
      return { success: false, message: 'Monedas insuficientes' };
    }
    
    // Deduct coins and add item to owned items
    const newCoins = currentCoins - itemPrice;
    await updateDoc(userRef, {
      coins: newCoins,
      ownedShopItems: arrayUnion(itemId)
    });
    
    console.log('[purchaseShopItem] success', { userId, itemId, itemPrice, newCoins });
    return { success: true };
  } catch (e) {
    console.error('[purchaseShopItem] error', e);
    return { success: false, message: 'Error al procesar la compra' };
  }
};

/**
 * Get list of shop items owned by a user
 * @param userId - User ID
 * @returns Array of owned item IDs (numbers)
 */
export const fetchOwnedShopItems = async (userId: string): Promise<number[]> => {
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      return [];
    }
    
    const userData = userSnap.data();
    return Array.isArray(userData.ownedShopItems) ? userData.ownedShopItems : [];
  } catch (e) {
    console.error('[fetchOwnedShopItems] error', e);
    return [];
  }
};

/**
 * Equip a shop item for the user (marks it as currently active).
 * This writes the `equippedFrame` field on the user document.
 */
export const equipShopItem = async (userId: string, itemId: number): Promise<{ success: boolean; message?: string }> => {
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) return { success: false, message: 'Usuario no encontrado' };

    const userData = userSnap.data();
    const ownedItems: number[] = Array.isArray(userData.ownedShopItems) ? userData.ownedShopItems : [];
    if (!ownedItems.includes(itemId)) {
      return { success: false, message: 'No posees este item' };
    }

    await updateDoc(userRef, { equippedFrame: itemId });
    return { success: true };
  } catch (e) {
    console.error('[equipShopItem] error', e);
    return { success: false, message: 'Error al equipar el item' };
  }
};
