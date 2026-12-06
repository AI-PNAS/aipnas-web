import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { hashPassword } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/session';

const applicationSchema = z.object({
  role: z.enum([
    'organization_admin',
    'facility_admin',
    'health_professional',
    'community_health_worker',
    'ngo_officer',
    'researcher',
  ]),
  fullName: z.string().trim().min(2).max(120),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9._-]{3,30}$/),
  password: z.string().min(12).max(128),
  email: z.preprocess(
    (value) => value === '' ? undefined : value,
    z.string().trim().email().max(254).optional(),
  ),
  phone: z.string().trim().max(40).optional(),
  country: z.string().trim().max(100).optional(),
  organizationName: z.string().trim().max(160).optional(),
  organizationType: z.string().trim().max(80).optional(),
  registrationNumber: z.string().trim().max(100).optional(),
  headquartersAddress: z.string().trim().max(300).optional(),
  contactEmail: z.preprocess(
    (value) => value === '' ? undefined : value,
    z.string().trim().email().max(254).optional(),
  ),
  organizationPublicId: z.string().trim().max(80).optional(),
  facilityPublicId: z.string().trim().max(80).optional(),
  facilityName: z.string().trim().max(160).optional(),
  facilityType: z.string().trim().max(80).optional(),
  professionalCategory: z.string().trim().max(100).optional(),
  professionalRegistration: z.string().trim().max(120).optional(),
  institution: z.string().trim().max(160).optional(),
  researchPurpose: z.string().trim().max(2000).optional(),
  requestedDataAccess: z.string().trim().max(1000).optional(),
  communityName: z.string().trim().max(160).optional(),
  region: z.string().trim().max(120).optional(),
  zone: z.string().trim().max(120).optional(),
  woreda: z.string().trim().max(120).optional(),
  reason: z.string().trim().max(2000).optional(),
}).superRefine((payload, context) => {
  const requireFields = (fields: Array<keyof typeof payload>, message: string) => {
    for (const field of fields) {
      if (!payload[field]) {
        context.addIssue({ code: z.ZodIssueCode.custom, path: [field], message });
      }
    }
  };

  if (payload.role === 'organization_admin' || payload.role === 'ngo_officer') {
    requireFields(
      ['organizationName', 'organizationType', 'country', 'headquartersAddress', 'contactEmail', 'reason'],
      'Complete the organization details and access purpose.',
    );
  }
  if (payload.role === 'facility_admin') {
    requireFields(['organizationPublicId', 'facilityName', 'facilityType'], 'Select an approved organization and complete the facility details.');
  }
  if (payload.role === 'health_professional') {
    requireFields(['facilityPublicId', 'professionalCategory'], 'Select an approved facility and professional category.');
  }
  if (payload.role === 'community_health_worker') {
    requireFields(['facilityPublicId', 'communityName', 'country', 'region'], 'Select an approved facility and provide community location.');
  }
  if (payload.role === 'researcher') {
    requireFields(['institution', 'researchPurpose', 'requestedDataAccess'], 'Provide the institution, research purpose, and requested data access.');
  }
});

const reviewSchema = z.object({
  registrationId: z.string().min(1),
  status: z.enum(['under_review', 'approved', 'rejected', 'suspended', 'deactivated']),
  reviewNotes: z.string().trim().max(2000).optional(),
});

const reviewSelect = {
  id: true,
  organizationId: true,
  requestedRole: true,
  applicantName: true,
  requestedUsername: true,
  applicantEmail: true,
  applicantPhone: true,
  preferredLanguage: true,
  organizationName: true,
  organizationType: true,
  country: true,
  registrationNumber: true,
  headquartersAddress: true,
  contactName: true,
  contactEmail: true,
  contactPhone: true,
  reason: true,
  facilityName: true,
  facilityType: true,
  facilityId: true,
  professionalCategory: true,
  professionalRegistration: true,
  institution: true,
  researchPurpose: true,
  requestedDataAccess: true,
  communityName: true,
  region: true,
  zone: true,
  woreda: true,
  status: true,
  reviewNotes: true,
  createdAt: true,
  updatedAt: true,
} as const;

export async function POST(request: NextRequest) {
  try {
    const payload = applicationSchema.parse(await request.json());
    const username = payload.username.toLowerCase();
    const email = payload.email?.toLowerCase();
    const contactEmail = payload.contactEmail?.toLowerCase();

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ username }, ...(email ? [{ email }] : [])] },
      select: { id: true },
    });
    const existingApplication = await prisma.organizationRegistration.findUnique({
      where: { requestedUsername: username },
      select: { id: true },
    });
    if (existingUser || existingApplication) {
      return NextResponse.json({ success: false, code: 'ACCOUNT_IDENTIFIER_IN_USE', message: 'That username or email is already in use.' }, { status: 409 });
    }

    let organizationId: string | null = null;
    let facilityId: string | null = null;
    if (payload.organizationPublicId) {
      const organization = await prisma.organization.findFirst({
        where: { publicId: payload.organizationPublicId, verificationStatus: 'approved' },
        select: { id: true },
      });
      if (!organization) {
        return NextResponse.json({ success: false, message: 'Select an approved organization.' }, { status: 400 });
      }
      organizationId = organization.id;
    }
    if (payload.facilityPublicId) {
      const facility = await prisma.facility.findFirst({
        where: {
          publicId: payload.facilityPublicId,
          active: true,
          organization: { verificationStatus: 'approved' },
        },
        select: { id: true, organizationId: true },
      });
      if (!facility || (organizationId && facility.organizationId !== organizationId)) {
        return NextResponse.json({ success: false, message: 'Select an active facility belonging to the approved organization.' }, { status: 400 });
      }
      facilityId = facility.id;
      organizationId = facility.organizationId;
    }

    const application = await prisma.$transaction(async (transaction) => {
      const created = await transaction.organizationRegistration.create({
        data: {
          requestedRole: payload.role,
          applicantName: payload.fullName,
          requestedUsername: username,
          applicantPasswordHash: hashPassword(payload.password),
          applicantEmail: email,
          applicantPhone: payload.phone || null,
          organizationId,
          organizationName: payload.organizationName || null,
          organizationType: payload.organizationType || null,
          country: payload.country || null,
          registrationNumber: payload.registrationNumber || null,
          headquartersAddress: payload.headquartersAddress || null,
          contactName: payload.fullName,
          contactEmail: contactEmail || email || null,
          contactPhone: payload.phone || null,
          reason: payload.reason || payload.researchPurpose || `Access request for ${payload.role}.`,
          facilityId,
          facilityName: payload.facilityName || null,
          facilityType: payload.facilityType || null,
          professionalCategory: payload.professionalCategory || null,
          professionalRegistration: payload.professionalRegistration || null,
          institution: payload.institution || null,
          researchPurpose: payload.researchPurpose || null,
          requestedDataAccess: payload.requestedDataAccess || null,
          communityName: payload.communityName || null,
          region: payload.region || null,
          zone: payload.zone || null,
          woreda: payload.woreda || null,
          status: 'pending',
        },
        select: { id: true, requestedRole: true, status: true },
      });
      await transaction.auditLog.create({
        data: {
          action: 'role_registration_submitted',
          targetType: 'OrganizationRegistration',
          targetId: created.id,
          organizationId,
          facilityId,
          ipAddress: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null,
          userAgent: request.headers.get('user-agent')?.slice(0, 500) || null,
          details: JSON.stringify({ role: payload.role, status: 'pending' }),
        },
      });
      return created;
    });

    return NextResponse.json({
      success: true,
      message: 'Registration submitted. Your account will remain inactive until approval.',
      registration: application,
    }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, message: 'Validation error', errors: error.errors }, { status: 400 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ success: false, code: 'ACCOUNT_IDENTIFIER_IN_USE', message: 'That username is already in use.' }, { status: 409 });
    }
    if (error instanceof Prisma.PrismaClientInitializationError) {
      return NextResponse.json({ success: false, code: 'DATABASE_UNAVAILABLE', message: 'The database is temporarily unavailable.' }, { status: 503 });
    }
    console.error('Role registration request failed:', error);
    return NextResponse.json({ success: false, message: 'Could not submit the registration request.' }, { status: 500 });
  }
}

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'super_admin') {
    return NextResponse.json({ success: false, message: 'Super Admin access is required.' }, { status: 403 });
  }

  const registrations = await prisma.organizationRegistration.findMany({
    select: reviewSelect,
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
    const updated = await prisma.$transaction(async (transaction) => {
      const registration = await transaction.organizationRegistration.findUnique({
        where: { id: payload.registrationId },
      });

      if (!registration) {
        return { error: 'not_found' as const };
      }
      if (registration.status === 'approved' || registration.status === 'rejected' || registration.status === 'deactivated') {
        return { error: 'already_final' as const };
      }

      let organizationId = registration.organizationId;
      let facilityId = registration.facilityId;
      let createdOrganization = false;

      if (
        payload.status === 'approved' &&
        !organizationId &&
        ['organization_admin', 'ngo_officer'].includes(registration.requestedRole)
      ) {
        if (!registration.organizationName || !registration.organizationType || !registration.country) {
          throw new Error('Organization registration is missing required verified fields.');
        }
        const organization = await transaction.organization.create({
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
        createdOrganization = true;
      }

      if (payload.status === 'approved' && registration.requestedRole === 'facility_admin' && !facilityId) {
        if (!organizationId || !registration.facilityName) {
          throw new Error('Facility administrator application requires an approved organization and facility name.');
        }
        const organization = await transaction.organization.findFirst({
          where: { id: organizationId, verificationStatus: 'approved' },
          select: { id: true, country: true },
        });
        if (!organization) throw new Error('The affiliated organization is not approved.');

        const facility = await transaction.facility.create({
          data: {
            publicId: `FAC-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
            organizationId: organization.id,
            name: registration.facilityName,
            facilityType: registration.facilityType,
            country: registration.country || organization.country,
            region: registration.region,
            zone: registration.zone,
            woreda: registration.woreda,
          },
          select: { id: true },
        });
        facilityId = facility.id;
      }

      let createdUserId: string | null = null;
      if (payload.status === 'approved' && registration.applicantPasswordHash && registration.requestedUsername) {
        if (!registration.applicantName) throw new Error('Registration is missing applicant name.');
        if (organizationId) {
          const organization = await transaction.organization.findFirst({
            where: { id: organizationId, verificationStatus: 'approved' },
            select: { id: true },
          });
          if (!organization) throw new Error('The affiliated organization is not approved.');
        }
        if (facilityId) {
          const facility = await transaction.facility.findFirst({
            where: {
              id: facilityId,
              active: true,
              ...(organizationId ? { organizationId } : {}),
            },
            select: { id: true },
          });
          if (!facility) throw new Error('The assigned facility is not active or is outside the approved organization.');
        }
        if (['facility_admin', 'health_professional', 'community_health_worker'].includes(registration.requestedRole) && !facilityId) {
          throw new Error('This role requires an approved facility assignment.');
        }

        const account = await transaction.user.create({
          data: {
            fullName: registration.applicantName,
            username: registration.requestedUsername,
            email: registration.applicantEmail || registration.contactEmail,
            phone: registration.applicantPhone || registration.contactPhone,
            passwordHash: registration.applicantPasswordHash,
            passwordChangeRequired: false,
            role: registration.requestedRole,
            accountStatus: 'active',
            country: registration.country,
            preferredLanguage: registration.preferredLanguage,
            organizationId,
            primaryFacilityId: facilityId,
          },
          select: { id: true },
        });
        createdUserId = account.id;

        if (organizationId) {
          await transaction.organizationMembership.create({
            data: {
              userId: account.id,
              organizationId,
              role: registration.requestedRole,
            },
          });
        }
        if (facilityId) {
          await transaction.facilityAssignment.create({
            data: {
              userId: account.id,
              facilityId,
              role: registration.requestedRole,
            },
          });
        }
      }

      const updatedRegistration = await transaction.organizationRegistration.update({
        where: { id: registration.id },
        data: {
          status: payload.status,
          reviewNotes: payload.reviewNotes || null,
          organizationId,
          facilityId,
          ...(payload.status === 'approved' || payload.status === 'rejected' ? { applicantPasswordHash: null } : {}),
          ...(payload.status === 'rejected' ? { requestedUsername: null } : {}),
        },
        select: reviewSelect,
      });

      if (createdOrganization && organizationId && payload.status !== 'approved') {
        await transaction.organization.update({
          where: { id: organizationId },
          data: { verificationStatus: payload.status },
        });
      }

      await transaction.auditLog.create({
        data: {
          actorId: user.id,
          action: 'role_registration_reviewed',
          targetType: 'OrganizationRegistration',
          targetId: registration.id,
          organizationId,
          facilityId,
          details: JSON.stringify({
            requestedRole: registration.requestedRole,
            status: payload.status,
            accountCreated: Boolean(createdUserId),
          }),
          ipAddress: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null,
          userAgent: request.headers.get('user-agent')?.slice(0, 500) || null,
        },
      });

      return { registration: updatedRegistration, error: null as null };
    });

    if ('error' in updated && updated.error === 'not_found') {
      return NextResponse.json({ success: false, message: 'Registration request not found.' }, { status: 404 });
    }
    if ('error' in updated && updated.error === 'already_final') {
      return NextResponse.json({ success: false, message: 'This registration request has already been finalized.' }, { status: 409 });
    }
    return NextResponse.json({ success: true, registration: updated.registration });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, message: 'Validation error', errors: error.errors }, { status: 400 });
    }

    console.error('Registration review failed:', error);
    return NextResponse.json({ success: false, message: 'Could not review the registration.' }, { status: 500 });
  }
}
