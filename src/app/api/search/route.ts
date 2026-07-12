import { NextRequest, NextResponse } from 'next/server';
import { YahooFinanceService } from '../../../services/yahooFinance';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q') || '';

  if (!query || query.trim().length === 0) {
    return NextResponse.json([]);
  }

  try {
    const results = await YahooFinanceService.search(query);
    return NextResponse.json(results);
  } catch (error: any) {
    console.error('API search route error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
