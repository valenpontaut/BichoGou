import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { db, doc, setDoc, arrayUnion } from '../lib/firebase';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerForPushNotifications(userId: string | undefined) {
  if (!userId) {
    console.log('No hay userId, no se puede registrar');
    return null;
  }

  if (!Device.isDevice) {
    console.log('Las push notifications no funcionan en simulador');
    return null;
  }

  try {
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

    const userRef = doc(db, 'users', userId);
    await setDoc(userRef, {
      expoPushTokens: arrayUnion(token),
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
      expoPushTokens: arrayRemove(token),
    }, { merge: true });
    
    console.log('🗑️ Token removido de Firestore');
  } catch (error) {
    console.error('Error removiendo token:', error);
  }
}