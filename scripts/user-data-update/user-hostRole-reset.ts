import { db, collection, getDocs, updateDoc, doc } from '../firebase-node.js';

async function getAllUsers() {
  const usersRef = collection(db, 'users');
  const snap = await getDocs(usersRef);
  return snap.docs.map(docSnap => ({
    id: docSnap.id,
    data: docSnap.data(),
  }));
}

async function setUserRole(userId: string) {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, { hostRole: {enabled: false} });
}

async function resetRoleForAllUsers() {
  const users = await getAllUsers();

  for (const user of users) {
    const role = user.data.hostRole || {};
    // Ignorar usuarios que ya tengan intereses seteados (no vacío)
    if (user.data.hostRole) {
      console.log(`Usuario ${user.id} ya tiene rol, se ignora.`);
      continue;
    }
    await setUserRole(user.id);
    console.log(`Rol de usuario ${user.id} seteado.`);
  }

  console.log('Reseteo de roles completado.');
}

resetRoleForAllUsers().catch(console.error);