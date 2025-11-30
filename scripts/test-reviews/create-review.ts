/**
 * Script para crear una review
 * Uso: 
 *   npx tsx scripts/test-reviews/create-review.ts [experienceId]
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

async function getRandomExperience() {
  const experiencesRef = collection(db, 'experiences');
  const q = query(experiencesRef, limit(10));
  const snap = await getDocs(q);
  
  if (snap.empty) {
    throw new Error('No hay experiencias en la base de datos');
  }
  
  const experiences = snap.docs;
  const randomIndex = Math.floor(Math.random() * experiences.length);
  const experience = experiences[randomIndex];
  
  return {
    id: experience.id,
    name: (experience.data().name as string) || 'Sin nombre',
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

/**
 * Obtiene fotos aleatorias de la carpeta /images
 * @param count Número de fotos a seleccionar (1-3)
 * @returns Array de rutas absolutas a las fotos
 */
function getRandomPhotos(count: number = 1): string[] {
  const imagesDir = path.join(process.cwd(), 'images');
  
  try {
    const files = fs.readdirSync(imagesDir);
    const imageFiles = files.filter((file: string) => 
      /\.(jpg|jpeg|png|gif|webp)$/i.test(file)
    );
    
    if (imageFiles.length === 0) {
      console.log('⚠️  No se encontraron imágenes en /images');
      return [];
    }
    
    // Seleccionar aleatoriamente hasta 'count' imágenes
    const selectedCount = Math.min(count, imageFiles.length);
    const shuffled = imageFiles.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, selectedCount);
    
    // Convertir a URIs file://
    return selected.map((file: string) => {
      const absolutePath = path.join(imagesDir, file);
      return `file://${absolutePath}`;
    });
  } catch (error) {
    console.log('⚠️  Error leyendo carpeta /images:', (error as Error).message);
    return [];
  }
}

async function main() {
  try {
    // Leer el argumento de línea de comandos
    const experienceIdArg = process.argv[2];
    
    let experience;
    if (experienceIdArg) {
      console.log(`🔍 Buscando experiencia con ID: ${experienceIdArg}...`);
      experience = await getExperienceById(experienceIdArg);
      console.log(`✅ Experiencia encontrada: ${experience.name}`);
    } else {
      console.log('🔍 Buscando experiencia al azar...');
      experience = await getRandomExperience();
      console.log(`✅ Experiencia seleccionada: ${experience.name} (${experience.id})`);
    }

    console.log('\n🔍 Buscando usuario al azar...');
    const user = await getRandomUser();
    console.log(`✅ Usuario seleccionado: ${user.email} (${user.id})`);

    const ratings = [1, 2, 3, 4, 5];
    const randomRating = ratings[Math.floor(Math.random() * ratings.length)];
    
    const comments = [
      'Excelente experiencia con mi mascota!',
      'Muy buena atención, lo recomiendo.',
      'Cumplió con mis expectativas.',
      'Podría mejorar algunos detalles.',
      'No fue lo que esperaba.',
      'Mi perro se divirtió mucho!',
      'El lugar está muy limpio y bien cuidado.',
      'El personal es muy amable y profesional.',
    ];
    const randomComment = comments[Math.floor(Math.random() * comments.length)];

    // Decidir aleatoriamente si incluir fotos (80% de probabilidad)
    const shouldIncludePhotos = Math.random() > 0.2;
    const photoCount = shouldIncludePhotos ? Math.floor(Math.random() * 3) + 1 : 0; // 1-3 fotos
    const photoUris = shouldIncludePhotos ? getRandomPhotos(photoCount) : [];

    console.log(`\n📝 Creando review (Rating: ${randomRating}/5)...`);
    if (photoUris.length > 0) {
      console.log(`📷 Incluyendo ${photoUris.length} foto(s):`);
      photoUris.forEach((uri, i) => {
        console.log(`   ${i + 1}. ${path.basename(uri)}`);
      });
    }

    const reviewData = {
      userId: user.id,
      rating: randomRating,
      date: new Date().toISOString(),
      comment: randomComment,
      photos: photoUris,
    };

    const reviewId = await createReviewWithPhotos(experience.id, reviewData);
    
    console.log('\n✅ Review creada exitosamente!');
    console.log('\nDetalles:');
    console.log(`  Review ID: ${reviewId}`);
    console.log(`  Experience ID: ${experience.id}`);
    console.log(`  User ID: ${user.id}`);
    console.log(`  Rating: ${randomRating}/5`);
    console.log(`  Comentario: "${randomComment}"`);
    console.log(`  Fotos subidas: ${photoUris.length}`);
    console.log(`  Fecha: ${reviewData.date}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', (error as Error).message);
    process.exit(1);
  }
}

main();
