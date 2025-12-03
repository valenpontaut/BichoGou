import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  Image,
  StyleSheet,
  ScrollView,
  Dimensions,
  ActivityIndicator,
} from 'react-native';

import { shopData } from './shop';
import { FONT_FAMILY, COLORS } from '../../styles/theme';
import styles from '../pet/components/Pet.styles';
import { purchaseShopItem, fetchOwnedShopItems } from '../../services/shop';
import { auth } from '../../lib/firebase';
import AppAlert from '../../shared/components/AppAlert';

const { width: SCREEN_W } = Dimensions.get('window');

type ShopModalProps = {
  visible: boolean;
  onClose: () => void;
  userCoins?: number;
  onPurchaseSuccess?: () => void;
};


// shop/mapShopImage.ts

const imgFrameBasic = require('../../../assets/shop/basic.png');
const imgFrameLimon = require('../../../assets/shop/limon.png');
const imgFrameTv = require('../../../assets/shop/tv.png');

// fallback por si una imagen no existe
const imgDefault = require('../../../assets/shop/default.png');

const mapShopImage = (path?: string) => {
  if (!path) return imgDefault;

  const p = path.toLowerCase();

  if (p.includes('basic')) return imgFrameBasic;
  if (p.includes('limon')) return imgFrameLimon;
  if (p.includes('tv')) return imgFrameTv;

  return imgDefault;
};


const COIN_IMAGE = require('../../../assets/stats/coin.png');

export const ShopModal: React.FC<ShopModalProps> = ({ visible, onClose, userCoins = 0, onPurchaseSuccess }) => {
  const [ownedItems, setOwnedItems] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [purchasing, setPurchasing] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'casas' | 'ropa' | 'items'>('casas');
  const [appAlertVisible, setAppAlertVisible] = useState(false);
  const [appAlertTitle, setAppAlertTitle] = useState('');
  const [appAlertMessage, setAppAlertMessage] = useState('');
  
  // Exclude the default frame (id 0) from the shop listing — it's granted to all users
  const frames = shopData.frames.filter(f => f.id !== 0);
  const MODAL_INNER_HEIGHT = Math.min(520, Math.max(420, Math.round(SCREEN_W * 0.8)));

  const Tab = ({ id, title }: { id: 'casas' | 'ropa' | 'items'; title: string }) => (
    <Pressable
      onPress={() => setActiveTab(id)}
      style={[styles.tab, activeTab === id ? styles.tabActive : undefined]}
      android_ripple={{ color: 'rgba(0,0,0,0.06)' }}
    >
      <Text style={[styles.tabText, activeTab === id ? styles.tabTextActive : undefined]}>{title}</Text>
    </Pressable>
  );

  // Load owned items when modal opens
  useEffect(() => {
    if (visible) {
      loadOwnedItems();
    }
  }, [visible]);
  
  const loadOwnedItems = async () => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;
    
    setLoading(true);
    try {
      const owned = await fetchOwnedShopItems(userId);
      setOwnedItems(owned);
    } catch (e) {
      console.warn('Failed to load owned items', e);
    } finally {
      setLoading(false);
    }
  };
  
  const handlePurchase = async (itemId: number, itemPrice: number) => {
    const userId = auth.currentUser?.uid;
    if (!userId) {
      setAppAlertTitle('Error');
      setAppAlertMessage('Debes iniciar sesión para comprar items');
      setAppAlertVisible(true);
      return;
    }
    
    // Check if user has enough coins
    if (userCoins < itemPrice) {
      setAppAlertTitle('Monedas insuficientes');
      setAppAlertMessage(`Necesitas ${itemPrice} monedas para comprar este item. Tienes ${userCoins}.`);
      setAppAlertVisible(true);
      return;
    }
    
    setPurchasing(itemId);
    try {
      const result = await purchaseShopItem(userId, itemId, itemPrice);
      
      if (result.success) {
        // Add item to owned list locally
        setOwnedItems(prev => [...prev, itemId]);
        setAppAlertTitle('¡Compra exitosa!');
        setAppAlertMessage('El item ha sido desbloqueado');
        setAppAlertVisible(true);

        // Notify parent to refresh user data
        if (onPurchaseSuccess) {
          onPurchaseSuccess();
        }
      } else {
        setAppAlertTitle('Error');
        setAppAlertMessage(result.message || 'No se pudo completar la compra');
        setAppAlertVisible(true);
      }
    } catch (e) {
      setAppAlertTitle('Error');
      setAppAlertMessage('Ocurrió un error al procesar la compra');
      setAppAlertVisible(true);
      console.error('Purchase error', e);
    } finally {
      setPurchasing(null);
    }
  };
  
  const renderFrameItem = (item: typeof frames[number]) => {
    const canAfford = userCoins >= item.price;
    const isPurchasing = purchasing === item.id;
    const owned = ownedItems.includes(item.id);

    return (
      <View key={item.id} style={styles.item}>
        <Image
          source={mapShopImage(item.image)}
          style={styles.itemImage}
          resizeMode="contain"
        />
        <View style={styles.itemInfo}>
          <Text style={[styles.itemName, { color: COLORS.mainText }]}>{item.name}</Text>
          <View style={localStyles.priceRow}>
            <Image source={COIN_IMAGE} style={localStyles.priceCoinIcon} resizeMode="contain" />
            <Text style={[styles.itemLevel, !canAfford && localStyles.insufficientText, { color: COLORS.mainText }]}>
              {item.price}
            </Text>
          </View>
        </View>
        {owned ? (
          <View style={localStyles.unlockedOverlay}>
            <Text style={localStyles.unlockedOverlayText}>DESBLOQUEADO</Text>
          </View>
        ) : (
          <Pressable 
            style={[
              localStyles.buyButton,
              !canAfford && localStyles.buyButtonDisabled,
              isPurchasing && localStyles.buyButtonPurchasing
            ]}
            onPress={() => handlePurchase(item.id, item.price)}
            disabled={!canAfford || isPurchasing}
          >
            {isPurchasing ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={localStyles.buyButtonText}>
                {canAfford ? 'Comprar' : 'Sin monedas'}
              </Text>
            )}
          </Pressable>
        )}
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose} />

      <View style={styles.modalCenter}>

        <View style={styles.crateOuter}>

          <View style={styles.card}>
            <View style={styles.cardOverlay} />

            <View style={styles.topRow}>
              <Text style={styles.title}>Tienda</Text>

              {/* User coins display */}
              <View style={localStyles.coinsContainer}>
                <Image source={COIN_IMAGE} style={localStyles.coinIcon} resizeMode="contain" />
                <Text style={localStyles.coinsText}>{userCoins}</Text>
              </View>

              <Pressable onPress={onClose} style={styles.closeHit}>
                <Text style={styles.closeX}>✕</Text>
              </Pressable>
            </View>

            <View style={styles.body}>
              <View style={styles.tabsRow}>
                <View style={styles.tabsContainer}>
                  <Tab id="casas" title="Casas" />
                  <Tab id="ropa" title="Ropa" />
                  <Tab id="items" title="Ítems" />
                </View>
              </View>

              <View style={[styles.innerPanel, { height: MODAL_INNER_HEIGHT }]}>
                {loading ? (
                  <View style={localStyles.loadingContainer}>
                    <ActivityIndicator size="large" color="#fdc33b" />
                  </View>
                ) : (
                  <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scroll}>
                    {activeTab === 'casas' && (
                      <>
                        {frames.length === 0 ? (
                          <View style={localStyles.emptyContainer}>
                            <Text style={[localStyles.emptyText, { color: COLORS.mainText }]}>No hay casas disponibles.</Text>
                          </View>
                        ) : (
                          frames.map((item) => renderFrameItem(item))
                        )}
                      </>
                    )}

                    {activeTab === 'ropa' && (
                      <View style={localStyles.placeholderSection}>
                        <Text style={[localStyles.placeholderText, { color: COLORS.mainText }]}>Próximamente</Text>
                      </View>
                    )}

                    {activeTab === 'items' && (
                      <View style={localStyles.placeholderSection}>
                        <Text style={[localStyles.placeholderText, { color: COLORS.mainText }]}>Próximamente</Text>
                      </View>
                    )}
                  </ScrollView>
                )}
              </View>

            </View>

          </View>
        </View>
      </View>
      <AppAlert
          visible={appAlertVisible}
          title={appAlertTitle}
          message={appAlertMessage}
          onClose={() => setAppAlertVisible(false)}
        />
      </Modal>
  );
};

const localStyles = StyleSheet.create({
  coinsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    borderRadius: 16,
    gap: 6,
    alignSelf: 'center',
    marginLeft: 8,
    marginRight: 8,
    zIndex: 1,
  },
  
  coinIcon: {
    width: 20,
    height: 20,
  },
  coinsText: {
    fontSize: 18,
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.mainText,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontFamily: FONT_FAMILY.regularText,
    fontSize: 16,
    color: COLORS.mainText,
    textAlign: 'center',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  priceCoinIcon: {
    width: 16,
    height: 16,
  },
  insufficientText: {
    color: '#ff6b6b',
  },
  buyButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buyButtonDisabled: {
    backgroundColor: '#666',
    opacity: 0.5,
  },
  buyButtonPurchasing: {
    backgroundColor: '#2196F3',
  },
  buyButtonText: {
    fontFamily: FONT_FAMILY.regularText,
    fontSize: 12,
    color: COLORS.mainText,
    textAlign: 'center',
  },
  unlockedContainer: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 100,
  },
  unlockedText: {
    fontFamily: FONT_FAMILY.boldText,
    fontSize: 12,
    color: COLORS.mainText,
  },
  sectionHeader: {
    marginTop: 12,
    marginBottom: 8,
    paddingHorizontal: 6,
  },
  sectionTitle: {
    fontFamily: FONT_FAMILY.boldText,
    fontSize: 16,
    color: COLORS.mainText,
  },
  placeholderSection: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  placeholderText: {
    fontFamily: FONT_FAMILY.regularText,
    fontSize: 14,
    color: COLORS.mainText,
  },
  unlockedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  unlockedOverlayText: {
    fontFamily: FONT_FAMILY.boldText,
    fontSize: 18,
    color: '#fff',
    letterSpacing: 1,
  },
});
