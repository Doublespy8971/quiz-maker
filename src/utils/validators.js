const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
    const trimmed = (email || '').trim();
    if (!trimmed) return 'Email is required.';
    if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address.';
    return null;
}

export function validatePassword(password) {
    if (!password) return 'Password is required.';
    if (password.length < 6) {
        return 'Password must be at least 6 characters.';
    }
    return null;
}

export function validateDisplayName(name) {
    const trimmed = (name || '').trim();
    if (!trimmed) return 'Display name is required.';
    if (trimmed.length < 2) {
        return 'Display name must be at least 2 characters.';
    }
    if (trimmed.length > 40) {
        return 'Display name must be 40 characters or fewer.';
    }
    return null;
}

export function validateLoginForm({ email, password }) {
    const errors = {};
    const emailError = validateEmail(email);
    if (emailError) errors.email = emailError;

    if (!password) {
        errors.password = 'Password is required.';
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    };
}

export function validateSignUpForm({
    displayName,
    email,
    password,
    confirmPassword,
}) {
    const errors = {};

    const nameError = validateDisplayName(displayName);
    if (nameError) errors.displayName = nameError;

    const emailError = validateEmail(email);
    if (emailError) errors.email = emailError;

    const passwordError = validatePassword(password);
    if (passwordError) errors.password = passwordError;

    if (confirmPassword !== password) {
        errors.confirmPassword = 'Passwords do not match.';
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    };
}

export function validateQuizForm({
    title,
    major,
    courseCode,
    tags,
    questions,
}) {
    const errors = {};
    const questionErrors = {};

    const cleanTitle = (title || '').trim();
    if (!cleanTitle) {
        errors.title = 'Quiz title is required.';
    } else if (cleanTitle.length < 3) {
        errors.title = 'Title must be at least 3 characters.';
    } else if (cleanTitle.length > 100) {
        errors.title = 'Title must be 100 characters or fewer.';
    }

    if (!(major || '').trim()) {
        errors.major = 'Subject major is required.';
    }

    if (!(courseCode || '').trim()) {
        errors.courseCode = 'Course code is required (e.g. CSC303).';
    }

    if (Array.isArray(tags) && tags.length > 5) {
        errors.tags = 'You can add at most 5 tags.';
    }

    if (!Array.isArray(questions) || questions.length < 1) {
        errors.questions = 'Add at least 1 question.';
    } else if (questions.length > 50) {
        errors.questions = 'A quiz can have at most 50 questions.';
    } else {
        questions.forEach((q, idx) => {
            const qErr = [];
            if (!(q.prompt || '').trim()) {
                qErr.push('Question text is required.');
            }

            const opts = Array.isArray(q.options) ? q.options : [];
            if (opts.length < 2 || opts.length > 4) {
                qErr.push('Each question must have between 2 and 4 options.');
            } else if (opts.some((opt) => !(opt || '').trim())) {
                qErr.push('Fill in all answer options or remove blank ones.');
            }

            if (
                !Number.isInteger(q.correctIndex) ||
                q.correctIndex < 0 ||
                q.correctIndex >= opts.length
            ) {
                qErr.push('Select exactly 1 correct answer.');
            }

            if (qErr.length > 0) {
                questionErrors[idx] = qErr.join(' ');
            }
        });
    }

    return {
        isValid:
            Object.keys(errors).length === 0 &&
            Object.keys(questionErrors).length === 0,
        errors,
        questionErrors,
    };
}

export function validateAiPromptForm({
    topic,
    questionCount,
    hasAttachments = false,
}) {
    const errors = {};
    const cleanTopic = (topic || '').trim();

    if (!hasAttachments && !cleanTopic) {
        errors.topic = 'Enter a topic or attach study material below.';
    } else if (cleanTopic && cleanTopic.length < 3) {
        errors.topic = 'Topic must be at least 3 characters.';
    }

    const count = Number(questionCount);
    if (!Number.isInteger(count) || count < 1 || count > 15) {
        errors.questionCount = 'Question count must be between 1 and 15.';
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    };
}