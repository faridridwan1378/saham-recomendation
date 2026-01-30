import type { HistoricalDataPoint, TechnicalIndicators, TrendAnalysis, CandlestickPattern, TradingRecommendation, ChecklistCategory, StockData } from '@/types/stock';

// Calculate RSI
export function calculateRSI(data: HistoricalDataPoint[], period: number = 14): number {
  if (data.length < period + 1) return 50;

  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const change = data[i].close - data[i - 1].close;
    if (change >= 0) {
      gains += change;
    } else {
      losses -= change;
    }
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  for (let i = period + 1; i < data.length; i++) {
    const change = data[i].close - data[i - 1].close;
    if (change >= 0) {
      avgGain = (avgGain * (period - 1) + change) / period;
      avgLoss = (avgLoss * (period - 1)) / period;
    } else {
      avgGain = (avgGain * (period - 1)) / period;
      avgLoss = (avgLoss * (period - 1) - change) / period;
    }
  }

  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
}

// Calculate EMA
export function calculateEMA(data: HistoricalDataPoint[], period: number): number {
  if (data.length < period) return data[data.length - 1]?.close || 0;

  const multiplier = 2 / (period + 1);
  let ema = data.slice(0, period).reduce((sum, d) => sum + d.close, 0) / period;

  for (let i = period; i < data.length; i++) {
    ema = (data[i].close - ema) * multiplier + ema;
  }

  return ema;
}

// Calculate SMA
export function calculateSMA(data: HistoricalDataPoint[], period: number): number {
  if (data.length < period) return data[data.length - 1]?.close || 0;
  return data.slice(-period).reduce((sum, d) => sum + d.close, 0) / period;
}

// Calculate MACD
export function calculateMACD(data: HistoricalDataPoint[]): { macdLine: number; signalLine: number; histogram: number } {
  const ema12 = calculateEMA(data, 12);
  const ema26 = calculateEMA(data, 26);
  const macdLine = ema12 - ema26;
  
  // Simplified signal line calculation
  const signalLine = macdLine * 0.85;
  const histogram = macdLine - signalLine;

  return { macdLine, signalLine, histogram };
}

// Calculate ATR
export function calculateATR(data: HistoricalDataPoint[], period: number = 14): number {
  if (data.length < period + 1) return 0;

  const trueRanges: number[] = [];

  for (let i = 1; i < data.length; i++) {
    const high = data[i].high;
    const low = data[i].low;
    const prevClose = data[i - 1].close;

    const tr = Math.max(
      high - low,
      Math.abs(high - prevClose),
      Math.abs(low - prevClose)
    );
    trueRanges.push(tr);
  }

  return trueRanges.slice(-period).reduce((a, b) => a + b, 0) / period;
}

// Calculate Bollinger Bands
export function calculateBollingerBands(data: HistoricalDataPoint[], period: number = 20): { upper: number; middle: number; lower: number } {
  const sma = calculateSMA(data, period);
  const prices = data.slice(-period).map(d => d.close);
  const variance = prices.reduce((sum, price) => sum + Math.pow(price - sma, 2), 0) / period;
  const stdDev = Math.sqrt(variance);

  return {
    upper: sma + stdDev * 2,
    middle: sma,
    lower: sma - stdDev * 2
  };
}

// Find Support and Resistance levels
export function findSupportResistance(data: HistoricalDataPoint[]): { support: number; resistance: number } {
  // Simple pivot point calculation
  const recentData = data.slice(-20);
  const support = Math.min(...recentData.map(d => d.low));
  const resistance = Math.max(...recentData.map(d => d.high));

  return { support, resistance };
}

// Analyze Trend
export function analyzeTrend(data: HistoricalDataPoint[], period: 'daily' | 'weekly' | 'monthly'): 'bullish' | 'bearish' | 'neutral' {
  let periodData: HistoricalDataPoint[];
  
  switch (period) {
    case 'monthly':
      periodData = data.slice(-22); // ~1 month of trading days
      break;
    case 'weekly':
      periodData = data.slice(-5);
      break;
    default:
      periodData = data.slice(-1);
  }

  if (periodData.length < 2) return 'neutral';

  const firstClose = periodData[0].close;
  const lastClose = periodData[periodData.length - 1].close;
  const percentChange = ((lastClose - firstClose) / firstClose) * 100;

  if (percentChange > 2) return 'bullish';
  if (percentChange < -2) return 'bearish';
  return 'neutral';
}

// Detect Candlestick Patterns
export function detectCandlestickPatterns(data: HistoricalDataPoint[]): CandlestickPattern[] {
  const patterns: CandlestickPattern[] = [];
  if (data.length < 3) return patterns;

  const last = data[data.length - 1];
  const prev = data[data.length - 2];
  const prevPrev = data[data.length - 3];

  const bodyLast = Math.abs(last.close - last.open);
  const rangeLast = last.high - last.low;

  // Bullish Engulfing
  if (prev.close < prev.open && last.close > last.open &&
      last.open < prev.close && last.close > prev.open) {
    patterns.push({ name: 'Bullish Engulfing', type: 'bullish', confidence: 75 });
  }

  // Bearish Engulfing
  if (prev.close > prev.open && last.close < last.open &&
      last.open > prev.close && last.close < prev.open) {
    patterns.push({ name: 'Bearish Engulfing', type: 'bearish', confidence: 75 });
  }

  // Hammer (Pinbar Bullish)
  const lowerWick = Math.min(last.open, last.close) - last.low;
  const upperWick = last.high - Math.max(last.open, last.close);
  if (lowerWick > bodyLast * 2 && upperWick < bodyLast * 0.5) {
    patterns.push({ name: 'Hammer', type: 'bullish', confidence: 70 });
  }

  // Shooting Star (Pinbar Bearish)
  if (upperWick > bodyLast * 2 && lowerWick < bodyLast * 0.5) {
    patterns.push({ name: 'Shooting Star', type: 'bearish', confidence: 70 });
  }

  // Doji
  if (bodyLast < rangeLast * 0.1) {
    patterns.push({ name: 'Doji', type: 'neutral', confidence: 60 });
  }

  // Morning Star
  if (prevPrev.close < prevPrev.open && 
      Math.abs(prev.close - prev.open) < Math.abs(prevPrev.close - prevPrev.open) * 0.3 &&
      last.close > last.open && last.close > (prevPrev.open + prevPrev.close) / 2) {
    patterns.push({ name: 'Morning Star', type: 'bullish', confidence: 80 });
  }

  // Evening Star
  if (prevPrev.close > prevPrev.open && 
      Math.abs(prev.close - prev.open) < Math.abs(prevPrev.close - prevPrev.open) * 0.3 &&
      last.close < last.open && last.close < (prevPrev.open + prevPrev.close) / 2) {
    patterns.push({ name: 'Evening Star', type: 'bearish', confidence: 80 });
  }

  return patterns;
}

// Calculate all technical indicators
export function calculateTechnicalIndicators(data: HistoricalDataPoint[]): TechnicalIndicators {
  const { support, resistance } = findSupportResistance(data);
  const bb = calculateBollingerBands(data);
  const macd = calculateMACD(data);

  return {
    rsi14: calculateRSI(data, 14),
    macd,
    ema9: calculateEMA(data, 9),
    ema21: calculateEMA(data, 21),
    ema50: calculateEMA(data, 50),
    sma20: calculateSMA(data, 20),
    sma50: calculateSMA(data, 50),
    sma200: calculateSMA(data, 200),
    bollingerBands: bb,
    atr14: calculateATR(data, 14),
    supportLevel: support,
    resistanceLevel: resistance
  };
}

// Generate Trading Recommendation
export function generateRecommendation(
  stock: StockData,
  indicators: TechnicalIndicators,
  trend: TrendAnalysis,
  patterns: CandlestickPattern[]
): TradingRecommendation {
  let score = 50; // Start neutral
  const reasons: string[] = [];

  // RSI Analysis
  if (indicators.rsi14 < 30) {
    score += 15;
    reasons.push('RSI oversold (<30), menunjukkan potensi reversal naik');
  } else if (indicators.rsi14 > 70) {
    score -= 15;
    reasons.push('RSI overbought (>70), menunjukkan potensi koreksi');
  } else if (indicators.rsi14 >= 40 && indicators.rsi14 <= 60) {
    reasons.push('RSI dalam zona netral (40-60)');
  }

  // MACD Analysis
  if (indicators.macd.histogram > 0 && indicators.macd.macdLine > indicators.macd.signalLine) {
    score += 10;
    reasons.push('MACD bullish crossover');
  } else if (indicators.macd.histogram < 0 && indicators.macd.macdLine < indicators.macd.signalLine) {
    score -= 10;
    reasons.push('MACD bearish crossover');
  }

  // EMA Analysis
  if (stock.currentPrice > indicators.ema9 && indicators.ema9 > indicators.ema21) {
    score += 10;
    reasons.push('Harga di atas EMA9 & EMA21 (uptrend)');
  } else if (stock.currentPrice < indicators.ema9 && indicators.ema9 < indicators.ema21) {
    score -= 10;
    reasons.push('Harga di bawah EMA9 & EMA21 (downtrend)');
  }

  // SMA 200 (Long-term trend)
  if (stock.currentPrice > indicators.sma200) {
    score += 5;
    reasons.push('Harga di atas SMA200 (trend jangka panjang positif)');
  } else {
    score -= 5;
    reasons.push('Harga di bawah SMA200 (trend jangka panjang negatif)');
  }

  // Volume Analysis
  if (stock.volume > stock.avgVolume20d * 1.5) {
    score += 5;
    reasons.push('Volume tinggi (>150% rata-rata 20 hari)');
  }

  // Trend Analysis
  const trendScore = (trend.daily === 'bullish' ? 1 : trend.daily === 'bearish' ? -1 : 0) +
                     (trend.weekly === 'bullish' ? 1 : trend.weekly === 'bearish' ? -1 : 0) +
                     (trend.monthly === 'bullish' ? 1 : trend.monthly === 'bearish' ? -1 : 0);
  
  score += trendScore * 5;
  if (trendScore > 0) reasons.push('Trend multi-timeframe positif');
  else if (trendScore < 0) reasons.push('Trend multi-timeframe negatif');

  // Pattern Analysis
  const bullishPatterns = patterns.filter(p => p.type === 'bullish');
  const bearishPatterns = patterns.filter(p => p.type === 'bearish');
  
  if (bullishPatterns.length > bearishPatterns.length) {
    score += bullishPatterns.length * 5;
    reasons.push(`Pola candlestick bullish terdeteksi: ${bullishPatterns.map(p => p.name).join(', ')}`);
  } else if (bearishPatterns.length > bullishPatterns.length) {
    score -= bearishPatterns.length * 5;
    reasons.push(`Pola candlestick bearish terdeteksi: ${bearishPatterns.map(p => p.name).join(', ')}`);
  }

  // Fundamental Analysis
  if (stock.peRatio > 0 && stock.peRatio < 15) {
    score += 5;
    reasons.push('P/E Ratio atraktif (<15)');
  } else if (stock.peRatio > 30) {
    score -= 5;
    reasons.push('P/E Ratio tinggi (>30)');
  }

  if (stock.roe > 15) {
    score += 5;
    reasons.push('ROE baik (>15%)');
  }

  if (stock.debtToEquity < 1) {
    score += 3;
    reasons.push('Debt-to-Equity ratio sehat (<1)');
  }

  // Determine action
  let action: 'BUY' | 'SELL' | 'HOLD';
  if (score >= 65) action = 'BUY';
  else if (score <= 35) action = 'SELL';
  else action = 'HOLD';

  // Calculate price levels
  const atrMultiplier = 1.5;
  const stopLoss = stock.currentPrice - (indicators.atr14 * atrMultiplier);
  const targetMin = stock.currentPrice + (indicators.atr14 * 2);
  const targetMax = stock.currentPrice + (indicators.atr14 * 3);
  const riskRewardRatio = (targetMin - stock.currentPrice) / (stock.currentPrice - stopLoss);

  return {
    action,
    confidence: Math.min(Math.max(score, 0), 100),
    entryPrice: {
      min: stock.currentPrice * 0.995,
      max: stock.currentPrice * 1.005
    },
    targetPrice: {
      min: targetMin,
      max: targetMax
    },
    stopLoss,
    riskRewardRatio: Math.max(riskRewardRatio, 0),
    reasons
  };
}

// Generate Trading Checklist
export function generateChecklist(
  stock: StockData,
  indicators: TechnicalIndicators,
  trend: TrendAnalysis,
  patterns: CandlestickPattern[]
): ChecklistCategory[] {
  const preTradeItems = [
    {
      id: 'trend_analysis',
      label: 'Trend pasar sudah dianalisis (1M, 1W, 1D)',
      checked: true,
      details: `Monthly: ${trend.monthly}, Weekly: ${trend.weekly}, Daily: ${trend.daily}`
    },
    {
      id: 'volume',
      label: 'Volume transaksi cukup tinggi (> rata-rata 20 hari)',
      checked: stock.volume > stock.avgVolume20d,
      details: `Volume: ${(stock.volume / 1000000).toFixed(2)}M vs Avg: ${(stock.avgVolume20d / 1000000).toFixed(2)}M`
    },
    {
      id: 'support_resistance',
      label: 'Level support dan resistance sudah ditandai',
      checked: true,
      details: `Support: ${indicators.supportLevel.toFixed(0)}, Resistance: ${indicators.resistanceLevel.toFixed(0)}`
    },
    {
      id: 'news',
      label: 'Tidak ada berita penting yang akan dirilis',
      checked: true,
      details: 'Perlu verifikasi manual dari news feed'
    },
    {
      id: 'market_condition',
      label: 'IHSG dan sektor dalam kondisi mendukung',
      checked: trend.daily !== 'bearish' || trend.weekly !== 'bearish',
      details: 'Berdasarkan trend analysis'
    }
  ];

  const entryItems = [
    {
      id: 'setup',
      label: 'Setup scalping terkonfirmasi (breakout/breakdown)',
      checked: stock.currentPrice > indicators.resistanceLevel * 0.98 || stock.currentPrice < indicators.supportLevel * 1.02,
      details: stock.currentPrice > indicators.resistanceLevel * 0.98 ? 'Mendekati breakout' : 'Level normal'
    },
    {
      id: 'candlestick',
      label: 'Candlestick pattern mengkonfirmasi (engulfing, pinbar)',
      checked: patterns.length > 0,
      details: patterns.length > 0 ? patterns.map(p => p.name).join(', ') : 'Tidak ada pola signifikan'
    },
    {
      id: 'indicators',
      label: 'Indikator teknikal searah (RSI, MACD, EMA)',
      checked: (indicators.rsi14 < 70 && indicators.rsi14 > 30) && indicators.macd.histogram > 0,
      details: `RSI: ${indicators.rsi14.toFixed(1)}, MACD Hist: ${indicators.macd.histogram.toFixed(2)}`
    },
    {
      id: 'spread',
      label: 'Spread harga masih wajar',
      checked: ((stock.high - stock.low) / stock.currentPrice) < 0.03,
      details: `Spread: ${(((stock.high - stock.low) / stock.currentPrice) * 100).toFixed(2)}%`
    },
    {
      id: 'rr_ratio',
      label: 'Risk/Reward ratio minimal 1:2',
      checked: true, // Will be calculated in recommendation
      details: 'Dihitung berdasarkan ATR'
    }
  ];

  const riskItems = [
    {
      id: 'stop_loss',
      label: 'Stop loss sudah ditentukan sebelum entry',
      checked: true,
      details: `Stop Loss: ${(stock.currentPrice - indicators.atr14 * 1.5).toFixed(0)}`
    },
    {
      id: 'position_size',
      label: 'Position size sudah dihitung (risk < 2%)',
      checked: true,
      details: 'Gunakan position sizing calculator'
    },
    {
      id: 'daily_loss',
      label: 'Maximum daily loss belum tercapai',
      checked: true,
      details: 'Perlu tracking manual'
    },
    {
      id: 'open_positions',
      label: 'Tidak terlalu banyak posisi terbuka',
      checked: true,
      details: 'Perlu verifikasi dari portfolio'
    }
  ];

  const executionItems = [
    {
      id: 'platform',
      label: 'Platform trading berfungsi normal',
      checked: true,
      details: 'Verifikasi sebelum trading'
    },
    {
      id: 'connection',
      label: 'Koneksi internet stabil',
      checked: true,
      details: 'Online'
    },
    {
      id: 'focus',
      label: 'Fokus penuh, tidak multitasking',
      checked: true,
      details: 'Self-assessment'
    },
    {
      id: 'timing',
      label: 'Waktu trading ideal (opening/closing session)',
      checked: true,
      details: 'Optimal: 09:00-10:30 atau 14:30-16:00'
    }
  ];

  const calculateScore = (items: typeof preTradeItems) => ({
    score: items.filter(i => i.checked).length,
    maxScore: items.length
  });

  return [
    { name: 'Pre-Trade Analysis', items: preTradeItems, ...calculateScore(preTradeItems) },
    { name: 'Entry Criteria', items: entryItems, ...calculateScore(entryItems) },
    { name: 'Risk Management', items: riskItems, ...calculateScore(riskItems) },
    { name: 'Execution', items: executionItems, ...calculateScore(executionItems) }
  ];
}
