# BichoGou

[![codecov](https://codecov.io/gh/bichogou/bichogou/branch/main/graph/badge.svg)](https://codecov.io/gh/bichogou/bichogou)
[![Build Status](https://github.com/bichogou/bichogou/workflows/CI/badge.svg)](https://github.com/bichogou/bichogou/actions)

Una aplicación móvil para mascotas desarrollada con Expo React Native.

## 🚀 Características

- **Expo React Native** con TypeScript
- **Mascota Virtual Interactiva** con animaciones y gestos
- **Cámara Integrada** para tomar fotos de mascotas
- **Creación de Publicaciones** con imágenes y descripciones
- **Componentes Reutilizables** con TypeScript
- **EAS Build** para generar APKs de producción

## 📦 Instalación

### Prerrequisitos

- **Node.js v20.19.2** (recomendado usar nvm)
- **nvm** (Node Version Manager)

#### Instalar nvm

Si no tienes nvm instalado, puedes instalarlo con:

```bash
# macOS/Linux
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# O usando Homebrew (macOS)
brew install nvm
```

Después de instalar nvm, reinicia tu terminal o ejecuta:
```bash
source ~/.bashrc  # o ~/.zshrc según tu shell
```

### Instalar dependencias

```bash
# Usar la versión de Node.js especificada en .nvmrc
nvm use

# Instalar dependencias
npm install
```

## 🛠️ Scripts Disponibles

### Desarrollo
```bash
# Iniciar la aplicación
npm start

# Iniciar en Android
npm run android

# Iniciar en iOS
npm run ios

```


### Builds de Producción
```bash
# Generar APK para Android
npm run build:android

# Generar APK de producción
npm run build:android:production

# Build local (requiere Android Studio)
npm run build:local
```

## 📱 Uso de la Aplicación

1. Ejecuta `npm start`
2. Abre la aplicación en tu dispositivo/emulador

## 🏗️ Estructura del Proyecto

```
src/
├── components/           # Componentes reutilizables
│   ├── Button.tsx       # Componente de ejemplo
│   └── Camera/          # Componentes de cámara
│       ├── CameraView.tsx    # Vista completa de cámara
│       ├── ImagePicker.tsx   # Selector de imágenes
│       └── PostCreator.tsx   # Creador de publicaciones
├── pet/                 # Sistema de mascota virtual
│   ├── components/      # Componentes de mascota
│   ├── hooks/          # Hooks personalizados
│   └── types/          # Tipos TypeScript
└── ...
```
