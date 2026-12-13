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