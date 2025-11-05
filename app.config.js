export default {
  expo: {
    name: 'BichoGou',
    slug: 'bichogou',
    owner: 'bichogou',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/bichogou.png',
    userInterfaceStyle: 'light',
    newArchEnabled: true,
    splash: {
      image: './assets/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff'
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.bichogou.mobile',
      infoPlist: {
        NSCameraUsageDescription: 'Esta app necesita acceso a la cámara para tomar fotos de mascotas.',
        NSMicrophoneUsageDescription: 'Esta app necesita acceso al micrófono para grabar videos.',
        NSPhotoLibraryUsageDescription: 'Esta app necesita acceso a la galería para seleccionar fotos.',
      },
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/bichogou.png',
        backgroundColor: '#ffffff'
      },
      edgeToEdgeEnabled: true,
      navigationBar: {
        visible: 'sticky-immersive',
        barStyle: 'light-content',
        backgroundColor: '#000000'
      },
      predictiveBackGestureEnabled: false,
      versionCode: 1,
      permissions: [
        'android.permission.CAMERA',
        'android.permission.RECORD_AUDIO',
        'android.permission.WRITE_EXTERNAL_STORAGE',
        'android.permission.READ_EXTERNAL_STORAGE',
      ],
      googleServicesFile: "./google-services.json",
      package: "com.bichogou.gdsi"
    },
    web: {
      favicon: './assets/favicon.png'
    },
    extra: {
      eas: {
        projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID
      }
    },
    plugins: [
      "expo-asset",
      [
        "expo-notifications",
        {
          "icon": "./assets/bichogou.png"
        }
      ]
    ],
  },
};
