import { Activity, TrendingUp, TrendingDown, BarChart3 } from 'lucide-react';
import type { TechnicalIndicators as TechnicalIndicatorsType, TrendAnalysis, CandlestickPattern } from '@/types/stock';
import { cn } from '@/utils/cn';

interface TechnicalIndicatorsProps {
  indicators: TechnicalIndicatorsType;
  trend: TrendAnalysis;
  patterns: CandlestickPattern[];
  currentPrice: number;
}

export function TechnicalIndicatorsPanel({ indicators, trend, patterns, currentPrice }: TechnicalIndicatorsProps) {
  const getTrendIcon = (t: 'bullish' | 'bearish' | 'neutral') => {
    switch (t) {
      case 'bullish': return <TrendingUp className="w-4 h-4 text-green-400" />;
      case 'bearish': return <TrendingDown className="w-4 h-4 text-red-400" />;
      default: return <Activity className="w-4 h-4 text-yellow-400" />;
    }
  };

  const getTrendColor = (t: 'bullish' | 'bearish' | 'neutral') => {
    switch (t) {
      case 'bullish': return 'text-green-400 bg-green-500/20';
      case 'bearish': return 'text-red-400 bg-red-500/20';
      default: return 'text-yellow-400 bg-yellow-500/20';
    }
  };

  const getRSIStatus = (rsi: number) => {
    if (rsi >= 70) return { label: 'Overbought', color: 'text-red-400' };
    if (rsi <= 30) return { label: 'Oversold', color: 'text-green-400' };
    return { label: 'Neutral', color: 'text-gray-400' };
  };

  const rsiStatus = getRSIStatus(indicators.rsi14);

  return (
    <div className="bg-gray-800 rounded-xl p-4 space-y-6">
      {/* Trend Analysis */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
          <Activity className="w-5 h-5 text-blue-400" />
          Trend Analysis
        </h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Monthly', value: trend.monthly },
            { label: 'Weekly', value: trend.weekly },
            { label: 'Daily', value: trend.daily }
          ].map((t) => (
            <div key={t.label} className="bg-gray-700/50 rounded-lg p-3 text-center">
              <p className="text-gray-400 text-xs mb-1">{t.label}</p>
              <div className={cn("flex items-center justify-center gap-1 px-2 py-1 rounded-full text-sm font-medium", getTrendColor(t.value))}>
                {getTrendIcon(t.value)}
                <span className="capitalize">{t.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RSI */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-3">RSI (14)</h3>
        <div className="bg-gray-700/50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xl font-bold text-white">{indicators.rsi14.toFixed(1)}</span>
            <span className={cn("px-2 py-1 rounded text-sm", rsiStatus.color, "bg-gray-600")}>
              {rsiStatus.label}
            </span>
          </div>
          <div className="h-3 bg-gray-600 rounded-full overflow-hidden">
            <div 
              className={cn(
                "h-full rounded-full transition-all",
                indicators.rsi14 >= 70 ? "bg-red-500" :
                indicators.rsi14 <= 30 ? "bg-green-500" : "bg-blue-500"
              )}
              style={{ width: `${indicators.rsi14}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>0</span>
            <span>30</span>
            <span>50</span>
            <span>70</span>
            <span>100</span>
          </div>
        </div>
      </div>

      {/* MACD */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-3">MACD</h3>
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-gray-700/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-1">MACD Line</p>
            <p className={cn(
              "font-bold",
              indicators.macd.macdLine >= 0 ? "text-green-400" : "text-red-400"
            )}>
              {indicators.macd.macdLine.toFixed(2)}
            </p>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-1">Signal Line</p>
            <p className="text-blue-400 font-bold">{indicators.macd.signalLine.toFixed(2)}</p>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-1">Histogram</p>
            <p className={cn(
              "font-bold",
              indicators.macd.histogram >= 0 ? "text-green-400" : "text-red-400"
            )}>
              {indicators.macd.histogram.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Moving Averages */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-3">Moving Averages</h3>
        <div className="space-y-2">
          {[
            { label: 'EMA 9', value: indicators.ema9 },
            { label: 'EMA 21', value: indicators.ema21 },
            { label: 'SMA 20', value: indicators.sma20 },
            { label: 'SMA 50', value: indicators.sma50 },
            { label: 'SMA 200', value: indicators.sma200 }
          ].map((ma) => (
            <div key={ma.label} className="flex items-center justify-between bg-gray-700/50 rounded-lg p-2">
              <span className="text-gray-400 text-sm">{ma.label}</span>
              <div className="flex items-center gap-2">
                <span className="text-white font-medium">Rp {Math.round(ma.value).toLocaleString()}</span>
                {currentPrice > ma.value ? (
                  <span className="text-xs text-green-400 bg-green-500/20 px-2 py-0.5 rounded">Above</span>
                ) : (
                  <span className="text-xs text-red-400 bg-red-500/20 px-2 py-0.5 rounded">Below</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bollinger Bands */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-3">Bollinger Bands</h3>
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-gray-700/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-1">Upper</p>
            <p className="text-green-400 font-bold">Rp {Math.round(indicators.bollingerBands.upper).toLocaleString()}</p>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-1">Middle</p>
            <p className="text-blue-400 font-bold">Rp {Math.round(indicators.bollingerBands.middle).toLocaleString()}</p>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs mb-1">Lower</p>
            <p className="text-red-400 font-bold">Rp {Math.round(indicators.bollingerBands.lower).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Support & Resistance */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-3">Support & Resistance</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
            <p className="text-red-400 text-xs mb-1">Resistance</p>
            <p className="text-white font-bold text-lg">Rp {Math.round(indicators.resistanceLevel).toLocaleString()}</p>
          </div>
          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
            <p className="text-green-400 text-xs mb-1">Support</p>
            <p className="text-white font-bold text-lg">Rp {Math.round(indicators.supportLevel).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* ATR */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-3">ATR (14)</h3>
        <div className="bg-gray-700/50 rounded-lg p-3">
          <p className="text-white font-bold text-xl">Rp {Math.round(indicators.atr14).toLocaleString()}</p>
          <p className="text-gray-400 text-xs">Average True Range - Volatilitas harian</p>
        </div>
      </div>

      {/* Candlestick Patterns */}
      {patterns.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-purple-400" />
            Candlestick Patterns
          </h3>
          <div className="space-y-2">
            {patterns.map((pattern, index) => (
              <div key={index} className={cn(
                "flex items-center justify-between rounded-lg p-3",
                pattern.type === 'bullish' ? "bg-green-500/10 border border-green-500/30" :
                pattern.type === 'bearish' ? "bg-red-500/10 border border-red-500/30" :
                "bg-yellow-500/10 border border-yellow-500/30"
              )}>
                <div className="flex items-center gap-2">
                  {pattern.type === 'bullish' ? (
                    <TrendingUp className="w-4 h-4 text-green-400" />
                  ) : pattern.type === 'bearish' ? (
                    <TrendingDown className="w-4 h-4 text-red-400" />
                  ) : (
                    <Activity className="w-4 h-4 text-yellow-400" />
                  )}
                  <span className="text-white font-medium">{pattern.name}</span>
                </div>
                <span className={cn(
                  "text-sm px-2 py-1 rounded",
                  pattern.type === 'bullish' ? "text-green-400 bg-green-500/20" :
                  pattern.type === 'bearish' ? "text-red-400 bg-red-500/20" :
                  "text-yellow-400 bg-yellow-500/20"
                )}>
                  {pattern.confidence}% confidence
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
