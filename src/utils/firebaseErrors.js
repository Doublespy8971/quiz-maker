const ERROR_MESSAGES = {
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/invalid-credential': 'Incorrect email or password.',
    'auth/user-not-found': 'No account found with that email.',
    'auth/wrong-password': 'Incorrect email or password.',
    'auth/email-already-in-use': 'An account with this email already exists.',
    'auth/weak-password': 'Password must be at least 6 characters long.',
    'auth/too-many-requests':
        'Too many attempts. Wait a minute and try again.',
    'auth/network-request-failed':
        'Network error. Check your internet connection and try again.',
    'auth/user-disabled': 'This account has been disabled.',

    'permission-denied':
        'You do not have permission to perform this action. Make sure your email is verified.',
    'not-found': 'The requested item could not be found.',
    unavailable: 'Service is temporarily unavailable. Try again shortly.',
};

export function getFirebaseErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
    if (!error) return fallback;

    const code = error.code || '';
    if (ERROR_MESSAGES[code]) {
        return ERROR_MESSAGES[code];
    }

    return error.message || fallback;
}