import React from 'react';
import { View, Text, Modal, TouchableOpacity } from 'react-native';
import styles from './Pet.styles';

type Props = {
  visible: boolean;
  statKey: string | null;
  value: number;
  onChange: (v: number) => void;
  onClose: () => void;
  onSet: () => void;
};

export const StatEditorModal: React.FC<Props> = ({ visible, statKey, value, onChange, onClose, onSet }) => {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Set value</Text>
          <Text style={styles.modalValueText}>{statKey}: {value}%</Text>
          <View style={styles.modalAdjustRow}>
            <TouchableOpacity style={styles.modalAdjustButton} onPress={() => onChange(Math.max(0, value - 10))}>
              <Text style={styles.modalButtonText}>-10</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalAdjustButton} onPress={() => onChange(Math.max(0, value - 1))}>
              <Text style={styles.modalButtonText}>-1</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalAdjustButton} onPress={() => onChange(Math.min(100, value + 1))}>
              <Text style={styles.modalButtonText}>+1</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalAdjustButton} onPress={() => onChange(Math.min(100, value + 10))}>
              <Text style={styles.modalButtonText}>+10</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalButtonsRow}>
            <TouchableOpacity style={styles.modalButton} onPress={onClose}>
              <Text style={styles.modalButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.modalButton, { backgroundColor: '#2f80ed' }]} onPress={onSet}>
              <Text style={[styles.modalButtonText, { color: '#fff' }]}>Set</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};
export default StatEditorModal;
