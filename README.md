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

### Entorno y configuración

```bash
# 1. Crear tu .env desde el ejemplo:
cp .env.example .env

# 2. Completar los valores en .env

# 3. Reiniciar Metro para que tome cambios:
npm start -- --clear 
```

### Firebase
```bash
# Loguearse a Firebase con el mail asociado al proyecto
npx firebase login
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

### **Arquitectura por Dominio**

```
src/
├── shared/                    # Utilidades y componentes compartidos
│   ├── components/           # Componentes reutilizables
│   │   ├── Button.tsx       # Botón genérico
│   │   └── index.ts         # Exports centralizados
│   ├── hooks/               # Hooks compartidos (futuro)
│   ├── utils/               # Utilidades generales (futuro)
│   ├── types/               # Tipos globales (futuro)
│   ├── services/            # Servicios compartidos (futuro)
│   │   └── api/            # Configuración base de API
│   └── index.ts             # Exports centralizados
├── features/                # Funcionalidades por dominio
│   ├── camera/             # Funcionalidad de cámara
│   │   ├── components/     # CameraView, ImagePicker, PostCreator
│   │   ├── hooks/          # Hooks específicos de cámara (futuro)
│   │   ├── services/       # API calls de cámara (futuro)
│   │   ├── types/          # Tipos específicos (futuro)
│   │   └── index.ts        # Exports centralizados
│   ├── pet/                # Sistema de mascota virtual
│   │   ├── components/     # Pet, PetVisual
│   │   ├── hooks/          # usePetState
│   │   ├── services/       # Servicios de mascota (futuro)
│   │   ├── types/          # pet.types.ts
│   │   └── index.ts        # Exports centralizados
│   ├── posts/              # Funcionalidad de posts (futuro)
│   │   ├── components/     # PostList, PostItem
│   │   ├── hooks/          # usePosts, useCreatePost
│   │   ├── services/       # API calls de posts
│   │   └── types/          # post.types.ts
│   ├── auth/               # Autenticación (futuro)
│   │   ├── components/     # LoginForm, SignupForm
│   │   ├── hooks/          # useAuth, useLogin
│   │   ├── services/       # API calls de auth
│   │   └── types/          # auth.types.ts
│   └── index.ts            # Exports centralizados
├── navigation/             # Configuración de navegación
│   └── TabNavigator.tsx    # Navegación personalizada
└── screens/                # Pantallas de la aplicación
    ├── HomeScreen.tsx      # Pantalla principal
    ├── PetScreen.tsx       # Pantalla de mascota
    └── index.ts            # Exports centralizados
```

### **Principios de la Arquitectura**

- **🔧 Shared:** Componentes, hooks, utilidades y servicios que se usan en múltiples features
- **🎯 Features:** Cada funcionalidad es un dominio autocontenido con sus propios componentes, hooks, servicios y tipos
- **📱 Screens:** Pantallas que componen la aplicación usando features
- **🧭 Navigation:** Configuración centralizada de navegación

### **Ventajas**

- ✅ **Escalable:** Fácil agregar nuevas funcionalidades
- ✅ **Mantenible:** Cada feature es independiente
- ✅ **Colaborativo:** Diferentes desarrolladores pueden trabajar en diferentes features
- ✅ **Testeable:** Cada feature puede ser testeada independientemente
- ✅ **Reutilizable:** Componentes compartidos claramente identificados

### **Próximas Funcionalidades**

- **Posts:** Sistema completo de publicaciones con backend
- **Auth:** Autenticación de usuarios
- **Storage:** Persistencia local de datos
- **API:** Comunicación con backend
