import { jsPDF } from 'jspdf';
import { AgentState } from '../../langgraph/state';

export function exportToPDF(state: AgentState) {
  if (!state.quote || !state.profile || !state.decision) {
    alert('Report data is not fully loaded. Cannot export PDF.');
    return;
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const ticker = state.ticker;
  const name = state.profile.name;
  const decision = state.decision;
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Colors
  const primaryColor = [15, 23, 42]; // Slate 900
  const accentColor = decision.recommendation === 'INVEST' ? [16, 185, 129] : [239, 68, 68]; // Emerald vs Red
  const textColor = [51, 65, 85]; // Slate 700
  const lightBg = [248, 250, 252]; // Slate 50

  // Helpers
  let y = 15;
  const pageHeight = doc.internal.pageSize.height;
  const pageWidth = doc.internal.pageSize.width;

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 20) {
      doc.addPage();
      y = 20;
      drawFooter();
    }
  };

  const drawFooter = () => {
    const originalColor = doc.getTextColor();
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184); // Slate 400
    doc.text(`Antigravity Research Terminal  |  Ticker: ${ticker}`, 15, pageHeight - 10);
    doc.text(`Generated on ${dateStr}  |  Confidential`, pageWidth - 65, pageHeight - 10);
    doc.setTextColor(originalColor);
  };

  // COVER / HEADER SECTION
  // Draw primary accent header block
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWidth, 40, 'F');

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.text('EQUITY RESEARCH REPORT', 15, 18);

  // Subtitle / Company
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(203, 213, 225); // Slate 300
  doc.text(`${name} (${ticker})  |  Sector: ${state.profile.sector}  |  Industry: ${state.profile.industry}`, 15, 26);

  // Date
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  doc.text(`Publish Date: ${dateStr}`, pageWidth - 60, 18);
  doc.text('Analyst: Antigravity AI Agent System', pageWidth - 77, 26);

  // Recommendation Badge block
  y = 52;
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.rect(15, y, pageWidth - 30, 25, 'F');
  doc.setDrawColor(226, 232, 240); // Slate 200
  doc.rect(15, y, pageWidth - 30, 25, 'S');

  // Recommendation
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139); // Slate 500
  doc.text('INVESTMENT RECOMMENDATION', 20, y + 7);

  doc.setFontSize(24);
  doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.text(decision.recommendation, 20, y + 19);

  // Score details in badge
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.text(`Overall Score: ${decision.overallScore}/100`, pageWidth - 95, y + 9);
  doc.text(`Confidence Score: ${decision.confidenceScore}%`, pageWidth - 95, y + 17);
  doc.text(`Risk Score: ${decision.riskScore}/100`, pageWidth - 45, y + 9);
  doc.text(`Risk Level: ${state.riskAnalysis?.riskLevel || 'N/A'}`, pageWidth - 45, y + 17);

  // 1. EXECUTIVE SUMMARY & THESIS
  y += 37;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('1. Investment Thesis & Summary', 15, y);

  y += 4;
  doc.setDrawColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.setLineWidth(0.8);
  doc.line(15, y, 70, y);

  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);

  // Handle thesis multi-line text wrapping
  const thesisLines = doc.splitTextToSize(decision.thesis, pageWidth - 30);
  doc.text(thesisLines, 15, y);
  y += thesisLines.length * 4.5 + 4;

  // Bull & Bear cases side-by-side (2 columns)
  checkPageBreak(40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Bull Case / Catalysts', 15, y);
  doc.text('Bear Case / Risks', pageWidth / 2 + 5, y);

  y += 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const bullLines = doc.splitTextToSize(decision.bullCase, pageWidth / 2 - 15);
  const bearLines = doc.splitTextToSize(decision.bearCase, pageWidth / 2 - 15);
  const colHeight = Math.max(bullLines.length, bearLines.length) * 4 + 4;
  
  doc.text(bullLines, 15, y);
  doc.text(bearLines, pageWidth / 2 + 5, y);
  y += colHeight;

  // 2. DETAILED BUSINESS OVERVIEW
  checkPageBreak(45);
  y += 5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('2. Business Profile', 15, y);
  y += 3;
  doc.setLineWidth(0.5);
  doc.line(15, y, 50, y);
  y += 5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('Company Overview:', 15, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const overviewLines = doc.splitTextToSize(state.companyAnalysis?.overview || state.profile.description, pageWidth - 30);
  y += 4;
  doc.text(overviewLines, 15, y);
  y += overviewLines.length * 4 + 3;

  checkPageBreak(30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('Economic Moat & Competitive Strategy:', 15, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const moatLines = doc.splitTextToSize(state.companyAnalysis?.moat || 'N/A', pageWidth - 30);
  y += 4;
  doc.text(moatLines, 15, y);
  y += moatLines.length * 4 + 4;

  // 3. FINANCIAL SNAPSHOT & RATIOS
  checkPageBreak(75);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('3. Financial Statement & Ratios', 15, y);
  y += 3;
  doc.line(15, y, 65, y);
  y += 5;

  // Ratios Table Headers
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(15, y, pageWidth - 30, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text('Metric', 18, y + 5);
  
  const snapshots = state.financialMetrics?.snapshots || [];
  const years = snapshots.slice(0, 4).map((s) => s.year);
  
  years.forEach((yr, idx) => {
    doc.text(yr.toString(), pageWidth - 70 + (idx * 14), y + 5);
  });

  // Table rows
  y += 7;
  doc.setFontSize(8.5);
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);

  const rows = [
    { label: 'Revenue ($B)', valKey: 'revenue', isCurrency: true },
    { label: 'Net Income ($B)', valKey: 'netIncome', isCurrency: true },
    { label: 'Gross Margin (%)', valKey: 'grossMargin', isPercent: true },
    { label: 'Net Margin (%)', valKey: 'netMargin', isPercent: true },
    { label: 'Current Ratio', valKey: 'currentRatio' },
    { label: 'Quick Ratio', valKey: 'quickRatio' },
    { label: 'Debt-to-Equity', valKey: 'debtToEquity' },
    { label: 'Return on Equity (%)', valKey: 'roe', isPercent: true },
  ];

  rows.forEach((row, rowIdx) => {
    // Row background stripes
    if (rowIdx % 2 === 1) {
      doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
      doc.rect(15, y, pageWidth - 30, 6.5, 'F');
    }
    
    doc.setFont('helvetica', 'bold');
    doc.text(row.label, 18, y + 4.5);
    doc.setFont('helvetica', 'normal');

    snapshots.slice(0, 4).forEach((snap: any, colIdx) => {
      let val = snap[row.valKey] || 0;
      let displayVal = val.toString();
      if (row.isCurrency) {
        displayVal = `$${(val / 1e9).toFixed(2)}B`;
      } else if (row.isPercent) {
        displayVal = `${(val * 100).toFixed(1)}%`;
      } else {
        displayVal = val.toFixed(2);
      }
      doc.text(displayVal, pageWidth - 70 + (colIdx * 14), y + 4.5);
    });
    y += 6.5;
  });

  // Latest Valuation table block
  y += 5;
  checkPageBreak(35);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('Current Valuation Multiples (Market Price)', 15, y);
  y += 4;

  const val = state.financialMetrics?.latestValuation;
  if (val) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);

    doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
    doc.rect(15, y, pageWidth - 30, 14, 'F');
    doc.rect(15, y, pageWidth - 30, 14, 'S');

    doc.text(`P/E Ratio: ${val.peRatio > 0 ? val.peRatio.toFixed(1) + 'x' : 'N/A'}`, 20, y + 5);
    doc.text(`PEG Ratio: ${val.pegRatio > 0 ? val.pegRatio.toFixed(2) : 'N/A'}`, 60, y + 5);
    doc.text(`Price-to-Sales: ${val.priceToSales.toFixed(2)}x`, 105, y + 5);
    doc.text(`Price-to-Book: ${val.priceToBook.toFixed(2)}x`, 145, y + 5);
    doc.text(`EV/EBITDA: ${val.evToEbitda > 0 ? val.evToEbitda.toFixed(1) + 'x' : 'N/A'}`, 20, y + 10);
    doc.text(`Enterprise Value: $${(val.enterpriseValue / 1e9).toFixed(2)}B`, 60, y + 10);
    y += 18;
  }

  // 4. TECHNICAL INDICATORS
  checkPageBreak(50);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('4. Technical Indicators & Trend', 15, y);
  y += 3;
  doc.line(15, y, 60, y);
  y += 5;

  const tech = state.technicalMetrics;
  if (tech) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);

    doc.text(`Trend Structure: ${tech.trendDirection}`, 15, y);
    doc.text(`RSI (14): ${tech.rsi.toFixed(1)} (${tech.rsi > 70 ? 'Overbought' : tech.rsi < 30 ? 'Oversold' : 'Neutral'})`, 65, y);
    doc.text(`MACD Histogram: ${tech.macdHistogram.toFixed(3)}`, 120, y);

    y += 5;
    doc.text(`Support Zone: $${tech.supportLevel.toFixed(2)}`, 15, y);
    doc.text(`Resistance Zone: $${tech.resistanceLevel.toFixed(2)}`, 65, y);
    doc.text(`Moving Average status: Price trades ${state.quote.price > tech.ema50 ? 'above' : 'below'} EMA 50`, 120, y);
    y += 7;

    const techSummaryLines = doc.splitTextToSize(state.technicalAnalysis?.trendAnalysis || 'N/A', pageWidth - 30);
    doc.text(techSummaryLines, 15, y);
    y += techSummaryLines.length * 4 + 5;
  }

  // 5. RISK ASSESSMENT
  checkPageBreak(55);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('5. Risk Analysis', 15, y);
  y += 3;
  doc.line(15, y, 45, y);
  y += 5;

  const risk = state.riskAnalysis;
  if (risk) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text(`Risk Rating: ${risk.riskLevel} (${risk.riskScore}/100)`, 15, y);
    y += 5;

    doc.setFontSize(9);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    
    doc.setFont('helvetica', 'bold');
    doc.text('Financial & Debt Risks:', 15, y);
    doc.setFont('helvetica', 'normal');
    const finRiskLines = doc.splitTextToSize(risk.financialRisk, pageWidth - 30);
    y += 4;
    doc.text(finRiskLines, 15, y);
    y += finRiskLines.length * 4 + 3;

    checkPageBreak(25);
    doc.setFont('helvetica', 'bold');
    doc.text('Macroeconomic & Regulatory Risks:', 15, y);
    doc.setFont('helvetica', 'normal');
    const macroRiskLines = doc.splitTextToSize(risk.macroRisk, pageWidth - 30);
    y += 4;
    doc.text(macroRiskLines, 15, y);
    y += macroRiskLines.length * 4 + 4;
  }

  // Add footer to first page, and any subsequent pages
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    drawFooter();
  }

  // Save PDF
  doc.save(`Antigravity_Research_${ticker}_${dateStr.replace(/ /g, '_')}.pdf`);
}
