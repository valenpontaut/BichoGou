import { db, doc, getDoc, setDoc, updateDoc, deleteDoc, auth } from "../lib/firebase";
import {
  updateEmail, 
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  deleteUser,
} from "firebase/auth";

export type Pet = { 
    name: string;
    type: string;
    level: number;
    xp: number;
    stats: {
      hambre: number;
      energia: number;
      diversion: number;
    }
    happiness: number,
    energy: number,
    createdAt: string,
}

export interface UserPreferences {
  interests: string[];
  maxDistance: number;
}

export interface User {
  pet?: Pet;
  name: string;
  birthDate?: Date;
  location?: string;
  notifications: {
        reviews: boolean;
        reminders: boolean;
        petNecesities: boolean;
        inAppRecommendations: boolean;
    };
  preferences: UserPreferences;
  hostRole: {
    enabled: boolean;
    dni?: string;
    phoneNumber?: string;
  }
}

export type UserDocument = User & { id: string };

export const HOST_LEVEL_REQUIRED = 15;

/**
 * Obtiene la información de un usuario desde Firestore según su ID
 * @param userId - El ID del usuario (coincide con el ID de Authentication)
 * @returns El documento del usuario o null si no existe
 */
export const getUserById = async (userId: string): Promise<UserDocument | null> => {
  try {
    const userDocRef = doc(db, "users", userId);
    const userSnap = await getDoc(userDocRef);
    
    if (userSnap.exists()) {
      const data = userSnap.data();
      
      return {
        id: userSnap.id,
        ...data,
        // Convertir Timestamp a Date si existe
        birthDate: data.birthDate?.toDate ? data.birthDate.toDate() : data.birthDate,
      } as UserDocument;
    }
    
    return null;
  } catch (error) {
    console.error("Error al obtener usuario:", error);
    throw error;
  }
};

/**
 * Crea un nuevo documento de usuario en Firestore
 * @param userId - El ID del usuario (debe coincidir con el ID de Authentication)
 * @param userData - Los datos del usuario a guardar
 */
export const newUser = (name: string, pet: Pet) => {
  return {
    name,
    pet,
    preferences: {
      interests: [],
      maxDistance: 0,
    },
    notifications: {
      reviews: true,
      reminders: true,
      petNecesities: true,
      inAppRecommendations: true,
    },
    hostRole: {enabled: false},
  } as User;
}

export const createUser = async (userId: string, userData: User): Promise<void> => {
  try {
    const userDocRef = doc(db, "users", userId);
    await setDoc(userDocRef, userData);
  } catch (error) {
    console.error("Error al crear usuario:", error);
    throw error;
  }
};

/**
 * Actualiza la información de Firestore de un usuario existente
 * @param userId - El ID del usuario
 * @param userData - Los datos de Firestore a actualizar (parcial)
 */
export const updateUser = async (userId: string, userData: Partial<User>): Promise<void> => {
  try {
    const dataToUpdate = { ...userData };
    
    const userDocRef = doc(db, "users", userId);
    await updateDoc(userDocRef, dataToUpdate);
  } catch (error) {
    console.error("Error al actualizar datos de usuario en Firestore:", error);
    throw error;
  }
};

/**
 * Actualiza el email del usuario autenticado en Firebase Authentication
 * @param newEmail - El nuevo email
 */
export const updateUserEmail = async (newEmail: string): Promise<void> => {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("No hay usuario autenticado");
  }
  
  try {
    await updateEmail(user, newEmail);
  } catch (error) {
    console.error("Error al actualizar email:", error);
    throw error;
  }
};

/**
 * Actualiza la contraseña del usuario autenticado en Firebase Authentication
 * @param newPassword - La nueva contraseña
 */
export const updateUserPassword = async (newPassword: string): Promise<void> => {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("No hay usuario autenticado");
  }
  
  try {
    await updatePassword(user, newPassword);
  } catch (error) {
    console.error("Error al actualizar contraseña:", error);
    throw error;
  }
};

/**
 * Reautentica al usuario con su contraseña actual
 * Necesario antes de operaciones sensibles como cambiar email o contraseña
 * @param currentPassword - La contraseña actual del usuario
 */
export const reauthenticateUser = async (currentPassword: string): Promise<void> => {
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error("No hay usuario autenticado");
  }
  
  try {
    const credential = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, credential);
  } catch (error) {
    console.error("Error al reautenticar usuario:", error);
    throw error;
  }
};

/**
 * Cambia la contraseña del usuario después de reautenticarlo
 * @param currentPassword - Contraseña actual
 * @param newPassword - Nueva contraseña
 */
export const changePassword = async (currentPassword: string, newPassword: string): Promise<void> => {
  await reauthenticateUser(currentPassword);
  await updateUserPassword(newPassword);
};


/**
 * Obtiene el Pet asociado a un usuario
 * @param userId - El ID del usuario
 * @returns El Pet del usuario o undefined si no tiene
 */
export const getUserPet = async (userId: string): Promise<Pet | undefined> => {
  const user = await getUserById(userId);
  return user?.pet;
};

/**
 * Obtiene el usuario completo combinando datos de Authentication y Firestore
 * @returns El usuario unificado o null si no hay usuario autenticado
 */
export const getCurrentUser = async (): Promise<User | null> => {
  const authUser = auth.currentUser;
  
  if (!authUser) {
    return null;
  }
  
  return await getUserById(authUser.uid);
};

/**
 * Elimina la cuenta del usuario (Authentication y datos de Firestore)
 * Requiere reautenticación previa
 * @param currentPassword - Contraseña actual para reautenticación
 */
export const deleteUserAccount = async (currentPassword: string): Promise<void> => {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("No hay usuario autenticado");
  }

  try {
    // Reautenticar usuario antes de eliminación
    await reauthenticateUser(currentPassword);
    
    // Eliminar documento de Firestore
    const userDocRef = doc(db, "users", user.uid);
    await deleteDoc(userDocRef);
    
    // Eliminar usuario de Authentication
    await deleteUser(user);
  } catch (error) {
    console.error("Error al eliminar cuenta:", error);
    throw error;
  }
};

