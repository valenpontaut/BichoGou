/**
 * Script para eliminar una review específica
 * Uso: npx tsx scripts/test-reviews/delete-review.ts <experienceId> <reviewId>
 * Ejemplo: npx tsx scripts/test-reviews/delete-review.ts exp123 rev456
 */

import { db, doc, getDoc } from '../firebase-node.js';
import { deleteReviewWithPhotos, type Review } from './reviews-node.js';

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length !== 2) {
    console.error('❌ Uso incorrecto');
    console.log('\nUso: npx tsx scripts/test-reviews/delete-review.ts <experienceId> <reviewId>');
    console.log('Ejemplo: npx tsx scripts/test-reviews/delete-review.ts exp123 rev456');
    process.exit(1);
  }

  const [experienceId, reviewId] = args;

  try {
    console.log('🔍 Verificando que la review existe...');
    const reviewRef = doc(db, 'experiences', experienceId, 'reviews', reviewId);
    const reviewSnap = await getDoc(reviewRef);

    if (!reviewSnap.exists()) {
      console.error(`❌ No se encontró la review con ID: ${reviewId}`);
      console.log(`   En la experiencia: ${experienceId}`);
      process.exit(1);
    }

    const data = reviewSnap.data()!; // El exists() garantiza que data no es undefined
    const reviewData: Review = {
      userId: data.userId as string,
      rating: data.rating as number,
      date: data.date as string,
      comment: data.comment as string | undefined,
      photos: data.photos as string[] | undefined,
    };

    console.log(`✅ Review encontrada:`);
    console.log(`   Usuario: ${reviewData.userId}`);
    console.log(`   Rating: ${reviewData.rating}/5`);
    console.log(`   Comentario: ${reviewData.comment || 'Sin comentario'}`);
    console.log(`   Fotos: ${reviewData.photos?.length || 0}`);

    console.log('\n🗑️  Eliminando review y sus fotos...');
    
    // Convertir a ReviewDoc
    const review = {
      id: reviewId,
      ...reviewData,
    };

    await deleteReviewWithPhotos(experienceId, review);

    console.log('\n✅ Review eliminada exitosamente!');
    console.log(`   Experience ID: ${experienceId}`);
    console.log(`   Review ID: ${reviewId}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', (error as Error).message);
    console.error(error);
    process.exit(1);
  }
}

main();
