import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/session';

const reviewSchema = z.object({
  registrationId: z.string().min(1),
  status: z.enum(['under_review', 'approved', 'rejected', 'suspended', 'deactivated']),
  reviewNotes: z.string().trim().max(2000).optional(),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'super_admin') {
    return NextResponse.json({ success: false, message: 'Super Admin access is required.' }, { status: 403 });
  }

  const registrations = await prisma.organizationRegistration.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ success: true, registrations });
}

export async function PATCH(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'super_admin') {
    return NextResponse.json({ success: false, message: 'Super Admin access is required.' }, { status: 403 });
  }

  try {
    const payload = reviewSchema.parse(await request.json());
    const registration = await prisma.organizationRegistration.findUnique({
      where: { id: payload.registrationId },
    });

    if (!registration) {
      return NextResponse.json({ success: false, message: 'Registration request not found.' }, { status: 404 });
    }

    let organizationId = registration.organizationId;

    if (payload.status === 'approved' && !organizationId) {
      const organization = await prisma.organization.create({
        data: {
          publicId: `ORG-${registration.country.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2) || 'XX'}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
          name: registration.organizationName,
          organizationType: registration.organizationType,
          country: registration.country,
          registrationNumber: registration.registrationNumber,
          headquartersAddress: registration.headquartersAddress,
          contactName: registration.contactName,
          contactEmail: registration.contactEmail,
          contactPhone: registration.contactPhone,
          reason: registration.reason,
          verificationStatus: 'approved',
        },
      });
      organizationId = organization.id;
    }

    const updated = await prisma.organizationRegistration.update({
      where: { id: registration.id },
      data: {
        status: payload.status,
        reviewNotes: payload.reviewNotes || null,
        organizationId,
      },
    });

    if (organizationId) {
      await prisma.organization.update({
        where: { id: organizationId },
        data: {
          verificationStatus: payload.status === 'approved' ? 'approved' : payload.status,
        },
      });
    }

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: 'organization_registration_reviewed',
        targetType: 'OrganizationRegistration',
        targetId: registration.id,
        organizationId,
        ipAddress: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null,
        userAgent: request.headers.get('user-agent')?.slice(0, 500) || null,
        details: JSON.stringify({ status: payload.status }),
      },
    });

    return NextResponse.json({ success: true, registration: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, message: 'Validation error', errors: error.errors }, { status: 400 });
    }

    console.error('Organization review error:', error);
    return NextResponse.json({ success: false, message: 'Could not review the registration.' }, { status: 500 });
  }
}
