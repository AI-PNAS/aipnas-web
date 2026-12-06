import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { generateTemporaryPassword, generateUsername, hashPassword } from '@/lib/auth';

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120, 'Full name is too long'),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9._-]{3,30}$/).optional(),
  password: z.string().min(12).max(128).optional(),
  country: z.string().trim().max(100).optional(),
  preferredLanguage: z.enum(['en', 'am']).default('en'),
  phone: z.string().trim().max(40).optional(),
  email: z.preprocess(
    (value) => value === '' ? undefined : value,
    z.string().trim().email('Enter a valid email address.').max(254, 'Email is too long').optional(),
  ),
}).refine((payload) => Boolean(payload.username) === Boolean(payload.password), {
  path: ['password'],
  message: 'Username and password must be provided together.',
});

function isUsernameCollision(error: unknown): boolean {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') {
    return false;
  }

  const target = error.meta?.target;
  return Array.isArray(target)
    ? target.includes('username')
    : typeof target === 'string' && target.toLowerCase().includes('username');
}

export async function POST(request: NextRequest) {
  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: 'Request body must be valid JSON.' },
        { status: 400 }
      );
    }

    const payload = registerSchema.parse(body);
    const normalizedEmail = payload.email?.toLowerCase() ?? null;
    const password = payload.password || generateTemporaryPassword();
    const temporaryPassword = payload.password ? undefined : password;
    let user: { id: string; fullName: string; username: string } | null = null;

    if (payload.username) {
      const pendingApplication = await prisma.organizationRegistration.findUnique({
        where: { requestedUsername: payload.username },
        select: { id: true },
      });
      if (pendingApplication) {
        return NextResponse.json(
          { success: false, code: 'ACCOUNT_IDENTIFIER_IN_USE', message: 'That username is already in use.' },
          { status: 409 },
        );
      }
    }

    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        const username = payload.username || generateUsername(payload.fullName, payload.country);
        user = await prisma.$transaction(async (transaction) => {
          const createdUser = await transaction.user.create({
            data: {
              fullName: payload.fullName,
              username,
              email: normalizedEmail,
              passwordHash: hashPassword(password),
              passwordChangeRequired: !payload.password,
              role: 'caregiver',
              country: payload.country || null,
              preferredLanguage: payload.preferredLanguage,
              phone: payload.phone || null,
            },
            select: { id: true, fullName: true, username: true },
          });
          await transaction.auditLog.create({
            data: {
              actorId: createdUser.id,
              action: 'caregiver_account_registered',
              targetType: 'User',
              targetId: createdUser.id,
              ipAddress: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null,
              userAgent: request.headers.get('user-agent')?.slice(0, 500) || null,
              details: 'Caregiver self-registration completed.',
            },
          });
          return createdUser;
        });
        break;
      } catch (error) {
        if (isUsernameCollision(error) && !payload.username) {
          continue;
        }
        throw error;
      }
    }

    if (!user) {
      return NextResponse.json(
        { success: false, code: 'USERNAME_GENERATION_FAILED', message: 'Could not generate a unique username. Please try again.' },
        { status: 503 },
      );
    }

    return NextResponse.json({
      success: true,
      message: payload.password
        ? 'Caregiver account created successfully.'
        : 'Account created. Save the temporary password; you will be asked to replace it at sign-in.',
      user: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        role: 'caregiver',
      },
      ...(temporaryPassword ? { temporaryPassword } : {}),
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

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        return NextResponse.json(
          {
            success: false,
            message: 'An account with this email already exists.',
          },
          { status: 409 }
        );
      }

      console.error('Register database error:', {
        code: error.code,
        meta: error.meta,
      });
      return NextResponse.json(
        {
          success: false,
          message: 'The database rejected the account. Check the server logs for the Prisma error code.',
        },
        { status: 500 }
      );
    }

    if (error instanceof Prisma.PrismaClientInitializationError) {
      console.error('Register database connection error:', error.message);
      return NextResponse.json(
        {
          success: false,
          code: 'DATABASE_UNAVAILABLE',
          message: 'The database is unavailable. Configure a valid DATABASE_URL in Vercel.',
        },
        { status: 503 }
      );
    }

    console.error('Register error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to create account. Check the server logs for details.',
      },
      { status: 500 }
    );
  }
}
