import * as functions from "firebase-functions/v1";
import * as admin from "firebase-admin";
import {Expo, ExpoPushMessage, ExpoPushErrorTicket} from "expo-server-sdk";

admin.initializeApp();
const db = admin.firestore();
const expo = new Expo();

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
    const {experienceId, reviewId} = context.params;
    const review = snap.data() || {};

    const expRef = db.collection("experiences").doc(experienceId);
    const expSnap = await expRef.get();
    if (!expSnap.exists) return null;

    const exp = expSnap.data();
    const ownerId: string | undefined = exp?.userId;
    const experienceTitle: string = exp?.title ?? "Tu experiencia";

    const reviewerId: string | undefined = review.userId || review.authorId;
    if (!ownerId || ownerId === reviewerId) return null;

    const ownerSnap = await db.collection("users").doc(ownerId).get();
    if (!ownerSnap.exists) return null;

    const owner = ownerSnap.data() || {};
    
    // Verificar si el usuario tiene notificaciones habilitadas
    const notifications = owner.notifications || {};
    if (!notifications.enabled || !notifications.reviews) {
      console.log(`Usuario ${ownerId} tiene notificaciones de reviews deshabilitadas`);
      return null;
    }

    const tokens: string[] = Array.isArray(owner.expoPushTokens) ?
      owner.expoPushTokens :
      [];

    const validTokens = tokens.filter((t) => Expo.isExpoPushToken(t));
    if (validTokens.length === 0) {
      console.log("No hay Expo tokens para el dueño");
      return null;
    }

    let reviewerName = "Alguien";
    if (reviewerId) {
      const rSnap = await db.collection("users").doc(reviewerId).get();
      const r = rSnap.data() || {};
      reviewerName = r.displayName || r.name || reviewerName;
    }

    const ratingStar =
      typeof review.rating === "number" ? `${review.rating}★` : "";
    const shortComment =
      typeof review.comment === "string" && review.comment.trim() ?
        `: "${String(review.comment).slice(0, 80)}..."` :
        "";

    const title = "¡Nueva reseña en tu experiencia!";
    const body = `${reviewerName} calificó "${experienceTitle}" 
    ${ratingStar}${shortComment}`;

    const messages = validTokens.map((to) => ({
      to,
      sound: "default",
      title,
      body,
      data: {
        type: "new_review",
        experienceId,
        reviewId,
        rating: review.rating != null ? String(review.rating) : "",
      },
    }));

    try {
      const expoMessages: ExpoPushMessage[] = messages.map((m) => ({
        ...m,
        channelId: "reviews",
        sound: "default",
      }));

      const chunks = expo.chunkPushNotifications(expoMessages);

      const idToToken = new Map<string, string>();
      const tokensToRemove: string[] = [];

      let sentCount = 0;
      let offset = 0;

      for (const chunk of chunks) {
        const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
        sentCount += ticketChunk.length;

        for (let i = 0; i < ticketChunk.length; i++) {
          const ticket = ticketChunk[i];
          const tok = validTokens[offset + i];

          if (ticket.status === "ok" && ticket.id) {
            idToToken.set(ticket.id, tok);
          } else {
            const err = ticket as ExpoPushErrorTicket;
            const code = err.details?.error;
            if (code === "DeviceNotRegistered") {
              tokensToRemove.push(tok);
            } else {
              console.warn("Expo ticket error:", ticket);
            }
          }
        }

        offset += ticketChunk.length;
      }

      console.log(`Enviadas ${sentCount} notificaciones de reviews`);

      if (tokensToRemove.length) {
        await ownerSnap.ref.update({
          expoPushTokens: admin.firestore
            .FieldValue.arrayRemove(...tokensToRemove),
        });
      }

      const receiptIds = Array.from(idToToken.keys());
      if (receiptIds.length) {
        const receiptIdChunks = expo
          .chunkPushNotificationReceiptIds(receiptIds);

        for (const chunk of receiptIdChunks) {
          const receipts = await expo.getPushNotificationReceiptsAsync(chunk);
          for (const [id, receipt] of Object.entries(receipts)) {
            if (receipt.status === "error") {
              const code = (receipt).details?.error;
              if (code === "DeviceNotRegistered") {
                const badToken = idToToken.get(id);
                if (badToken) {
                  await ownerSnap.ref.update({
                    expoPushTokens: admin
                      .firestore.FieldValue.arrayRemove(badToken),
                  });
                }
              } else {
                console.warn("Expo receipt error:", id, receipt);
              }
            }
          }
        }
      }
    } catch (err) {
      console.error("Error enviando notificaciones Expo:", err);
    }

    return null;
  });