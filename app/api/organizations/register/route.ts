import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';

const registrationSchema = z.object({
  organizationName: z.string().trim().min(2).max(160),
  organizationType: z.string().trim().min(2).max(80),
  country: z.string().trim().min(2).max(100),
  registrationNumber: z.string().trim().max(100).optional(),
  headquartersAddress: z.string().trim().min(5).max(300),
  contactName: z.string().trim().min(2).max(120),
  contactEmail: z.string().trim().email().max(254),
  contactPhone: z.string().trim().max(40).optional(),
  reason: z.string().trim().min(20).max(2000),
});

export async function POST(request: NextRequest) {
  try {
    const payload = registrationSchema.parse(await request.json());
    const registration = await prisma.organizationRegistration.create({
      data: {
        organizationName: payload.organizationName,
        organizationType: payload.organizationType,
        country: payload.country,
        registrationNumber: payload.registrationNumber || null,
        headquartersAddress: payload.headquartersAddress,
        contactName: payload.contactName,
        contactEmail: payload.contactEmail.toLowerCase(),
        contactPhone: payload.contactPhone || null,
        reason: payload.reason,
        status: 'pending',
      },
    });

    await prisma.auditLog.create({
      data: {
        action: 'organization_registration_submitted',
        targetType: 'OrganizationRegistration',
        targetId: registration.id,
        ipAddress: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null,
        userAgent: request.headers.get('user-agent')?.slice(0, 500) || null,
        details: 'Organization registration submitted for verification.',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Organization registration submitted for verification.',
      registrationId: registration.id,
      status: 'pending',
    }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        success: false,
        message: 'Validation error',
        errors: error.errors,
      }, { status: 400 });
    }

    if (error instanceof Prisma.PrismaClientInitializationError) {
      return NextResponse.json({
        success: false,
        code: 'DATABASE_UNAVAILABLE',
        message: 'The database is temporarily unavailable. Please try again.',
      }, { status: 503 });
    }

    console.error('Organization registration error:', error);
    return NextResponse.json({
      success: false,
      code: 'REGISTRATION_FAILED',
      message: 'Could not submit the organization registration.',
    }, { status: 500 });
  }
}
