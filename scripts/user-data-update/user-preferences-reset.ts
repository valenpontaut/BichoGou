import { db, collection, getDocs, updateDoc, doc } from '../firebase-node.js';

const defaultPreferences = {
  interests: [],
  distance: 0,
};

async function getAllUsers() {
  const usersRef = collection(db, 'users');
  const snap = await getDocs(usersRef);
  return snap.docs.map(docSnap => ({
    id: docSnap.id,
    data: docSnap.data(),
  }));
}

async function updateUserPreferences(userId: string, preferences: any) {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, { preferences });
}

async function resetPreferencesForAllUsers() {
  const users = await getAllUsers();

  for (const user of users) {
    const prefs = user.data.preferences || {};
    // Ignorar usuarios que ya tengan intereses seteados (no vacío)
    if (Array.isArray(prefs.interests) && prefs.interests.length > 0) {
      console.log(`Usuario ${user.id} ya tiene intereses, se ignora.`);
      continue;
    }
    await updateUserPreferences(user.id, defaultPreferences);
    console.log(`Preferencias de usuario ${user.id} reseteadas.`);
  }

  console.log('Reseteo de preferencias completado.');
}

resetPreferencesForAllUsers().catch(console.error);