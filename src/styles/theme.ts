import { StyleSheet } from 'react-native';

export const THEME_COLORS = {
  default: {
    mainBackground: '#f5e9d3ff', 
    colorBackground: '#c8e0eeff',
    primary: '#609bd7ff', 
    borderDark:'#365574',
    borderLight:'#609bd7ff',
    mainText: '#391d0cff',
    colorText: '#0e355cff', 
    highlights: '#EBB746', 
    text: '#523726ff', 
    greyText:'#9c9c9cff',
    alert: '#dd3327ff',
    shadow: '#00000033',
    lightShadow: '#DD53274D',
    completedBackground: '#accbacff',
  },
  frog: {
    mainBackground: '#f5e9d3ff',
    colorBackground: '#DDE5B6',
    primary: '#ADC178', 
    borderDark: '#475136',
    borderLight: '#ADC178',
    mainText: '#391d0cff',
    colorText: '#013d28ff',
    highlights: '#8C684C',
    text: '#523726ff',
    greyText:'#9c9c9cff',
    shadow: '#00000033',
    alert: '#dd3327ff', 
    lightShadow: '#DD53274D',
    completedBackground: '#E6F7E6',
  },
  fox: {
    mainBackground: '#f5e9d3ff',
    colorBackground: '#fbd8adff',
    primary: '#e0984cff',
    borderDark: '#743603ff',
    borderLight: '#e0984cff',
    mainText: '#391d0cff',
    colorText: '#5c0029',
    highlights: '#8C684C',
    text: '#523726ff',
    greyText:'#9c9c9cff',      
    shadow: '#00000033',
    alert: '#dd3327ff',
    lightShadow: '#DD53274D',
    completedBackground: '#E6F7E6',
  },
  bear: {
    mainBackground: '#f5e9d3ff',
    colorBackground: '#f5dff3ff',
    primary: '#be5fbeff',
    borderDark: '#6d1e6aff',
    borderLight: '#f39aa7ff',
    mainText: '#391d0cff',
    colorText: '#43235f',
    highlights: '#8C684C',
    text: '#523726ff',
    greyText:'#b9b9b9ff',      
    shadow: '#00000033',
    alert: '#dd3327ff',
    lightShadow: '#DD53274D',
    completedBackground: '#E6F7E6',
  },
};

export const COLORS = THEME_COLORS.default;

export const FONT_FAMILY = {
  titles: 'PressStart2P',  
  regularText: 'Oxanium-Regular',
  boldText: 'Oxanium-Bold',
  highlightedText: 'Oxanium-ExtraBold',  
};

export const FONT_SIZE = {
  Title1: 30,
  Title2: 23,
  Regular1: 26,
  Regular2: 22,
  Regular3: 18,
  Button2: 23,
  Button3: 18,
  ButtonPixel: 12,
  Highlight: 14,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};
