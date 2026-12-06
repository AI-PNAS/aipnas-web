import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { hashPassword, verifyPassword } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getSessionCookieName, isSessionConfigured, normalizeRole, signSessionPayload } from '@/lib/session';

const changePasswordSchema = z.object({
  username: z.string().trim().min(1).max(64),
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(12, 'Choose a password with at least 12 characters.').max(128),
  rememberMe: z.boolean().default(false),
});

export async function POST(request: NextRequest) {
  if (!isSessionConfigured()) {
    return NextResponse.json(
      { success: false, message: 'SESSION_SECRET is not configured in Vercel Production.', code: 'SESSION_NOT_CONFIGURED' },
      { status: 503 },
    );
  }

  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: 'Request body must be valid JSON.' },
        { status: 400 },
      );
    }

    const payload = changePasswordSchema.parse(body);
    const user = await prisma.user.findUnique({
      where: { username: payload.username.toLowerCase() },
    });

    if (!user || user.accountStatus !== 'active' || !user.passwordChangeRequired || !verifyPassword(payload.currentPassword, user.passwordHash)) {
      return NextResponse.json(
        { success: false, message: 'The username or temporary password is invalid.' },
        { status: 401 },
      );
    }

    if (verifyPassword(payload.newPassword, user.passwordHash)) {
      return NextResponse.json(
        { success: false, message: 'Choose a password different from the temporary password.' },
        { status: 400 },
      );
    }

    const role = normalizeRole(user.role);
    if (!role) {
      return NextResponse.json(
        { success: false, message: 'This account has an unsupported role. Contact an administrator.' },
        { status: 403 },
      );
    }

    const updated = await prisma.user.updateMany({
      where: {
        id: user.id,
        passwordHash: user.passwordHash,
        passwordChangeRequired: true,
      },
      data: {
        passwordHash: hashPassword(payload.newPassword),
        passwordChangeRequired: false,
      },
    });

    if (updated.count !== 1) {
      return NextResponse.json(
        { success: false, message: 'This temporary password has already been used. Sign in with your new password.' },
        { status: 409 },
      );
    }

    const cookieStore = await cookies();
    cookieStore.set({
      name: getSessionCookieName(),
      value: signSessionPayload({
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        email: user.email ?? undefined,
        role,
        organizationId: user.organizationId ?? undefined,
        primaryFacilityId: user.primaryFacilityId ?? undefined,
      }),
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      ...(payload.rememberMe ? { maxAge: 60 * 60 * 24 * 7 } : {}),
    });

    return NextResponse.json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: 'Validation error', errors: error.errors },
        { status: 400 },
      );
    }

    if (error instanceof Prisma.PrismaClientInitializationError) {
      console.error('Password change database connection error:', error.message);
      return NextResponse.json(
        { success: false, code: 'DATABASE_UNAVAILABLE', message: 'The database is unavailable.' },
        { status: 503 },
      );
    }

    console.error('Password change error:', error);
    return NextResponse.json(
      { success: false, code: 'PASSWORD_CHANGE_FAILED', message: 'Failed to update the password.' },
      { status: 500 },
    );
  }
}
