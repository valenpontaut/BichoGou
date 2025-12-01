/**
 * Script para crear una review
 * Uso: 
 *   npx tsx scripts/test-reviews/create-review.ts [experienceId] [rating] [comment] [optional:imageFile1,imageFile2,...]
 * 
 * Ejemplos:
 *   npx tsx scripts/test-reviews/create-review.ts                    # Usa experiencia random
 *   npx tsx scripts/test-reviews/create-review.ts abc123             # Usa experiencia específica
 */

import { db, collection, getDocs, query, limit, doc, getDoc } from '../firebase-node.js';
import { createReviewWithPhotos } from './reviews-node.js';
import * as fs from 'fs';
import * as path from 'path';

async function getExperienceById(experienceId: string) {
  const experienceRef = doc(db, 'experiences', experienceId);
  const experienceSnap = await getDoc(experienceRef);
  
  if (!experienceSnap.exists()) {
    throw new Error(`No se encontró la experiencia con ID: ${experienceId}`);
  }
  
  return {
    id: experienceSnap.id,
    name: (experienceSnap.data().name as string) || 'Sin nombre',
  };
}

async function getRandomUser() {
  const usersRef = collection(db, 'users');
  const q = query(usersRef, limit(10));
  const snap = await getDocs(q);
  
  if (snap.empty) {
    throw new Error('No hay usuarios en la base de datos');
  }
  
  const users = snap.docs;
  const randomIndex = Math.floor(Math.random() * users.length);
  const user = users[randomIndex];
  
  return {
    id: user.id,
    email: (user.data().email as string) || 'Sin email',
  };
}


function randomDate(start: Date | string, end: Date | string): Date {
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  if (isNaN(s) || isNaN(e)) throw new Error('Fechas inválidas');
  const min = Math.min(s, e);
  const max = Math.max(s, e);
  const ts = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Date(ts);
}

function randomDateISO(start: Date | string, end: Date | string): string {
  return randomDate(start, end).toISOString();
}

async function main() {
  try {
    // Leer el argumento de línea de comandos
    const experienceIdArg = process.argv[2];
    const rating = Number(process.argv[3]);
    const comment = process.argv[4];
    const imageFiles = process.argv[5] ? process.argv[5].split(',') : [];
    
    let experience;
    console.log(`🔍 Buscando experiencia con ID: ${experienceIdArg}...`);
    experience = await getExperienceById(experienceIdArg);
    console.log(`✅ Experiencia encontrada: ${experience.name}`);

    console.log('\n🔍 Buscando usuario al azar...');
    const user = await getRandomUser();
    console.log(`✅ Usuario seleccionado: ${user.email} (${user.id})`);

    const date = randomDateISO('2025-10-01', '2025-12-03');

    const reviewData = {
      userId: user.id,
      rating: rating,
      date: date,
      comment: comment,
      photos: imageFiles,
    };

    const reviewId = await createReviewWithPhotos(experience.id, reviewData);
    
    console.log('\n✅ Review creada exitosamente!');
    console.log('\nDetalles:');
    console.log(`  Review ID: ${reviewId}`);
    console.log(`  Experience ID: ${experience.id}`);
    console.log(`  User ID: ${user.id}`);
    console.log(`  Rating: ${rating}/5`);
    console.log(`  Comentario: "${comment}"`);
    console.log(`  Fotos subidas: ${imageFiles.length}`);
    console.log(`  Fecha: ${reviewData.date}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', (error as Error).message);
    process.exit(1);
  }
}

main();
