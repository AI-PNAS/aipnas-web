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

const isNextBuild = process.env.NEXT_PHASE === 'phase-production-build';
const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  (process.env.NODE_ENV === 'production' && !isNextBuild
    ? 'aipnas-unconfigured-production-fallback-change-me'
    : 'aipnas-dev-session-secret-change-me');

export function isSessionConfigured(): boolean {
  return Boolean(process.env.SESSION_SECRET);
}
const SESSION_NAME = 'aipnas_session';

export function getSessionCookieName(): string {
  return SESSION_NAME;
}

export function signSessionPayload(payload: SessionUser): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = createHmac('sha256', SESSION_SECRET)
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

    const expected = createHmac('sha256', SESSION_SECRET)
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
