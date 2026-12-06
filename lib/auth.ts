import { randomBytes, randomInt, scryptSync, timingSafeEqual } from 'crypto';

const KEY_LENGTH = 64;
const USERNAME_SUFFIX_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, KEY_LENGTH).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash) {
    return false;
  }

  const computedHash = scryptSync(password, salt, KEY_LENGTH);
  const providedHash = Buffer.from(hash, 'hex');

  if (computedHash.length !== providedHash.length) {
    return false;
  }

  return timingSafeEqual(computedHash, providedHash);
}

export function generateUsername(name: string, countryCode?: string): string {
  const prefix = name
    .trim()
    .split(/\s+/)[0]
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 20)
    .toLowerCase() || 'user';
  const suffix = Array.from({ length: 3 }, () =>
    USERNAME_SUFFIX_ALPHABET[randomInt(USERNAME_SUFFIX_ALPHABET.length)],
  ).join('');

  const normalizedCountry = countryCode
    ?.trim()
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 2);

  return normalizedCountry ? `${normalizedCountry.toLowerCase()}-${prefix}-${suffix}` : `${prefix}-${suffix}`;
}

export function generateTemporaryPassword(): string {
  return randomBytes(18).toString('base64url');
}
