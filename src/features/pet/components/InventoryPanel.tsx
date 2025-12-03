import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { fetchOwnedShopItems, equipShopItem } from '../../../services/shop';
import { usePet } from '../context/PetContext';
import { shopData } from '../../shop/shop';
import { auth } from '../../../lib/firebase';
import { FONT_FAMILY, COLORS } from '../../../styles/theme';
import AppAlert from '../../../shared/components/AppAlert';

// Map shop images
const imgFrameBasic = require('../../../../assets/shop/basic.png');
const imgFrameLimon = require('../../../../assets/shop/limon.png');
const imgFrameTv = require('../../../../assets/shop/tv.png');
const imgDefault = require('../../../../assets/shop/default.png');

const mapShopImage = (path?: string) => {
  if (!path) return imgDefault;
  const p = path.toLowerCase();
  if (p.includes('basic')) return imgFrameBasic;
  if (p.includes('limon')) return imgFrameLimon;
  if (p.includes('tv')) return imgFrameTv;
  return imgDefault;
};

const InventoryPanel: React.FC = () => {
  const [ownedItems, setOwnedItems] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [equipping, setEquipping] = useState<number | null>(null);
  const { pet } = usePet();
  const [appAlertVisible, setAppAlertVisible] = useState(false);
  const [appAlertTitle, setAppAlertTitle] = useState('');
  const [appAlertMessage, setAppAlertMessage] = useState('');

  useEffect(() => {
    loadOwnedItems();
  }, []);

  const loadOwnedItems = async () => {
    try {
      const userId = auth.currentUser?.uid;
      if (!userId) {
        setLoading(false);
        return;
      }
      
      const items = await fetchOwnedShopItems(userId);
      setOwnedItems(items);
    } catch (error) {
      console.error('Error loading owned items:', error);
    } finally {
      setLoading(false);
    }
  };

  const ownedShopItems = shopData.frames.filter(item => ownedItems.includes(item.id));

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#fdc33b" />
      </View>
    );
  }

  if (ownedShopItems.length === 0) {
    return (
      <ScrollView contentContainerStyle={styles.emptyContainer}>
        <Text style={styles.emptyText}>Aún no tienes items desbloqueados.</Text>
        <Text style={styles.emptySubtext}>Completa experiencias para ganar monedas y comprar en la tienda!</Text>
      </ScrollView>
    );
  }

  return (
    <>
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Tus Items</Text>
      <View style={styles.itemsGrid}>
        {ownedShopItems.map((item) => {
          const isEquipped = pet?.equippedFrame === item.id;
          const isBusy = equipping === item.id;
          return (
            <Pressable
              key={item.id}
              style={[styles.itemCard, isEquipped ? styles.itemCardSelected : undefined]}
              onPress={async () => {
                const userId = auth.currentUser?.uid;
                if (!userId) {
                  setAppAlertTitle('Error');
                  setAppAlertMessage('Debes iniciar sesión para equipar items');
                  setAppAlertVisible(true);
                  return;
                }
                if (isEquipped) return;
                try {
                  setEquipping(item.id);
                  const res = await equipShopItem(userId, item.id);
                  if (!res.success) {
                    setAppAlertTitle('Error');
                    setAppAlertMessage(res.message || 'No se pudo equipar');
                    setAppAlertVisible(true);
                  }
                  // on success, PetContext snapshot will update equippedFrame and UI
                } catch (e) {
                  console.error('equip error', e);
                  setAppAlertTitle('Error');
                  setAppAlertMessage('Fallo al equipar el item');
                  setAppAlertVisible(true);
                } finally {
                  setEquipping(null);
                }
              }}
              disabled={isBusy}
            >
              <View style={styles.imageWrapper}>
                <Image
                  source={mapShopImage(item.image)}
                  style={styles.itemImage}
                  resizeMode="contain"
                />
                {isBusy && (
                  <View style={styles.imageOverlay}>
                    <ActivityIndicator size="small" color="#fff" />
                  </View>
                )}
                {isEquipped && (
                  <View style={styles.selectedBadge}>
                    <Text style={styles.selectedBadgeText}>✓</Text>
                  </View>
                )}
              </View>
              <Text style={styles.itemName}>{item.name}</Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
    <AppAlert
      visible={appAlertVisible}
      title={appAlertTitle}
      message={appAlertMessage}
      onClose={() => setAppAlertVisible(false)}
    />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: {
    fontFamily: FONT_FAMILY.boldText,
    fontSize: 18,
    color: COLORS.mainText,
    textAlign: 'center',
    marginBottom: 16,
  },
  itemsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 16,
  },
  itemCard: {
    width: 120,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  itemImage: {
    width: 80,
    height: 80,
    marginBottom: 8,
  },
  itemName: {
    fontFamily: FONT_FAMILY.regularText,
    fontSize: 12,
    color: COLORS.mainText,
    textAlign: 'center',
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
    paddingHorizontal: 20,
  },
  emptyText: {
    fontFamily: FONT_FAMILY.boldText,
    fontSize: 16,
    color: COLORS.mainText,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontFamily: FONT_FAMILY.regularText,
    fontSize: 14,
    color: COLORS.text,
    textAlign: 'center',
  },
  itemCardSelected: {
    borderColor: '#fdc33b',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  imageWrapper: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 8,
  },
  imageOverlay: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  selectedBadge: {
    position: 'absolute',
    right: -6,
    top: -6,
    backgroundColor: '#fdc33b',
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#222',
  },
  selectedBadgeText: {
    fontFamily: FONT_FAMILY.boldText,
    color: '#222',
    fontSize: 14,
  },
});

export default InventoryPanel;
