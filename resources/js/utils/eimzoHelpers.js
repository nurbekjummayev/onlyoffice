// E-IMZO Helper functions

/**
 * Format date to dd.mm.yyyy
 */
export function formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}.${month}.${year}`;
}

/**
 * Format datetime to dd.mm.yyyy HH:mm
 */
export function formatDateTime(date) {
    if (!date) return '';
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${day}.${month}.${year} ${hours}:${minutes}`;
}

/**
 * Get certificate display name
 */
export function getCertificateName(cert) {
    return cert.CN || cert.name || 'Noma\'lum';
}

/**
 * Get certificate identifier (TIN or UID)
 */
export function getCertificateIdentifier(cert) {
    return cert.TIN || cert.UID || 'N/A';
}

/**
 * Get full key ID from certificate
 */
export function getKeyId(cert) {
    return cert.id || (cert.disk + cert.path + cert.name);
}

/**
 * Check if certificate is expired
 */
export function isCertificateExpired(cert) {
    if (!cert.validTo) return false;
    const validTo = new Date(cert.validTo);
    return validTo < new Date();
}

/**
 * Check if certificate is valid
 */
export function isCertificateValid(cert) {
    if (!cert.validFrom || !cert.validTo) return true;

    const now = new Date();
    const validFrom = new Date(cert.validFrom);
    const validTo = new Date(cert.validTo);

    return now >= validFrom && now <= validTo;
}

/**
 * Validate PINFL
 */
export function validatePINFL(pinfl) {
    if (!pinfl) return false;
    const cleaned = pinfl.replace(/\s/g, '');
    return /^\d{14}$/.test(cleaned);
}

/**
 * Validate INN
 */
export function validateINN(inn) {
    if (!inn) return false;
    const cleaned = inn.replace(/\s/g, '');
    return /^\d{9}$/.test(cleaned);
}

/**
 * Validate identifier (PINFL or INN)
 */
export function validateIdentifier(identifier, type) {
    if (type === 'pinfl') {
        return validatePINFL(identifier);
    } else if (type === 'inn') {
        return validateINN(identifier);
    }
    return false;
}

/**
 * Get error message from E-IMZO error
 */
export function getErrorMessage(error) {
    if (typeof error === 'string') {
        if (error.includes('BadPaddingException')) {
            return 'Parol noto\'g\'ri';
        }
        if (error.includes('WebSocket')) {
            return 'E-IMZO bilan bog\'lanishda xatolik';
        }
    }

    if (error.message) {
        return error.message;
    }

    return 'Noma\'lum xatolik';
}

export default {
    formatDate,
    formatDateTime,
    getCertificateName,
    getCertificateIdentifier,
    getKeyId,
    isCertificateExpired,
    isCertificateValid,
    validatePINFL,
    validateINN,
    validateIdentifier,
    getErrorMessage,
};
