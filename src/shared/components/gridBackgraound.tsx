import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Defs, Pattern, Rect } from 'react-native-svg';
import { COLORS } from '../../styles/theme';

interface GridBackgroundProps {
  children: React.ReactNode;
}

const GridBackground: React.FC<GridBackgroundProps> = ({ children }) => {
    const gridSize = 6, gridOpacity = 0.02;
    return (
    <View style={styles.container}>
      <Svg 
        height="100%" 
        width="100%" 
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <Pattern 
            id="smallGrid" 
            width={gridSize} 
            height={gridSize} 
            patternUnits="userSpaceOnUse"
          >
            <Rect 
              width={gridSize} 
              height={gridSize} 
              fill="none" 
              stroke={`rgba(0,0,0,${gridOpacity})`} 
              strokeWidth="1"
            />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#smallGrid)" />
      </Svg>
      
      <View style={styles.content}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.mainBackground,
  },
  content: {
    flex: 1,
    zIndex: 1,
  },
});

export default GridBackground;