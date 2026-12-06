import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { verifyPassword } from '@/lib/auth';
import { getSessionCookieName, isSessionConfigured, normalizeRole, signSessionPayload } from '@/lib/session';

const loginSchema = z.object({
  username: z.string().trim().min(1).max(254).optional(),
  email: z.string().trim().email().max(254).optional(),
  password: z.string().min(1, 'Password is required'),
  expectedRole: z.enum([
    'caregiver',
    'health_professional',
    'community_health_worker',
    'facility_admin',
    'organization_admin',
    'super_admin',
    'ngo_officer',
    'researcher',
    'platform_auditor',
  ]).optional(),
  rememberMe: z.boolean().default(false),
}).refine((payload) => payload.username || payload.email, {
  path: ['username'],
  message: 'Username or email is required.',
});

export async function POST(request: NextRequest) {
  if (!isSessionConfigured()) {
    return NextResponse.json(
      { success: false, message: 'SESSION_SECRET is not configured in Vercel Production.', code: 'SESSION_NOT_CONFIGURED' },
      { status: 503 },
    );
  }
  try {
    const payload = loginSchema.parse(await request.json());
    const identifier = (payload.username || payload.email || '').toLowerCase();

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ username: identifier }, { email: identifier }],
      },
    });

    if (!user) {
      if (!payload.expectedRole || payload.expectedRole === 'caregiver') {
        const application = await prisma.organizationRegistration.findFirst({
          where: {
            requestedRole: 'caregiver',
            status: { in: ['pending', 'under_review'] },
            OR: [{ requestedUsername: identifier }, { applicantEmail: identifier }],
          },
          select: { applicantPasswordHash: true },
        });

        if (application?.applicantPasswordHash && verifyPassword(payload.password, application.applicantPasswordHash)) {
          return NextResponse.json(
            {
              success: false,
              code: 'APPLICATION_PENDING',
              message: 'Registration submitted — Pending Review. You can sign in after an authorized reviewer approves your account.',
            },
            { status: 403 },
          );
        }
      }

      return NextResponse.json(
        { success: false, message: 'Invalid email or password.' },
        { status: 401 },
      );
    }

    if (!verifyPassword(payload.password, user.passwordHash)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid email or password.',
        },
        { status: 401 }
      );
    }

    if (user.accountStatus !== 'active') {
      return NextResponse.json(
        { success: false, message: 'This account is inactive or pending activation.' },
        { status: 403 },
      );
    }

    const sessionRole = normalizeRole(user.role);
    if (!sessionRole) {
      return NextResponse.json(
        { success: false, message: 'This account has an unsupported role. Contact an administrator.' },
        { status: 403 },
      );
    }

    const roleMatches =
      sessionRole === payload.expectedRole ||
      (payload.expectedRole === 'caregiver' && user.role === 'family');
    if (payload.expectedRole && !roleMatches) {
      return NextResponse.json(
        { success: false, code: 'ROLE_MISMATCH', message: 'This account does not have the selected role. Check the portal and role, or contact your organization administrator.' },
        { status: 403 },
      );
    }

    if (user.passwordChangeRequired) {
      return NextResponse.json({
        success: true,
        mustChangePassword: true,
        username: user.username,
      });
    }

    const cookieStore = await cookies();
    const sessionToken = signSessionPayload({
      id: user.id,
      fullName: user.fullName,
      username: user.username,
      email: user.email ?? undefined,
      role: sessionRole,
      organizationId: user.organizationId ?? undefined,
      primaryFacilityId: user.primaryFacilityId ?? undefined,
    });

    cookieStore.set({
      name: getSessionCookieName(),
      value: sessionToken,
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      ...(payload.rememberMe ? { maxAge: 60 * 60 * 24 * 7 } : {}),
    });

    return NextResponse.json({
      success: true,
      message: 'Login successful.',
      user: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        role: sessionRole,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: 'Validation error',
          errors: error.errors,
        },
        { status: 400 }
      );
    }

    console.error('Login error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to login',
        code: 'LOGIN_FAILED',
      },
      { status: 500 }
    );
  }
}
