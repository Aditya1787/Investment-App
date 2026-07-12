import { HistoricalPrice } from './yahooFinance';

export interface TechnicalIndicators {
  rsi: number;
  macdLine: number;
  signalLine: number;
  macdHistogram: number;
  ema20: number;
  ema50: number;
  ema200: number;
  sma50: number;
  bbUpper: number;
  bbMiddle: number;
  bbLower: number;
  atr: number;
  adx: number;
  supportLevel: number;
  resistanceLevel: number;
  trendDirection: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  momentum: 'STRONG_BUY' | 'BUY' | 'HOLD' | 'SELL' | 'STRONG_SELL';
  goldenCross: boolean;
  deathCross: boolean;
  volumeSignal: 'ACCUMULATION' | 'DISTRIBUTION' | 'NORMAL';
  technicalScore: number; // 0 to 100
}

export class TechnicalAnalysisService {
  /**
   * Performs technical analysis on a list of historical prices
   */
  static analyze(history: HistoricalPrice[]): TechnicalIndicators {
    if (history.length < 200) {
      return this.getDefaultIndicators(history);
    }

    const closes = history.map((h) => h.close);
    const highs = history.map((h) => h.high);
    const lows = history.map((h) => h.low);
    const volumes = history.map((h) => h.volume);
    const len = history.length;

    // Current Price
    const currentPrice = closes[len - 1];

    // Simple Moving Averages
    const sma50 = this.calculateSMA(closes, 50);

    // Exponential Moving Averages
    const ema20 = this.calculateEMA(closes, 20);
    const ema50 = this.calculateEMA(closes, 50);
    const ema200 = this.calculateEMA(closes, 200);

    // RSI
    const rsi = this.calculateRSI(closes, 14);

    // MACD
    const { macdLine, signalLine, histogram: macdHistogram } = this.calculateMACD(closes);

    // Bollinger Bands (20 periods, 2 standard deviations)
    const { upper: bbUpper, middle: bbMiddle, lower: bbLower } = this.calculateBollingerBands(closes, 20, 2);

    // ATR
    const atr = this.calculateATR(highs, lows, closes, 14);

    // ADX
    const adx = this.calculateADX(highs, lows, closes, 14);

    // Support and Resistance Levels (Pivot Points or Local Min/Max)
    const { support: supportLevel, resistance: resistanceLevel } = this.findSupportResistance(history);

    // Golden Cross / Death Cross
    // We check if the 50 crosses the 200 recently
    const prevEma50 = this.calculateEMA(closes.slice(0, -1), 50);
    const prevEma200 = this.calculateEMA(closes.slice(0, -1), 200);
    const goldenCross = prevEma50 <= prevEma200 && ema50 > ema200;
    const deathCross = prevEma50 >= prevEma200 && ema50 < ema200;

    // Trend Direction
    let trendDirection: 'BULLISH' | 'BEARISH' | 'NEUTRAL' = 'NEUTRAL';
    if (currentPrice > ema50 && ema50 > ema200) {
      trendDirection = 'BULLISH';
    } else if (currentPrice < ema50 && ema50 < ema200) {
      trendDirection = 'BEARISH';
    }

    // Momentum
    let momentum: 'STRONG_BUY' | 'BUY' | 'HOLD' | 'SELL' | 'STRONG_SELL' = 'HOLD';
    if (rsi > 70) {
      momentum = macdHistogram > 0 ? 'STRONG_BUY' : 'BUY'; // Overbought but high trend could be momentum
      if (rsi > 80) momentum = 'STRONG_SELL'; // Extremely overbought, pullback imminent
    } else if (rsi < 30) {
      momentum = macdHistogram < 0 ? 'STRONG_SELL' : 'SELL';
      if (rsi < 20) momentum = 'STRONG_BUY'; // Extremely oversold, rebound expected
    } else {
      if (macdHistogram > 0 && rsi > 50) momentum = 'BUY';
      else if (macdHistogram < 0 && rsi < 50) momentum = 'SELL';
    }

    // Volume Signal
    const avgVolume20 = this.calculateSMA(volumes, 20);
    const currentVolume = volumes[len - 1];
    let volumeSignal: 'ACCUMULATION' | 'DISTRIBUTION' | 'NORMAL' = 'NORMAL';
    if (currentVolume > avgVolume20 * 1.5) {
      if (currentPrice > closes[len - 2]) {
        volumeSignal = 'ACCUMULATION'; // High volume on up day
      } else {
        volumeSignal = 'DISTRIBUTION'; // High volume on down day
      }
    }

    // Technical score (0 to 100)
    let score = 50; // Start at neutral
    if (trendDirection === 'BULLISH') score += 20;
    if (trendDirection === 'BEARISH') score -= 20;

    if (rsi > 40 && rsi < 60) score += 5; // stable
    else if (rsi >= 60 && rsi < 70) score += 15; // buy zone
    else if (rsi <= 40 && rsi > 30) score -= 10; // sell zone
    else if (rsi >= 70) score -= 5; // overbought risk
    else if (rsi <= 30) score += 10; // oversold opportunity

    if (macdHistogram > 0) score += 15;
    else score -= 15;

    if (currentPrice > ema20) score += 5;
    if (currentPrice > bbMiddle) score += 5;
    if (goldenCross) score += 25;
    if (deathCross) score -= 25;

    const technicalScore = Math.max(0, Math.min(100, score));

    return {
      rsi,
      macdLine,
      signalLine,
      macdHistogram,
      ema20,
      ema50,
      ema200,
      sma50,
      bbUpper,
      bbMiddle,
      bbLower,
      atr,
      adx,
      supportLevel,
      resistanceLevel,
      trendDirection,
      momentum,
      goldenCross,
      deathCross,
      volumeSignal,
      technicalScore,
    };
  }

  // Helpers
  private static calculateSMA(data: number[], period: number): number {
    if (data.length < period) return 0;
    const slice = data.slice(-period);
    const sum = slice.reduce((a, b) => a + b, 0);
    return sum / period;
  }

  private static calculateEMA(data: number[], period: number): number {
    if (data.length < period) return 0;
    const k = 2 / (period + 1);
    
    // Start with SMA as the first EMA value
    let ema = this.calculateSMA(data.slice(0, period), period);
    
    for (let i = period; i < data.length; i++) {
      ema = data[i] * k + ema * (1 - k);
    }
    return ema;
  }

  private static calculateRSI(closes: number[], period: number = 14): number {
    if (closes.length < period + 1) return 50;

    let gains = 0;
    let losses = 0;

    // First period change
    for (let i = 1; i <= period; i++) {
      const difference = closes[i] - closes[i - 1];
      if (difference > 0) {
        gains += difference;
      } else {
        losses -= difference;
      }
    }

    let avgGain = gains / period;
    let avgLoss = losses / period;

    // Smooth moving average for remaining values
    for (let i = period + 1; i < closes.length; i++) {
      const difference = closes[i] - closes[i - 1];
      if (difference > 0) {
        avgGain = (avgGain * (period - 1) + difference) / period;
        avgLoss = (avgLoss * (period - 1)) / period;
      } else {
        avgGain = (avgGain * (period - 1)) / period;
        avgLoss = (avgLoss * (period - 1) - difference) / period;
      }
    }

    if (avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    return 100 - 100 / (1 + rs);
  }

  private static calculateMACD(closes: number[]): { macdLine: number; signalLine: number; histogram: number } {
    if (closes.length < 26) {
      return { macdLine: 0, signalLine: 0, histogram: 0 };
    }

    const ema12History: number[] = [];
    const ema26History: number[] = [];
    const macdHistory: number[] = [];

    // Calculate EMA 12 and 26 for the entire series to accurately compute signal line
    let ema12 = this.calculateSMA(closes.slice(0, 12), 12);
    let ema26 = this.calculateSMA(closes.slice(0, 26), 26);

    const k12 = 2 / 13;
    const k26 = 2 / 27;

    for (let i = 0; i < closes.length; i++) {
      if (i >= 12) {
        ema12 = closes[i] * k12 + ema12 * (1 - k12);
      }
      if (i >= 26) {
        ema26 = closes[i] * k26 + ema26 * (1 - k26);
      }
      
      ema12History.push(ema12);
      ema26History.push(ema26);

      if (i >= 26) {
        macdHistory.push(ema12 - ema26);
      }
    }

    // Now calculate 9-period EMA of MACD history
    const macdLine = macdHistory[macdHistory.length - 1] || 0;
    const signalLine = this.calculateEMA(macdHistory, 9);
    const histogram = macdLine - signalLine;

    return { macdLine, signalLine, histogram };
  }

  private static calculateBollingerBands(closes: number[], period: number = 20, stdDevMultiplier: number = 2): { upper: number; middle: number; lower: number } {
    if (closes.length < period) {
      return { upper: 0, middle: 0, lower: 0 };
    }

    const middle = this.calculateSMA(closes, period);
    const slice = closes.slice(-period);
    
    // Variance
    const sum = slice.reduce((a, b) => a + b, 0);
    const mean = sum / period;
    const variance = slice.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / period;
    const stdDev = Math.sqrt(variance);

    const upper = middle + stdDevMultiplier * stdDev;
    const lower = middle - stdDevMultiplier * stdDev;

    return { upper, middle, lower };
  }

  private static calculateATR(highs: number[], lows: number[], closes: number[], period: number = 14): number {
    if (closes.length < period + 1) return 0;
    
    const trueRanges: number[] = [];
    for (let i = 1; i < closes.length; i++) {
      const h = highs[i];
      const l = lows[i];
      const prevC = closes[i - 1];

      const tr = Math.max(h - l, Math.abs(h - prevC), Math.abs(l - prevC));
      trueRanges.push(tr);
    }

    return this.calculateEMA(trueRanges, period);
  }

  private static calculateADX(highs: number[], lows: number[], closes: number[], period: number = 14): number {
    if (closes.length < period + 1) return 20;

    const len = closes.length;
    const tr: number[] = [];
    const plusDM: number[] = [];
    const minusDM: number[] = [];

    for (let i = 1; i < len; i++) {
      const upMove = highs[i] - highs[i - 1];
      const downMove = lows[i - 1] - lows[i];

      tr.push(Math.max(highs[i] - lows[i], Math.abs(highs[i] - closes[i - 1]), Math.abs(lows[i] - closes[i - 1])));

      if (upMove > downMove && upMove > 0) {
        plusDM.push(upMove);
      } else {
        plusDM.push(0);
      }

      if (downMove > upMove && downMove > 0) {
        minusDM.push(downMove);
      } else {
        minusDM.push(0);
      }
    }

    const smoothedTR = this.calculateEMA(tr, period);
    const smoothedPlusDM = this.calculateEMA(plusDM, period);
    const smoothedMinusDM = this.calculateEMA(minusDM, period);

    if (smoothedTR === 0) return 20;

    const plusDI = (smoothedPlusDM / smoothedTR) * 100;
    const minusDI = (smoothedMinusDM / smoothedTR) * 100;

    const dxHistory: number[] = [];
    for (let i = 0; i < plusDM.length; i++) {
      const sum = plusDI + minusDI;
      const diff = Math.abs(plusDI - minusDI);
      const dx = sum === 0 ? 0 : (diff / sum) * 100;
      dxHistory.push(dx);
    }

    return this.calculateEMA(dxHistory, period);
  }

  private static findSupportResistance(history: HistoricalPrice[]): { support: number; resistance: number } {
    const closes = history.map((h) => h.close);
    const currentPrice = closes[closes.length - 1];

    // Simple local min/max over the last 100 days
    const recentHistory = history.slice(-100);
    const recentHighs = recentHistory.map((h) => h.high);
    const recentLows = recentHistory.map((h) => h.low);

    // Filter local peaks
    const maxHigh = Math.max(...recentHighs);
    const minLow = Math.min(...recentLows);

    // Approximate levels close to current price
    // Resistance: closest peak above current price
    // Support: closest trough below current price
    let resistance = maxHigh;
    let support = minLow;

    // Use pivot points standard calculation if local min/max are too wide
    const lastDay = history[history.length - 1];
    const pivot = (lastDay.high + lastDay.low + lastDay.close) / 3;
    const r1 = 2 * pivot - lastDay.low;
    const s1 = 2 * pivot - lastDay.high;

    // Return reasonable fallback if min/max equals current price
    if (resistance <= currentPrice) {
      resistance = r1 > currentPrice ? r1 : currentPrice * 1.05;
    }
    if (support >= currentPrice) {
      support = s1 < currentPrice ? s1 : currentPrice * 0.95;
    }

    return { support, resistance };
  }

  private static getDefaultIndicators(history: HistoricalPrice[]): TechnicalIndicators {
    const currentPrice = history[history.length - 1]?.close || 100;
    return {
      rsi: 50,
      macdLine: 0,
      signalLine: 0,
      macdHistogram: 0,
      ema20: currentPrice,
      ema50: currentPrice,
      ema200: currentPrice,
      sma50: currentPrice,
      bbUpper: currentPrice * 1.05,
      bbMiddle: currentPrice,
      bbLower: currentPrice * 0.95,
      atr: currentPrice * 0.02,
      adx: 20,
      supportLevel: currentPrice * 0.95,
      resistanceLevel: currentPrice * 1.05,
      trendDirection: 'NEUTRAL',
      momentum: 'HOLD',
      goldenCross: false,
      deathCross: false,
      volumeSignal: 'NORMAL',
      technicalScore: 50,
    };
  }
}
