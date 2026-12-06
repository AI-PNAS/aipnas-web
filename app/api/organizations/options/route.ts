import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const organizations = await prisma.organization.findMany({
      where: { verificationStatus: 'approved' },
      select: {
        publicId: true,
        name: true,
        facilities: {
          where: { active: true },
          select: { publicId: true, name: true, facilityType: true },
          orderBy: { name: 'asc' },
        },
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ success: true, organizations });
  } catch (error) {
    console.error('Approved organization lookup failed:', error);
    return NextResponse.json(
      { success: false, code: 'ORGANIZATION_LOOKUP_FAILED', message: 'Approved organization information is unavailable.' },
      { status: 503 },
    );
  }
}
