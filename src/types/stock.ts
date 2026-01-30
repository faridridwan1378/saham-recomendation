export interface StockInfo {
  symbol: string;
  name: string;
  sector: string;
}

export interface StockData {
  symbol: string;
  name: string;
  sector?: string;
  currentPrice: number;
  previousClose: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  avgVolume20d: number;
  marketCap: number;
  peRatio: number;
  pbRatio: number;
  eps: number;
  roe: number;
  debtToEquity: number;
  dividendYield: number;
  beta: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  historicalData: HistoricalDataPoint[];
}

export interface HistoricalDataPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TechnicalIndicators {
  rsi14: number;
  macd: {
    macdLine: number;
    signalLine: number;
    histogram: number;
  };
  ema9: number;
  ema21: number;
  ema50: number;
  sma20: number;
  sma50: number;
  sma200: number;
  bollingerBands: {
    upper: number;
    middle: number;
    lower: number;
  };
  atr14: number;
  supportLevel: number;
  resistanceLevel: number;
}

export interface TrendAnalysis {
  daily: 'bullish' | 'bearish' | 'neutral';
  weekly: 'bullish' | 'bearish' | 'neutral';
  monthly: 'bullish' | 'bearish' | 'neutral';
}

export interface CandlestickPattern {
  name: string;
  type: 'bullish' | 'bearish' | 'neutral';
  confidence: number;
}

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
  details?: string;
}

export interface ChecklistCategory {
  name: string;
  items: ChecklistItem[];
  score: number;
  maxScore: number;
}

export interface TradingRecommendation {
  action: 'BUY' | 'SELL' | 'HOLD';
  confidence: number;
  entryPrice: { min: number; max: number };
  targetPrice: { min: number; max: number };
  stopLoss: number;
  riskRewardRatio: number;
  reasons: string[];
}
