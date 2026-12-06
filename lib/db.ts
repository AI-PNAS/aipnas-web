// Database utilities and Prisma client

import { PrismaClient } from '@prisma/client';
import { ChildData } from './types';
import { analyzeChildNutrition } from './nutrition/analyzer';
import { SessionUser } from './session';

const isNextBuild = process.env.NEXT_PHASE === 'phase-production-build';
const DATABASE_URL_CONFIGURED = Boolean(process.env.DATABASE_URL);

export function isDatabaseConfigured(): boolean {
  return DATABASE_URL_CONFIGURED;
}

if (!process.env.DATABASE_URL) {
  if (process.env.NODE_ENV === 'production' && !isNextBuild) {
    process.env.DATABASE_URL = 'postgresql://aipnas:not-configured@127.0.0.1:5432/aipnas';
  }
}

// Singleton pattern for Prisma Client
const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query'] : [],
  });

globalForPrisma.prisma = prisma;

/**
 * Register a new child
 */
export async function registerChild(
  childData: Omit<ChildData, 'weight' | 'height' | 'muac'> &
    Partial<Pick<ChildData, 'weight' | 'height' | 'muac'>>,
  userId: string,
) {
  try {
    const data = { ...childData };
    delete data.id;
    const weight = data.weight;
    const height = data.height;
    const muac = data.muac;
    delete data.weight;
    delete data.height;
    delete data.muac;

    const account = await prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true, primaryFacilityId: true, role: true },
    });

    const child = await prisma.child.create({
      data: {
        ...data,
        createdById: userId,
        organizationId: account?.organizationId ?? undefined,
        facilityId: account?.primaryFacilityId ?? undefined,
        caregiverId: account?.role === 'caregiver' ? userId : undefined,
        ...(typeof weight === 'number' ? { weight } : {}),
        ...(typeof height === 'number' ? { height } : {}),
        ...(typeof muac === 'number' ? { muac } : {}),
      },
    });
    return child;
  } catch (error) {
    console.error('Error registering child:', error);
    throw error;
  }
}

/**
 * Analyze nutrition status and save results
 */
export async function analyzeAndSaveNutrition(childId: string) {
  try {
    const child = await prisma.child.findUnique({
      where: { id: childId },
    });

    if (!child) throw new Error('Child not found');
    if (
      typeof child.weight !== 'number' ||
      typeof child.height !== 'number' ||
      typeof child.muac !== 'number'
    ) {
      return null;
    }

    const childData = {
      ...child,
      sex: child.sex as 'M' | 'F',
    } as unknown as ChildData;

    const analysis = await analyzeChildNutrition(childData);

    // Update child record with analysis results
    await prisma.child.update({
      where: { id: childId },
      data: {
        bmi: analysis.bmi,
        nutritionStatus: analysis.nutritionStatus,
        riskLevel: analysis.riskLevel,
        classification: analysis.classification,
        recommendation: analysis.recommendation,
        referralSuggestion: analysis.referralSuggestion,
        reportSummary: analysis.reportSummary,
        physicalSignAlerts: analysis.physicalSignAlerts.join(' | '),
        vitalSignAlerts: analysis.vitalSignAlerts.join(' | '),
        weightForAgeZ: analysis.zScores.weightForAge.value,
        heightForAgeZ: analysis.zScores.heightForAge.value,
        weightForHeightZ: analysis.zScores.weightForHeight.value,
        bmiForAgeZ: analysis.zScores.bmiForAge.value,
        muacZ: analysis.zScores.muac.value,
      },
    });

    // Log the analysis
    await prisma.analysisLog.create({
      data: {
        childId,
        analysis: JSON.stringify(analysis),
      },
    });

    return analysis;
  } catch (error) {
    console.error('Error analyzing nutrition:', error);
    throw error;
  }
}

/**
 * Get all children
 */
export async function getAllChildren(user: SessionUser) {
  try {
    let where: Record<string, unknown>;

    if (user.role === 'caregiver') {
      where = { OR: [{ createdById: user.id }, { caregiverId: user.id }] };
    } else if (user.role === 'health_professional' && user.primaryFacilityId) {
      where = { facilityId: user.primaryFacilityId };
    } else if (['facility_admin'].includes(user.role) && user.primaryFacilityId) {
      where = { facilityId: user.primaryFacilityId };
    } else if (['organization_admin', 'ngo_officer'].includes(user.role) && user.organizationId) {
      where = { organizationId: user.organizationId };
    } else {
      // Platform and researcher roles do not receive identifiable child records unless an explicit scoped view is added.
      where = { id: '__NO_RECORDS__' };
    }

    return await prisma.child.findMany({
      where: where as never,
      orderBy: { createdAt: 'desc' },
    });
  } catch (error) {
    console.error('Error fetching children:', error);
    throw error;
  }
}

/**
 * Get children by risk level
 */
export async function getChildrenByRiskLevel(riskLevel: string, user: SessionUser) {
  try {
    let scopedWhere: Record<string, unknown>;

    if (user.role === 'caregiver') {
      scopedWhere = { OR: [{ createdById: user.id }, { caregiverId: user.id }] };
    } else if (user.role === 'health_professional' && user.primaryFacilityId) {
      scopedWhere = { facilityId: user.primaryFacilityId };
    } else if (user.role === 'facility_admin' && user.primaryFacilityId) {
      scopedWhere = { facilityId: user.primaryFacilityId };
    } else if (['organization_admin', 'ngo_officer'].includes(user.role) && user.organizationId) {
      scopedWhere = { organizationId: user.organizationId };
    } else {
      scopedWhere = { id: '__NO_RECORDS__' };
    }

    return await prisma.child.findMany({
      where: {
        riskLevel,
        ...scopedWhere,
      },
      orderBy: { createdAt: 'desc' },
    });
  } catch (error) {
    console.error('Error fetching children by risk level:', error);
    throw error;
  }
}

/**
 * Get single child by ID
 */
export async function getChildById(id: string, user?: SessionUser) {
  try {
    const child = await prisma.child.findUnique({
      where: { id },
    });

    if (!child || !user) return null;

    const allowed =
      (user.role === 'caregiver' && (child.createdById === user.id || child.caregiverId === user.id)) ||
      (user.role === 'health_professional' && Boolean(user.primaryFacilityId) && child.facilityId === user.primaryFacilityId) ||
      (user.role === 'facility_admin' && Boolean(user.primaryFacilityId) && child.facilityId === user.primaryFacilityId) ||
      (['organization_admin', 'ngo_officer'].includes(user.role) && Boolean(user.organizationId) && child.organizationId === user.organizationId);

    if (!allowed) return null;
    return child;
  } catch (error) {
    console.error('Error fetching child:', error);
    throw error;
  }
}

/**
 * Update child data
 */
export async function updateChild(id: string, data: Partial<ChildData>) {
  try {
    return await prisma.child.update({
      where: { id },
      data,
    });
  } catch (error) {
    console.error('Error updating child:', error);
    throw error;
  }
}

/**
 * Delete child record
 */
export async function deleteChild(id: string) {
  try {
    await prisma.analysisLog.deleteMany({
      where: { childId: id },
    });
    return await prisma.child.delete({
      where: { id },
    });
  } catch (error) {
    console.error('Error deleting child:', error);
    throw error;
  }
}

/**
 * Get analysis history for a child
 */
export async function getAnalysisHistory(childId: string) {
  try {
    return await prisma.analysisLog.findMany({
      where: { childId },
      orderBy: { createdAt: 'desc' },
    });
  } catch (error) {
    console.error('Error fetching analysis history:', error);
    throw error;
  }
}
