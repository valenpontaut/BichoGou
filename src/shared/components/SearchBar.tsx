import React from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../styles/theme';

type Props = {
  value: string;
  onChange: (v: string) => void;
  onClear?: () => void;
  placeholder?: string;
  style?: ViewStyle | ViewStyle[];
};

export const SearchBar: React.FC<Props> = ({ value, onChange, onClear, placeholder = 'Buscar experiencias...', style }) => {
  return (
    <View style={[styles.outer, style]}>
      <View style={styles.container}>
      <Ionicons name="search" size={18} color={COLORS.text} />
      <TextInput
        placeholder={placeholder}
        value={value}
        onChangeText={onChange}
        style={styles.input}
        returnKeyType="search"
        placeholderTextColor={COLORS.colorText}
      />
      {value.length > 0 && (
        <TouchableOpacity onPress={() => { onClear?.(); }} style={styles.clearBtn}>
          <Ionicons name="close-circle" size={18} color={COLORS.text} />
        </TouchableOpacity>
      )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    alignItems: 'center',
    marginVertical: 8,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fbe9c8',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#f1d7a5',
    width: '100%',
    maxWidth: 720,
  },
  input: {
    flex: 1,
    marginLeft: 8,
    paddingVertical: 2,
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
  },
  clearBtn: {
    marginLeft: 8,
  },
});

export default SearchBar;
