import { NextResponse } from 'next/server';
import { getCountries } from '@/lib/countries';

export async function GET() {
  const countries = await getCountries();
  return NextResponse.json({ success: true, countries });
}
