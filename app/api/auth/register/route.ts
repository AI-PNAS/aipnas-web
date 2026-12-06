import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { generateTemporaryPassword, generateUsername, hashPassword } from '@/lib/auth';
import { isSessionConfigured } from '@/lib/session';

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120, 'Full name is too long'),
  country: z.string().trim().max(100).optional(),
  preferredLanguage: z.enum(['en', 'am']).default('en'),
  email: z.preprocess(
    (value) => value === '' ? undefined : value,
    z.string().trim().email('Enter a valid email address.').max(254, 'Email is too long').optional(),
  ),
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
        { status: 400 }
      );
    }

    const payload = registerSchema.parse(body);
    const normalizedEmail = payload.email?.toLowerCase() ?? null;
    const temporaryPassword = generateTemporaryPassword();
    let user: { id: string; fullName: string; username: string } | null = null;

    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        user = await prisma.user.create({
          data: {
            fullName: payload.fullName,
            username: generateUsername(payload.fullName, payload.country),
            email: normalizedEmail,
            passwordHash: hashPassword(temporaryPassword),
            passwordChangeRequired: true,
            role: 'caregiver',
            country: payload.country || null,
            preferredLanguage: payload.preferredLanguage,
          },
          select: {
            id: true,
            fullName: true,
            username: true,
          },
        });
        break;
      } catch (error) {
        if (isUsernameCollision(error)) {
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
      message: 'Account created. Save your username and temporary password; you will be asked to replace the password at sign-in.',
      user: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        role: 'caregiver',
      },
      temporaryPassword,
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
