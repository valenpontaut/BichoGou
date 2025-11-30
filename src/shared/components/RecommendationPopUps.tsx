// --- MODALS FUERA DE APP PARA CUMPLIR REGLAS DE HOOKS ---
import React from 'react';
import { Modal, View, Text } from 'react-native';
import { PixelFrame } from '../../styles/PixelFrame';
import { PixelButton } from './PixelButton';
import { COLORS, FONT_FAMILY, FONT_SIZE } from '../../styles/theme';
import { ExperienceDoc } from '../../services';
import { useTheme } from '../../features/pet/hooks/useTheme';

  type PreferencesModalProps = {
    visible: boolean;
    onClose: () => void;
    onAccept: () => void;
  };

  export const PreferencesModal = ({ visible, onClose, onAccept }: PreferencesModalProps) => (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
    >
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.shadow }}>
        <PixelFrame 
          theme={useTheme()}
          background={true}
          style={{ width: 380, alignItems: 'center' }}>
          <Text style={{ fontFamily: FONT_FAMILY.regularText, fontSize: FONT_SIZE.Regular1, color: COLORS.text, textAlign: 'center', margin: 20 }}>
            ¿Querés completar tus datos de perfil para recibir recomendaciones personalizadas?
          </Text>
          <View style={{ flexDirection: 'row', margin: 20, marginTop: 10, alignItems: 'center', justifyContent: 'space-between' }}>
            <PixelButton
              theme={useTheme()}
              size={"s"}
              text="AHORA NO"
              onPress={onClose}
            />
            <PixelButton
              theme={useTheme()}
              size={"s"}
              text="DALE!"
              onPress={onAccept}
            />
          </View>
        </PixelFrame>
      </View>
    </Modal>
  );

  type RecommendationModalProps = {
    visible: boolean;
    experience: ExperienceDoc | null;
    onClose: () => void;
    onAccept: () => void;
  };
  
  export const RecommendationModal = ({ visible, experience, onClose, onAccept }: RecommendationModalProps) => (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
    >
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.shadow }}>
        <PixelFrame 
          theme={useTheme()}
          background={true}
          style={{ width: 380, alignItems: 'center' }}>
          <Text style={{ fontFamily: FONT_FAMILY.regularText, fontSize: FONT_SIZE.Regular1, color: COLORS.text, textAlign: 'center', margin: 20 }}>
            ¿Querés chusmear la recomendación del día: {experience?.title}?
          </Text>
          <View style={{ flexDirection: 'row', margin: 20, marginTop: 10, alignItems: 'center', justifyContent: 'space-between' }}>
            <PixelButton
              theme={useTheme()}
              size={"s"}
              text="NO GRACIAS"
              onPress={onClose}
            />
            <PixelButton
              theme={useTheme()}
              size={"s"}
              text="DALE!"
              onPress={onAccept}
            />
          </View>
        </PixelFrame>
      </View>
    </Modal>
  );