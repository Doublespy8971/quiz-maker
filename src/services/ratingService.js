import { doc, getDoc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

export function buildRatingId(quizId, userId) {
    return `${quizId}_${userId}`;
}

export async function getUserRatingForQuiz(quizId, userId) {
    const ratingRef = doc(db, 'ratings', buildRatingId(quizId, userId));
    const snap = await getDoc(ratingRef);
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() };
}

export async function submitQuizRating({ quizId, userId, score }) {
    const numericScore = Number(score);
    if (!Number.isInteger(numericScore) || numericScore < 1 || numericScore > 5) {
        throw new Error('Rating must be a whole number between 1 and 5.');
    }

    const quizRef = doc(db, 'quizzes', quizId);
    const ratingRef = doc(db, 'ratings', buildRatingId(quizId, userId));

    return runTransaction(db, async (transaction) => {
        const [quizSnap, ratingSnap] = await Promise.all([
            transaction.get(quizRef),
            transaction.get(ratingRef),
        ]);

        if (!quizSnap.exists()) {
            throw new Error('This quiz no longer exists.');
        }

        const quizData = quizSnap.data();
        if (quizData.authorId === userId) {
            throw new Error('You cannot rate your own quiz.');
        }

        const oldSum = Number(quizData.ratingSum || 0);
        const oldCount = Number(quizData.ratingCount || 0);

        let nextSum = oldSum;
        let nextCount = oldCount;
        let updatedExisting = false;

        if (ratingSnap.exists()) {
            const prevScore = Number(ratingSnap.data().score || 0);
            updatedExisting = true;

            if (prevScore === numericScore) {
                return {
                    ratingSum: oldSum,
                    ratingCount: oldCount,
                    averageRating: Number(quizData.averageRating || 0),
                    userScore: numericScore,
                    updatedExisting: true,
                };
            }

            nextSum = oldSum - prevScore + numericScore;
            nextCount = oldCount;

            transaction.update(ratingRef, {
                score: numericScore,
                updatedAt: serverTimestamp(),
            });
        } else {
            nextSum = oldSum + numericScore;
            nextCount = oldCount + 1;

            transaction.set(ratingRef, {
                quizId,
                userId,
                quizAuthorId: quizData.authorId,
                score: numericScore,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });
        }

        const nextAvg = Math.round((nextSum / nextCount) * 100) / 100;

        transaction.update(quizRef, {
            ratingSum: nextSum,
            ratingCount: nextCount,
            averageRating: nextAvg,
        });

        return {
            ratingSum: nextSum,
            ratingCount: nextCount,
            averageRating: nextAvg,
            userScore: numericScore,
            updatedExisting,
        };
    });
}