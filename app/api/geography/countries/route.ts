import { NextResponse } from 'next/server';
import { getCountries } from '@/lib/countries';

export async function GET() {
  try {
    const countries = await getCountries();
    return NextResponse.json({ success: true, countries });
  } catch (error) {
    console.error('Country geography fetch failed:', error);
    return NextResponse.json(
      { success: false, message: 'Country data is unavailable. Use a previously cached country list or try again.' },
      { status: 503 },
    );
  }
}
