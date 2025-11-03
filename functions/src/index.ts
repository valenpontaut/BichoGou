import * as functions from "firebase-functions/v1";
import * as admin from "firebase-admin";

admin.initializeApp();
const db = admin.firestore();

export const updateExperienceRatingOnCreate = functions.firestore
  .document("experiences/{experienceId}/reviews/{reviewId}")
  .onCreate(async (snap, context) => {
    const experienceId = context.params.experienceId;
    const newReview = snap.data();
    const experienceRef = db.collection("experiences").doc(experienceId);

    const experienceDoc = await experienceRef.get();
    const experience = experienceDoc.data();

    const currentRating = experience?.rating || 0;
    const currentCount = experience?.reviewsCount || 0;

    const totalRating = currentRating * currentCount;
    const newTotalRating = totalRating + newReview.rating;
    const newCount = currentCount + 1;
    const newRating = newTotalRating / newCount;

    await experienceRef.update({
      rating: Math.round(newRating * 10) / 10,
      reviewsCount: newCount,
    });

    return null;
  });

export const updateExperienceRatingOnDelete = functions.firestore
  .document("experiences/{experienceId}/reviews/{reviewId}")
  .onDelete(async (snap, context) => {
    const experienceId = context.params.experienceId;
    const deletedReview = snap.data();
    const experienceRef = db.collection("experiences").doc(experienceId);

    const experienceDoc = await experienceRef.get();
    const experience = experienceDoc.data();

    const currentRating = experience?.rating || 0;
    const currentCount = experience?.reviewsCount || 0;
    const newCount = currentCount - 1;

    if (newCount === 0) {
      await experienceRef.update({
        rating: admin.firestore.FieldValue.delete(),
        reviewsCount: 0,
      });
    } else {
      const totalRating = currentRating * currentCount;
      const newTotalRating = totalRating - deletedReview.rating;
      const newRating = newTotalRating / newCount;

      await experienceRef.update({
        rating: Math.round(newRating * 10) / 10,
        reviewsCount: newCount,
      });
    }

    return null;
  });
  
  export const notifyNewReview = functions.firestore
    .document("experiences/{experienceId}/reviews/{reviewId}")
    .onCreate(async (snap, context) => {
      const { experienceId, reviewId } = context.params;
      const review = snap.data() || {};
      
      const experienceRef = db.collection("experiences").doc(experienceId);
      const experienceSnap = await experienceRef.get();
      if (!experienceSnap.exists) return null;
      
      const experience = experienceSnap.data() as any;
      const ownerId = experience?.userId;
      const experienceTitle: string = (experience?.title ?? "Tu experiencia") as string;
      const reviewerId = review.userId;
  
      if (ownerId === reviewerId) {
        console.log("El dueño se reseñó a sí mismo, no se envía notificación");
        return null;
      }
  
      const ownerUserRef = db.collection("users").doc(ownerId);
      const ownerUserSnap = await ownerUserRef.get();
      
      if (!ownerUserSnap.exists) {
        console.log("Usuario dueño no encontrado");
        return null;
      }
      
      const ownerUser = ownerUserSnap.data() || {};
      let tokens: string[] = [];
      const fcmField = ownerUser.fcmTokens;
  
      if (Array.isArray(fcmField)) {
        tokens = fcmField.filter(Boolean);
      } else if (fcmField && typeof fcmField === "object") {
        tokens = Object.keys(fcmField).filter(Boolean);
      }
  
      if (tokens.length === 0) {
        console.log("No hay tokens FCM para el usuario");
        return null;
      }
  
      let reviewerName = "Alguien";
      if (reviewerId) {
        const reviewerSnap = await db.collection("users").doc(reviewerId).get();
        const reviewer = reviewerSnap.data() || {};
        reviewerName = reviewer.displayName || reviewer.name || reviewerName;
      }
  
      const ratingStar = typeof review.rating === "number" ? `${review.rating}★` : "";
      const shortComment =
        typeof review.comment === "string" && review.comment.trim()
          ? `: "${String(review.comment).slice(0, 80)}..."`
          : "";
  
      const title = "¡Nueva reseña en tu experiencia!";
      const body = `${reviewerName} calificó "${experienceTitle}" ${ratingStar}${shortComment}`;
  
      const message: admin.messaging.MulticastMessage = {
        tokens,
        notification: { 
          title, 
          body 
        },
        data: {
          type: "new_review",
          experienceId,
          reviewId,
          rating: review.rating != null ? String(review.rating) : "",
          click_action: "FLUTTER_NOTIFICATION_CLICK", // Para Flutter/RN
        },
        android: {
          priority: "high",
          notification: {
            channelId: "reviews",
            sound: "default",
            clickAction: "FLUTTER_NOTIFICATION_CLICK",
          },
        },
        apns: {
          headers: { "apns-priority": "10" },
          payload: { 
            aps: { 
              sound: "default", 
              category: "NEW_REVIEW",
              badge: 1,
            } 
          },
        },
      };
  
      try {
        const resp = await admin.messaging().sendEachForMulticast(message);
        
        console.log(`Enviadas ${resp.successCount} notificaciones de ${tokens.length}`);
  
        const tokensToRemove = resp.responses
          .map((r, idx) =>
            !r.success &&
            (r.error?.code === "messaging/invalid-registration-token" ||
              r.error?.code === "messaging/registration-token-not-registered")
              ? tokens[idx]
              : null
          )
          .filter(Boolean) as string[];
  
        if (tokensToRemove.length > 0) {
          console.log(`Limpiando ${tokensToRemove.length} tokens inválidos`);
          
          await ownerUserRef.update({
            fcmTokens: admin.firestore.FieldValue.arrayRemove(...tokensToRemove),
          });
        }
      } catch (error) {
        console.error("Error enviando notificaciones:", error);
      }
  
      return null;
    });

