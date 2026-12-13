import {
    collection,
    doc,
    getDoc,
    getDocs,
    increment,
    limit,
    orderBy,
    query,
    serverTimestamp,
    startAfter,
    where,
    writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { FEED_PAGE_SIZE, SORT_OPTIONS } from '../utils/constants';
import { normalizeCourseCode, normalizeTag } from '../utils/tags';

function getSortField(sortId) {
    const found = SORT_OPTIONS.find((item) => item.id === sortId);
    return found ? found.field : 'createdAt';
}

export async function fetchQuizzesPage({
    sortBy = 'newest',
    filterType = 'all',
    filterValue = '',
    lastDoc = null,
    pageSize = FEED_PAGE_SIZE,
} = {}) {
    const constraints = [];
    const trimmedValue = (filterValue || '').trim();

    if (filterType === 'major' && trimmedValue) {
        constraints.push(where('major', '==', trimmedValue));
    } else if (filterType === 'courseCode' && trimmedValue) {
        constraints.push(where('courseCode', '==', normalizeCourseCode(trimmedValue)));
    } else if (filterType === 'tag' && trimmedValue) {
        constraints.push(where('tags', 'array-contains', normalizeTag(trimmedValue)));
    }

    constraints.push(orderBy(getSortField(sortBy), 'desc'));

    if (lastDoc) {
        constraints.push(startAfter(lastDoc));
    }

    constraints.push(limit(pageSize));

    const q = query(collection(db, 'quizzes'), ...constraints);
    const snapshot = await getDocs(q);

    const items = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
    }));

    const nextLastDoc =
        snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null;

    return {
        items,
        lastDoc: nextLastDoc,
        hasMore: snapshot.docs.length === pageSize,
    };
}

export async function fetchQuizById(quizId) {
    const snap = await getDoc(doc(db, 'quizzes', quizId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() };
}

export async function recordQuizAttempt({
    quizId,
    quizTitle,
    userId,
    score,
    totalQuestions,
    percentage,
}) {
    const batch = writeBatch(db);
    const attemptRef = doc(collection(db, 'attempts'));
    const quizRef = doc(db, 'quizzes', quizId);

    batch.set(attemptRef, {
        quizId,
        quizTitle,
        userId,
        score,
        totalQuestions,
        percentage,
        completedAt: serverTimestamp(),
    });

    batch.update(quizRef, {
        attemptCount: increment(1),
    });

    await batch.commit();
    return attemptRef.id;
}