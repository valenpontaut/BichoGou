import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from './theme';

const BichoGouLogo = ({ size = 48 }) => {
  // Calcula offsets proporcionales al tamaño
  const shadow1Offset = size / 12; // 4px para size=48
  const shadow2Offset = size / 6;  // 8px para size=48
  const letterSpacing = size / 12; // 4px para size=48
  
  // Calcula el alto y ancho necesario para el contenedor
  const containerHeight = size * 1.5;
  // "BICHOGOU" = 9 letras, fuente monoespaciada necesita más espacio
  const containerWidth = size * 8.75; // Amplío para que no se corte

  return (
    <View style={[styles.container, { height: containerHeight, width: containerWidth }]}>
      {/* Sombra 2 (naranja translúcido - más atrás) */}
      <Text 
        style={[
          styles.logo, 
          {
            fontSize: size,
            letterSpacing: letterSpacing,
            color: COLORS.lightShadow,
            top: shadow2Offset,
            left: shadow2Offset,
          }
        ]}
      >
        BICHOGOU
      </Text>
      
      {/* Sombra 1 (azul medio) */}
      <Text 
        style={[
          styles.logo,
          {
            fontSize: size,
            letterSpacing: letterSpacing,
            color: COLORS.primary,
            top: shadow1Offset,
            left: shadow1Offset,
          }
        ]}
      >
        BICHOGOU
      </Text>
      
      {/* Texto principal (azul oscuro) */}
      <Text 
        style={[
          styles.logo,
          {
            fontSize: size,
            letterSpacing: letterSpacing,
            color: COLORS.colorText,
            top: 0,
            left: 0,
          }
        ]}
      >
        BICHOGOU
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    alignSelf: 'center', // Centra el contenedor en su padre
  },
  logo: {
    fontFamily: 'PressStart2P', // Fuente cargada en App.tsx
    position: 'absolute',
    includeFontPadding: false, // Android: remueve padding extra
    textAlignVertical: 'center', // Android: mejor alineación
  },
});

export default BichoGouLogo;

// USO:
// <BichoGouLogo size={48} />  // Tamaño por defecto
// <BichoGouLogo size={32} />  // Más pequeño
// <BichoGouLogo size={64} />  // Más grande