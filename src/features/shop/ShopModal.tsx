import React from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  Image,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';

import { shopData } from './shop';
import { FONT_FAMILY } from '../../styles/theme';
import styles from '../pet/components/Pet.styles';

const { width: SCREEN_W } = Dimensions.get('window');

type ShopModalProps = {
  visible: boolean;
  onClose: () => void;
  userCoins?: number;
};


// shop/mapShopImage.ts

const imgFrameBasic = require('../../../assets/shop/basic.png');
const imgFrameLimon = require('../../../assets/shop/limon.png');
const imgFrameTv = require('../../../assets/shop/tv.png');

// fallback por si una imagen no existe
const imgDefault = require('../../../assets/shop/basic.png');

const mapShopImage = (path?: string) => {
  if (!path) return imgDefault;

  const p = path.toLowerCase();

  if (p.includes('basic')) return imgFrameBasic;
  if (p.includes('limon')) return imgFrameLimon;
  if (p.includes('tv')) return imgFrameTv;

  return imgDefault;
};


const COIN_IMAGE = require('../../../assets/stats/coin.png');

export const ShopModal: React.FC<ShopModalProps> = ({ visible, onClose, userCoins = 0 }) => {
  const frames = shopData.frames;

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
              <View style={styles.innerPanel}>
                <ScrollView contentContainerStyle={styles.scroll}>
                  {frames.map((item) => (
                    <View key={item.id} style={styles.item}>
                      <Image
                        source={mapShopImage(item.image)}
                        style={styles.itemImage}
                        resizeMode="contain"
                      />
                      <View style={styles.itemInfo}>
                        <Text style={styles.itemName}>{item.name}</Text>
                        <Text style={styles.itemLevel}>
                          Nivel requerido: {item.level}
                        </Text>
                      </View>
                    </View>
                  ))}
                </ScrollView>
              </View>

            </View>

          </View>
        </View>
      </View>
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
  },
  coinIcon: {
    width: 20,
    height: 20,
  },
  coinsText: {
    fontSize: 18,
    fontFamily: FONT_FAMILY.boldText,
    color: '#fdc33b',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
});
