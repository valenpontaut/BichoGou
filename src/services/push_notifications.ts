import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { db, doc, setDoc, arrayUnion } from '../lib/firebase';

// Configurar cómo se muestran las notificaciones cuando la app está abierta
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Registrar el dispositivo para notificaciones push
 * Esto se llama UNA SOLA VEZ después del login exitoso
 */
export async function registerForPushNotifications(userId: string | undefined) {
  if (!userId) {
    console.log('No hay userId, no se puede registrar');
    return null;
  }

  // Solo funciona en dispositivos físicos
  if (!Device.isDevice) {
    console.log('Las push notifications no funcionan en simulador');
    return null;
  }

  try {
    // 1. Pedir permisos (solo pregunta la primera vez)
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.log('No se otorgaron permisos de notificaciones');
      return null;
    }

    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID,
    });
    const token = tokenData.data;

    console.log('Token obtenido:', token);

    // 4. Guardar el token en Firestore
    const userRef = doc(db, 'users', userId);
    await setDoc(userRef, {
      fcmTokens: arrayUnion(token),
      lastTokenUpdate: new Date(),
    }, { merge: true });

    console.log('Token guardado en Firestore');
    
    return token;
  } catch (error) {
    console.error('Error registrando notificaciones:', error);
    return null;
  }
}

export async function removeUserToken(userId: string, token: string) {
  if (!userId || !token) return;
  
  try {
    const userRef = doc(db, 'users', userId);
    const { arrayRemove } = await import('firebase/firestore');
    
    await setDoc(userRef, {
      fcmTokens: arrayRemove(token),
    }, { merge: true });
    
    console.log('🗑️ Token removido de Firestore');
  } catch (error) {
    console.error('Error removiendo token:', error);
  }
}