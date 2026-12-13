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
    updateDoc,
    where,
    writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { FEED_PAGE_SIZE, SORT_OPTIONS } from '../utils/constants';
import {
    normalizeCourseCode,
    normalizeTag,
    normalizeTagsList,
} from '../utils/tags';

function getSortField(sortId) {
    const found = SORT_OPTIONS.find((item) => item.id === sortId);
    return found ? found.field : 'createdAt';
}

function sanitizeQuestions(questions) {
    return questions.map((q, index) => ({
        id: q.id || `q_${Date.now()}_${index}`,
        prompt: (q.prompt || '').trim(),
        options: (q.options || []).map((opt) => (opt || '').trim()),
        correctIndex: Number(q.correctIndex),
    }));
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
        constraints.push(
            where('courseCode', '==', normalizeCourseCode(trimmedValue))
        );
    } else if (filterType === 'tag' && trimmedValue) {
        constraints.push(
            where('tags', 'array-contains', normalizeTag(trimmedValue))
        );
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

export async function fetchUserQuizzes(userId) {
    const q = query(
        collection(db, 'quizzes'),
        where('authorId', '==', userId),
        orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
    }));
}

export async function fetchUserAttempts(userId) {
    const q = query(
        collection(db, 'attempts'),
        where('userId', '==', userId),
        orderBy('completedAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
    }));
}

export async function createQuiz({
    authorId,
    authorName,
    title,
    description = '',
    major,
    courseCode,
    tags = [],
    questions = [],
    isAiAssisted = false,
}) {
    const cleanQuestions = sanitizeQuestions(questions);
    const cleanTags = normalizeTagsList(tags, 5);
    const cleanCourse = normalizeCourseCode(courseCode);

    const quizRef = doc(collection(db, 'quizzes'));
    const userRef = doc(db, 'users', authorId);

    const batch = writeBatch(db);

    batch.set(quizRef, {
        title: title.trim(),
        description: description.trim(),
        authorId,
        authorName: (authorName || 'Anonymous').trim(),
        major: major.trim(),
        courseCode: cleanCourse,
        tags: cleanTags,
        questions: cleanQuestions,
        questionCount: cleanQuestions.length,
        ratingSum: 0,
        ratingCount: 0,
        averageRating: 0,
        attemptCount: 0,
        isAiAssisted: Boolean(isAiAssisted),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });

    batch.update(userRef, {
        quizzesCreatedCount: increment(1),
    });

    await batch.commit();
    return quizRef.id;
}

export async function updateQuiz(
    quizId,
    {
        title,
        description = '',
        major,
        courseCode,
        tags = [],
        questions = [],
        isAiAssisted = false,
    }
) {
    const cleanQuestions = sanitizeQuestions(questions);
    const cleanTags = normalizeTagsList(tags, 5);
    const cleanCourse = normalizeCourseCode(courseCode);

    await updateDoc(doc(db, 'quizzes', quizId), {
        title: title.trim(),
        description: description.trim(),
        major: major.trim(),
        courseCode: cleanCourse,
        tags: cleanTags,
        questions: cleanQuestions,
        questionCount: cleanQuestions.length,
        isAiAssisted: Boolean(isAiAssisted),
        updatedAt: serverTimestamp(),
    });
}

export async function deleteQuiz(quizId, authorId) {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'quizzes', quizId));

    if (authorId) {
        const userRef = doc(db, 'users', authorId);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
            const currentCount = Number(userSnap.data().quizzesCreatedCount || 0);
            batch.update(userRef, {
                quizzesCreatedCount: Math.max(0, currentCount - 1),
            });
        }
    }

    await batch.commit();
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