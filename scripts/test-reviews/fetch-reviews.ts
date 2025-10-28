/**
 * Script para obtener todas las reviews de una experiencia
 * Uso: npx tsx scripts/test-reviews/fetch-reviews.ts [experienceId]
 * Si no se proporciona experienceId, se usa una al azar
 */

import { db, collection, getDocs, query, limit, doc, getDoc } from '../firebase-node.js';
import { fetchReviews, type ReviewDoc } from './reviews-node.js';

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
    data: experience.data(),
  };
}

async function getExperienceData(experienceId: string) {
  const experienceRef = doc(db, 'experiences', experienceId);
  const experienceSnap = await getDoc(experienceRef);
  
  if (!experienceSnap.exists()) {
    throw new Error(`Experiencia ${experienceId} no encontrada`);
  }
  
  return experienceSnap.data();
}

function calculateStats(reviews: ReviewDoc[]) {
  if (reviews.length === 0) {
    return { average: '0', total: 0, distribution: {} as Record<number, number> };
  }

  const total = reviews.length;
  const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
  const average = (sum / total).toFixed(2);

  // Distribución de ratings
  const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  reviews.forEach((review) => {
    distribution[review.rating]++;
  });

  return { average, total, distribution };
}

async function main() {
  try {
    let experienceId = process.argv[2];
    let experienceData: any;

    if (!experienceId) {
      console.log('🔍 No se proporcionó experienceId, buscando una al azar...');
      const experience = await getRandomExperience();
      experienceId = experience.id;
      experienceData = experience.data;
      console.log(`✅ Experiencia seleccionada: ${experienceData.title || 'Sin título'} (${experienceId})\n`);
    } else {
      console.log(`🔍 Buscando experiencia: ${experienceId}\n`);
      experienceData = await getExperienceData(experienceId);
    }

    // Mostrar información de la experiencia
    console.log('📋 Información de la Experiencia:');
    console.log('═'.repeat(80));
    console.log(`Título: ${experienceData.title || 'Sin título'}`);
    console.log(`ID: ${experienceId}`);
    console.log(`Rating (campo): ${experienceData.rating !== undefined ? experienceData.rating.toFixed(1) : 'No definido'}`);
    console.log(`ReviewsCount (campo): ${experienceData.reviewsCount || 0}`);
    console.log('═'.repeat(80));

    console.log('\n📥 Obteniendo reviews desde subcolección...');
    const reviews = await fetchReviews(experienceId);

    console.log(`\n✅ Se encontraron ${reviews.length} reviews en la subcolección\n`);

    if (reviews.length === 0) {
      console.log('💡 No hay reviews para esta experiencia aún.');
      
      // Verificar consistencia
      if (experienceData.reviewsCount > 0 || experienceData.rating !== undefined) {
        console.log('\n⚠️  INCONSISTENCIA DETECTADA:');
        console.log(`   - Campo reviewsCount: ${experienceData.reviewsCount}`);
        console.log(`   - Campo rating: ${experienceData.rating}`);
        console.log('   - Reviews encontradas: 0');
      }
      
      process.exit(0);
    }

    // Calcular estadísticas desde las reviews reales
    const stats = calculateStats(reviews);
    
    console.log('📊 Estadísticas Calculadas desde Reviews:');
    console.log(`   Rating promedio: ${stats.average}/5`);
    console.log(`   Total de reviews: ${stats.total}`);
    
    // Verificar consistencia
    console.log('\n🔍 Verificación de Consistencia:');
    const ratingMatch = Math.abs(parseFloat(stats.average) - (experienceData.rating || 0)) < 0.1;
    const countMatch = stats.total === (experienceData.reviewsCount || 0);
    
    console.log(`   Rating: ${ratingMatch ? '✅' : '❌'} (Campo: ${experienceData.rating?.toFixed(2) || 'N/A'} | Calculado: ${stats.average})`);
    console.log(`   Count:  ${countMatch ? '✅' : '❌'} (Campo: ${experienceData.reviewsCount || 0} | Calculado: ${stats.total})`);
    
    if (!ratingMatch || !countMatch) {
      console.log('\n⚠️  INCONSISTENCIA DETECTADA - Las Cloud Functions pueden estar actualizándose');
    }

    console.log('\n   Distribución:');
    for (let i = 5; i >= 1; i--) {
      const count = stats.distribution[i] || 0;
      const percentage = ((count / stats.total) * 100).toFixed(0);
      const bar = '★'.repeat(count);
      console.log(`   ${i}★: ${bar} (${count} - ${percentage}%)`);
    }

    // Mostrar todas las reviews
    console.log('\n📝 Reviews:\n');
    console.log('═'.repeat(80));
    
    reviews.forEach((review, index) => {
      console.log(`\nReview #${index + 1}`);
      console.log(`ID: ${review.id}`);
      console.log(`Usuario: ${review.userId}`);
      console.log(`Rating: ${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)} (${review.rating}/5)`);
      console.log(`Fecha: ${new Date(review.date).toLocaleString('es-AR')}`);
      
      if (review.comment) {
        console.log(`Comentario: "${review.comment}"`);
      }
      
      if (review.photos && review.photos.length > 0) {
        console.log(`Fotos (${review.photos.length}):`);
        review.photos.forEach((url, i) => {
          // Mostrar solo parte de la URL para no saturar la consola
          const shortUrl = url.length > 60 ? url.substring(0, 60) + '...' : url;
          console.log(`  ${i + 1}. ${shortUrl}`);
        });
      } else {
        console.log('Fotos: Ninguna');
      }
      
      console.log('─'.repeat(80));
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', (error as Error).message);
    console.error(error);
    process.exit(1);
  }
}

main();
