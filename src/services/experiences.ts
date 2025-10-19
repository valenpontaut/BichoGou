import { db } from '../../FirebaseConfig';
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, query, where } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const experiencesCollection = collection(db, 'experiences');

export type ExperienceDoc = {
    id: string;
    title: string;
    description: string;
    date: string;
    userId: string;
}

export const fetchExperiences = async () => {
    const q = query(experiencesCollection);
    const data = await getDocs(q);
    const experiences: ExperienceDoc[] = data.docs.map(d => d.data() as ExperienceDoc);
    return experiences;
};

export const addExperience = async (experience: ExperienceDoc) => {
    if (experiencesCollection != null) {
        console.log('experiencesCollection is valid:', experiencesCollection);
    }
    console.log('addExperience - preparing to write to Firestore');
    // Helper to wrap addDoc with a timeout so we can detect hangs
    const addDocWithTimeout = (col: any, data: any, ms = 10000) => {
        return new Promise<any>(async (resolve, reject) => {
            const timer = setTimeout(() => {
                reject(new Error(`addDoc timeout after ${ms}ms`));
            }, ms);
            try {
                const docRef = await addDoc(col, data);
                clearTimeout(timer);
                resolve(docRef);
            } catch (e) {
                clearTimeout(timer);
                reject(e);
            }
        });
    };

    try {
        console.log('addExperience - calling addDoc (with timeout)');
        const docRef = await addDocWithTimeout(experiencesCollection, { ...experience }, 10000);
        console.log('addExperience successful, doc id:', docRef.id);
        return docRef;
    } catch (error: any) {
        console.error('addExperience failed:', {
            name: error?.name,
            message: error?.message,
            stack: error?.stack,
        });
        // Surface a clearer message if it was a timeout
        if (error?.message && error.message.includes('timeout')) {
            console.error('addExperience - operation timed out. This likely indicates a transport/network issue (WebChannel)');
        }
        throw error;
    }
};

export const updateExperience = async (id: string, experience: ExperienceDoc) => {
    const experienceDoc = doc(db, 'experiences', id);
    await updateDoc(experienceDoc, { ...experience });
    fetchExperiences();
};

export const deleteExperience = async (id: string) => {
    const experienceDoc = doc(db, 'experiences', id);
    await deleteDoc(experienceDoc);
    fetchExperiences();
};