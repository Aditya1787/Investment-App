import { NextRequest, NextResponse } from 'next/server';
import { YahooFinanceService } from '../../../services/yahooFinance';
import { ResearchWorkflow } from '../../../langgraph/workflow';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    let { ticker, name } = body;

    if (!ticker && !name) {
      return NextResponse.json(
        { error: 'A ticker or company name must be provided.' },
        { status: 400 }
      );
    }

    // Ticker resolution from company name
    if (!ticker && name) {
      console.log(`Resolving company name "${name}" to stock ticker...`);
      const suggestions = await YahooFinanceService.search(name);
      if (suggestions.length > 0) {
        ticker = suggestions[0].symbol;
        console.log(`Resolved "${name}" -> Ticker "${ticker}"`);
      } else {
        return NextResponse.json(
          { error: `Could not resolve company name "${name}" to any public ticker symbol.` },
          { status: 404 }
        );
      }
    }

    if (!ticker) {
      return NextResponse.json(
        { error: 'Ticker symbol could not be resolved.' },
        { status: 400 }
      );
    }

    // Execute the Multi-Agent Research Workflow
    const result = await ResearchWorkflow.run(ticker);

    // Return the report payload
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('API research route error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error during investment research.' },
      { status: 500 }
    );
  }
}
