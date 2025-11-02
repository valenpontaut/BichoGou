// styles/theme.ts
export const COLORS = {
  mainBackground: '#f7edd0ff', //  (crema/beige) → Fondo principal o áreas especiales
  secondaryBackground: '#BADAED', // (azul claro) → Fondos secundarios, cards, secciones alternas
  writingBackground: '#def0faff', // (azul mas claro) → Fondos escribibles
  primary: '#609BD6', // (azul medio) → Botones primarios, headers, elementos principales
  border:'#365574',
  mainText: '#365574', // (azul oscuro) → Textos principales, navegación, footer
  highlights: '#EBB746', // (amarillo dorado) → Highlights, badges, notificaciones
  text: '#2A3240', // (gris oscuro) → Textos secundarios, descripciones
  greyText:'#b9b9b9ff',
  alert: '#dd5327', // (rojo) → Mensajes de error, alertas
  shadow: '#365574', // Sombra de tarjetas
  lightShadow: '#DD53274D' // (naranja translúcido) → Sombra clara para logo
};

export const FONT_FAMILY = {
  // Fuentes pixeladas             
  titles: 'PressStart2P',  
  // Fuentes legibles
  regularText: 'Sarpanch-Regular',
  boldText: 'Sarpanch-Bold',
  highlightedText: 'Sarpanch-Black',  
  // Fuentes del sistema (siempre disponibles)
  // boringText: 'System',
};

export const FONT_SIZE = {
  Title1: 35,
  Title2: 27,
  Regular1: 23,
  Regular2: 18,
  Regular3: 15,
  Button2: 23,
  Button3: 18
};

export const SPACING = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};
