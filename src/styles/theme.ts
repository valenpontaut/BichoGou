/**
 * src/styles/theme.ts
 * * Este archivo centraliza los tokens de diseño (colores, tipografía, espaciado)
 * para asegurar consistencia en toda la aplicación BichoGou.
 */

// ==========================================
// 1. PALETA DE COLORES (COLORS)
// ==========================================
export const COLORS = {
  // Colores Primarios 
  primary: '#44B0F7',       // Botón principal
  primaryLight: '#E6F4FF',  // Fondo de selección activa (Azul muy claro)

  // Colores Neutros
  background: '#FFFFFF',    // Fondo general de la pantalla
  textPrimary: '#000000',   // Títulos y etiquetas principales
  textSecondary: '#666666', // Subtítulos y texto de ayuda
  placeholder: '#B0B0B0',   // Texto de placeholder en inputs
  border: '#E0E0E0',        // Borde inputs
  
  // Colores de Feedback
  success: '#4CAF50',
  error: '#F44336',
  warning: '#FFC107',
};

// ==========================================
// 2. FONT_SIZE
// ==========================================
export const FONT_SIZE = {
  // Títulos
  H1: 24, // Título principal 
  H2: 20, // Título de sección
  
  // Texto Principal
  T1: 18, // Texto de botón principal
  T2: 16, // Etiquetas e Inputs
  T3: 14, // Texto de cuerpo o notas
};

// ==========================================
// 3. ESPACIADO
// ==========================================
// Basado en una escala de 4 puntos (4, 8, 12, 16, 20, 24, 32, etc.)
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16, // Espaciado estándar entre elementos
  lg: 24,
  xl: 32,
  xxl: 64,
};
