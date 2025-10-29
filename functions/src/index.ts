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
