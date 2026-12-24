/**
 * Cryptographically secure random string generator using rejection sampling
 * to avoid modulo bias.
 */
function secureRandomString(length, alphabet) {
  const maxValid = Math.floor(256 / alphabet.length) * alphabet.length;
  const result = [];
  const buffer = new Uint8Array(Math.max(32, length * 2));

  while (result.length < length) {
    crypto.getRandomValues(buffer);
    for (let i = 0; i < buffer.length && result.length < length; i += 1) {
      const byte = buffer[i];
      if (byte < maxValid) {
        result.push(alphabet[byte % alphabet.length]);
      }
    }
  }

  return result.join('');
}

/**
 * Generates a 12-character temporary password containing uppercase letters,
 * lowercase letters, and digits using crypto.getRandomValues.
 * Never persist this value in Firestore, localStorage, or console logs.
 */
export function generateTempPassword(length = 12) {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const all = upper + lower + digits;

  // Guarantee at least one character from each class
  const chars = [
    secureRandomString(1, upper),
    secureRandomString(1, lower),
    secureRandomString(1, digits),
    ...secureRandomString(length - 3, all).split(''),
  ];

  // Fisher-Yates shuffle using crypto.getRandomValues
  const rand = new Uint32Array(chars.length);
  crypto.getRandomValues(rand);
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = rand[i] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
}

/**
 * Generates a non-guessable certificate ID in the format:
 * CSL-CERT-YYYY-XXXXXXXX (8 random uppercase alphanumeric characters)
 */
export function generateCertId(year = 2026) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return `CSL-CERT-${year}-${secureRandomString(8, alphabet)}`;
}

/**
 * Strictly validates that a URL uses the https:// scheme and has a valid host.
 * Rejects javascript:, data:, http:, vbscript:, and malformed strings.
 */
export function isValidHttpsUrl(raw) {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('https://')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && Boolean(parsed.hostname) && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

/**
 * Normalizes a phone number for wa.me links (digits only).
 * Converts Pakistani local mobile format (03XXXXXXXXX) to 923XXXXXXXXX.
 */
export function normalizePhoneForWhatsApp(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('03') && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  if (digits.startsWith('00')) {
    return digits.slice(2);
  }
  return digits;
}

/**
 * Formats Firestore Timestamp, ISO string, or Date safely.
 */
export function formatDate(value) {
  if (!value) return '—';
  let date = null;
  if (typeof value?.toDate === 'function') {
    date = value.toDate();
  } else if (value instanceof Date) {
    date = value;
  } else if (typeof value === 'string' || typeof value === 'number') {
    date = new Date(value);
  }
  if (!date || Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Returns today's date as YYYY-MM-DD in local time.
 */
export function todayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Maps Firebase Auth error codes to clean, friendly messages.
 */
export function getFriendlyAuthError(err) {
  const code = err?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your details and try again.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a minute before trying again.';
    case 'auth/user-disabled':
      return 'Your account is not active. Contact CoreSudo Labs.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists in Firebase Authentication.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 8 characters with letters and numbers.';
    case 'auth/requires-recent-login':
      return 'For security, please sign out and sign back in before changing your password.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    default:
      return err?.message || 'Something went wrong. Please try again.';
  }
}

/**
 * Builds the welcome credentials message sent once by the admin.
 */
export function buildCredentialsMessage({ fullName, email, tempPassword, loginUrl }) {
  return [
    `Hello ${fullName || 'Intern'},`,
    '',
    'Welcome to the CoreSudo Labs Internship Program! Your LMS account is ready.',
    '',
    `Login URL: ${loginUrl}`,
    `Username: ${email}`,
    `Temporary Password: ${tempPassword}`,
    '',
    'Please note: you must change your password on your first login. Keep your login details private and do not share them with anyone.',
    '',
    'Best regards,',
    'Nasir Iqbal',
    'Founder, CoreSudo Labs',
  ].join('\n');
}
