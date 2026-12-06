import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';

export type SessionRole =
  | 'caregiver'
  | 'health_professional'
  | 'facility_admin'
  | 'organization_admin'
  | 'super_admin'
  | 'ngo_officer'
  | 'researcher'
  | 'platform_auditor'
  | 'community_health_worker';

export interface SessionUser {
  id: string;
  fullName: string;
  username?: string;
  email?: string;
  role: SessionRole;
  organizationId?: string;
  primaryFacilityId?: string;
}

const DEVELOPMENT_SESSION_SECRET = 'aipnas-dev-session-secret-change-me';

function getSessionSecret(): string {
  const configuredSecret = process.env.SESSION_SECRET;
  if (configuredSecret && Buffer.byteLength(configuredSecret, 'utf8') >= 32) {
    return configuredSecret;
  }
  if (process.env.NODE_ENV !== 'production') {
    return DEVELOPMENT_SESSION_SECRET;
  }
  throw new Error('SESSION_SECRET must contain at least 32 bytes.');
}

export function isSessionConfigured(): boolean {
  return Boolean(process.env.SESSION_SECRET && Buffer.byteLength(process.env.SESSION_SECRET, 'utf8') >= 32);
}
const SESSION_NAME = 'aipnas_session';

export function getSessionCookieName(): string {
  return SESSION_NAME;
}

export function signSessionPayload(payload: SessionUser): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  return `${encoded}.${signature}`;
}

export function verifySessionPayload(token: string): SessionUser | null {
  try {
    const [encoded, signature] = token.split('.');

    if (!encoded || !signature) {
      return null;
    }

    const expected = createHmac('sha256', getSessionSecret())
      .update(encoded)
      .digest('base64url');

    const expectedBuffer = Buffer.from(expected);
    const actualBuffer = Buffer.from(signature);

    if (expectedBuffer.length !== actualBuffer.length) {
      return null;
    }

    if (!timingSafeEqual(expectedBuffer, actualBuffer)) {
      return null;
    }

    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionUser;

    if (!payload.id || (!payload.username && !payload.email) || !payload.role) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function normalizeRole(role: string | undefined): SessionRole {
  const roles: SessionRole[] = [
    'caregiver',
    'health_professional',
    'facility_admin',
    'organization_admin',
    'super_admin',
    'ngo_officer',
    'researcher',
    'platform_auditor',
    'community_health_worker',
  ];

  return roles.includes(role as SessionRole) ? (role as SessionRole) : 'caregiver';
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(getSessionCookieName())?.value;

  return sessionToken ? verifySessionPayload(sessionToken) : null;
}
