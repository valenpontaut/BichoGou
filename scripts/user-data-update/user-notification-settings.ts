import { db, collection, getDocs, updateDoc, doc } from '../firebase-node.js';

const defaultNotifications = {
  reviews: true,
  reminders: true,
  petNecesities: true,
  inAppRecommendations: true,
};

async function getAllUsers() {
  const usersRef = collection(db, 'users');
  const snap = await getDocs(usersRef);
  return snap.docs.map(docSnap => ({
    id: docSnap.id,
    data: docSnap.data(),
  }));
}

async function updateUser(userId: string, data: any) {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, data);
}

async function updateNotificationsForAllUsers() {
  const users = await getAllUsers();

  for (const user of users) {
    const notifications = user.data.notifications || {};
    let needsUpdate = false;

    for (const key of Object.keys(defaultNotifications) as Array<keyof typeof defaultNotifications>) {
      if (typeof notifications[key] === 'undefined') {
        notifications[key] = true;
        needsUpdate = true;
      }
    }

    if (needsUpdate) {
      await updateUser(user.id, { notifications });
      console.log(`Usuario ${user.id} actualizado.`);
    }
  }

  console.log('Actualización de notificaciones completada.');
}

updateNotificationsForAllUsers().catch(console.error);