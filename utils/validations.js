function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return typeof email === 'string' && emailRegex.test(email.trim());
}

function isValidName(name) {
    if (typeof name !== 'string') return false;
    const trimmed = name.trim();

    // Only letters (including accents and ñ) and spaces; no numbers or symbols
    const onlyLettersRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    if (!onlyLettersRegex.test(trimmed)) return false;

    // At least 3 words (change >= 3 to > 3 if you want strictly more than 3)
    const words = trimmed.split(/\s+/).filter(Boolean);
    return words.length >= 3;
}

function isValidId(id) {
    return typeof id === 'number' && Number.isInteger(id) && id > 0;
}

function isUniqueId(id, users) {
    return !users.some(user => user.id === id);
}

function isUniqueEmail(email, users, excludeUserId = null) {
    const normalized = email.trim().toLowerCase();
    return !users.some(
        user =>
            user.id !== excludeUserId &&
            typeof user.email === 'string' &&
            user.email.trim().toLowerCase() === normalized
    );
}

/**
 * Validates a user object for creation (POST) or update (PUT).
 * @param {Object} userData - Payload sent in req.body
 * @param {Array} users - Current list of users from users.json
 * @param {Object} options - { isUpdate: boolean, currentUserId: number|null }
 */
function validateUser(userData, users, { isUpdate = false, currentUserId = null } = {}) {
    if (!userData || typeof userData !== 'object' || Object.keys(userData).length === 0) {
        return { isValid: false, error: 'No user data provided.' };
    }

    const { id, name, email } = userData;

    // ID validation (required on create; optional on update unless changed)
    if (!isUpdate) {
        if (!isValidId(id)) {
            return { isValid: false, error: 'ID is required and must be a positive integer.' };
        }
        if (!isUniqueId(id, users)) {
            return { isValid: false, error: `A user with ID ${id} already exists.` };
        }
    } else if (id !== undefined && id !== currentUserId) {
        if (!isValidId(id)) {
            return { isValid: false, error: 'ID must be a positive integer.' };
        }
        if (!isUniqueId(id, users)) {
            return { isValid: false, error: `Another user with ID ${id} already exists.` };
        }
    }

    // Name validation
    if (!isUpdate || name !== undefined) {
        if (!isValidName(name)) {
            return {
                isValid: false,
                error: 'Name must contain only letters and spaces, and have at least 3 words.'
            };
        }
    }

    // Email validation
    if (!isUpdate || email !== undefined) {
        if (!isValidEmail(email)) {
            return { isValid: false, error: 'Invalid email format.' };
        }
        if (!isUniqueEmail(email, users, currentUserId)) {
            return { isValid: false, error: 'Email is already registered by another user.' };
        }
    }

    return { isValid: true };
}

module.exports = {
    isValidEmail,
    isValidName,
    isValidId,
    isUniqueId,
    isUniqueEmail,
    validateUser
};