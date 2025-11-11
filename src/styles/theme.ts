import GridBackground from "../shared/components/gridBackgraound";

// styles/theme.ts
export const COLORS = {
  mainBackground: '#f5e9d3ff', //  (crema/beige) → Fondo principal o áreas especiales
  secondaryBackground: '#BADAED', // (azul claro) → Fondos secundarios, cards, secciones alternas
  writingBackground: '#d9eefbcc', // (azul mas claro) → Fondos escribibles
  primary: '#609BD6', // (azul medio) → Botones primarios, headers, elementos principales
  border:'#365574',
  mainText: '#365574', // (azul oscuro) → Textos principales, navegación, footer
  highlights: '#EBB746', // (amarillo dorado) → Highlights, badges, notificaciones
  text: '#2A3240', // (gris oscuro) → Textos secundarios, descripciones
  greyText:'#b9b9b9ff',
  alert: '#dd5327', // (rojo) → Mensajes de error, alertas
  shadow: 'rgba(0,0,0,0.2)', // Sombra de tarjetas con transparencia
  lightShadow: '#DD53274D' // (naranja translúcido) → Sombra clara para logo
  ,
  completedBackground: '#E6F7E6', // (verde muy claro) → Fondo para experiencias completadas
};

/** Probando paletas para temas alternativos segun mascota
const ORANGE_PALETTE = {
  bg: '#fbd8adff',
  panel: '#f1e1c8ff',
  borderDark: '#743603ff',
  borderLight: '#e0984cff',
  textDark: '#523726ff',
  textDim: '#8C684C',
  accent: '#e0984cff',
};

const GREEN_PALETTE = {
  bg: '#DDE5B6',
  panel: '#f3ebcfff',
  borderDark: '#475136',
  borderLight: '#ADC178',
  textDark: '#523726ff',
  textDim: '#8C684C',
  accent: '#ADC178',
};
*/

export const FONT_FAMILY = {
  // Fuentes pixeladas             
  titles: 'PressStart2P',  
  // Fuentes legibles
  regularText: 'Orbitron-Regular',
  boldText: 'Orbitron-SemiBold',
  highlightedText: 'Sarpanch-Black',  
  // Fuentes del sistema (siempre disponibles)
  // boringText: 'System',
};

export const FONT_SIZE = {
  Title1: 30,
  Title2: 23,
  Regular1: 20,
  Regular2: 17,
  Regular3: 14,
  Button2: 23,
  Button3: 18,
  ButtonPixel: 12,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};
