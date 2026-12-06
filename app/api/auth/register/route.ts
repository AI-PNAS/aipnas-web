import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { hashPassword } from '@/lib/auth';
import { getCountries } from '@/lib/countries';
import { prisma } from '@/lib/db';

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.').max(120, 'Full name must be 120 characters or fewer.'),
  username: z.string()
    .trim()
    .toLowerCase()
    .min(3, 'Username must be at least 3 characters.')
    .max(30, 'Username must be 30 characters or fewer.')
    .regex(/^[a-z0-9._-]+$/, 'Use only letters, numbers, periods, underscores, and hyphens in your username.'),
  password: z.string()
    .min(12, 'Password must contain at least 12 characters.')
    .max(128, 'Password must be 128 characters or fewer.'),
  country: z.string().trim().min(2, 'Please select a country.').max(100, 'Country name is too long.'),
  preferredLanguage: z.enum(['en', 'am'], {
    required_error: 'Please select your preferred language.',
    invalid_type_error: 'Please select English or Amharic.',
  }),
  phone: z.preprocess(
    (value) => typeof value === 'string' && value.trim() === '' ? undefined : value,
    z.string()
      .trim()
      .regex(/^\+?[0-9(). -]{7,40}$/, 'Enter a valid phone number.')
      .optional(),
  ),
  email: z.preprocess(
    (value) => typeof value === 'string' && value.trim() === '' ? undefined : value,
    z.string().trim().email('Enter a valid email address.').max(254, 'Email must be 254 characters or fewer.').optional(),
  ),
});

function uniqueConstraintField(error: Prisma.PrismaClientKnownRequestError): 'username' | 'email' | null {
  const target = error.meta?.target;
  const targetText = (Array.isArray(target) ? target.join(' ') : String(target || '')).toLowerCase();
  if (targetText.includes('username')) return 'username';
  if (targetText.includes('email')) return 'email';
  return null;
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: 'Request body must be valid JSON.' },
      { status: 400 },
    );
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: 'Please correct the highlighted registration fields.',
        errors: parsed.error.issues.map((issue) => ({
          field: issue.path[0] || 'form',
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const payload = parsed.data;
  const username = payload.username;
  const email = payload.email?.toLowerCase() || null;

  try {
    let country: string;
    try {
      const countryOptions = await getCountries();
      const selectedCountry = countryOptions.find((option) =>
        option.name.toLowerCase() === payload.country.toLowerCase()
        || option.officialName.toLowerCase() === payload.country.toLowerCase(),
      );
      if (!selectedCountry) {
        return NextResponse.json(
          {
            success: false,
            message: 'Please select a country from the provided list.',
            errors: [{ field: 'country', message: 'Please select a country from the provided list.' }],
          },
          { status: 400 },
        );
      }
      country = selectedCountry.name;
    } catch {
      console.error('Country data is unavailable for caregiver registration.');
      return NextResponse.json(
        { success: false, code: 'COUNTRY_LIST_UNAVAILABLE', message: 'The country list is temporarily unavailable. Please try again later.' },
        { status: 503 },
      );
    }

    const [existingUser, existingUsernameApplication, existingEmailApplication] = await Promise.all([
      prisma.user.findFirst({
        where: {
          OR: [
            { username: { equals: username, mode: 'insensitive' } },
            ...(email ? [{ email: { equals: email, mode: 'insensitive' as const } }] : []),
          ],
        },
        select: { username: true, email: true },
      }),
      prisma.organizationRegistration.findUnique({
        where: { requestedUsername: username },
        select: { id: true },
      }),
      email
        ? prisma.organizationRegistration.findFirst({
            where: { applicantEmail: { equals: email, mode: 'insensitive' } },
            select: { id: true },
          })
        : Promise.resolve(null),
    ]);

    if (existingUser?.username === username || existingUsernameApplication) {
      return NextResponse.json(
        { success: false, code: 'USERNAME_IN_USE', message: 'Username already exists. Choose another username.' },
        { status: 409 },
      );
    }
    if ((email && existingUser?.email?.toLowerCase() === email) || existingEmailApplication) {
      return NextResponse.json(
        { success: false, code: 'EMAIL_IN_USE', message: 'Email already exists. Use another email address or leave it blank.' },
        { status: 409 },
      );
    }

    const application = await prisma.$transaction(async (transaction) => {
      const created = await transaction.organizationRegistration.create({
        data: {
          requestedRole: 'caregiver',
          applicantName: payload.fullName,
          requestedUsername: username,
          applicantPasswordHash: hashPassword(payload.password),
          applicantEmail: email,
          applicantPhone: payload.phone || null,
          contactName: payload.fullName,
          contactEmail: email,
          contactPhone: payload.phone || null,
          country,
          preferredLanguage: payload.preferredLanguage,
          reason: 'Caregiver account registration.',
          status: 'pending',
        },
        select: { id: true, requestedRole: true, status: true },
      });

      await transaction.auditLog.create({
        data: {
          action: 'caregiver_registration_submitted',
          targetType: 'OrganizationRegistration',
          targetId: created.id,
          details: JSON.stringify({ role: 'caregiver', status: 'pending' }),
          ipAddress: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null,
          userAgent: request.headers.get('user-agent')?.slice(0, 500) || null,
        },
      });

      return created;
    });

    return NextResponse.json({
      success: true,
      message: 'Registration submitted — Pending Review. You can sign in after an authorized reviewer approves your account.',
      registration: application,
    }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        const field = uniqueConstraintField(error);
        const message = field === 'email'
          ? 'Email already exists. Use another email address or leave it blank.'
          : 'Username already exists. Choose another username.';
        return NextResponse.json(
          { success: false, code: field === 'email' ? 'EMAIL_IN_USE' : 'USERNAME_IN_USE', message },
          { status: 409 },
        );
      }

      console.error('Caregiver registration database error:', { code: error.code });
      return NextResponse.json(
        { success: false, code: 'REGISTRATION_FAILED', message: 'Registration could not be saved. Please try again later.' },
        { status: 500 },
      );
    }

    if (error instanceof Prisma.PrismaClientInitializationError) {
      console.error('Caregiver registration database is unavailable.');
      return NextResponse.json(
        { success: false, code: 'DATABASE_UNAVAILABLE', message: 'Registration service temporarily unavailable. Please try again later.' },
        { status: 503 },
      );
    }

    console.error('Caregiver registration failed:', error);
    return NextResponse.json(
      { success: false, code: 'REGISTRATION_FAILED', message: 'Registration service temporarily unavailable. Please try again later.' },
      { status: 500 },
    );
  }
}
