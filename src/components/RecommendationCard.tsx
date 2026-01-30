import { TrendingUp, TrendingDown, Minus, AlertTriangle, Target, Shield } from 'lucide-react';
import type { TradingRecommendation, StockData } from '@/types/stock';
import { cn } from '@/utils/cn';

interface RecommendationCardProps {
  recommendation: TradingRecommendation;
  stock: StockData;
}

export function RecommendationCard({ recommendation, stock }: RecommendationCardProps) {
  const getActionColor = () => {
    switch (recommendation.action) {
      case 'BUY': return 'from-green-500 to-emerald-600';
      case 'SELL': return 'from-red-500 to-rose-600';
      default: return 'from-yellow-500 to-amber-600';
    }
  };

  const getActionIcon = () => {
    switch (recommendation.action) {
      case 'BUY': return <TrendingUp className="w-8 h-8" />;
      case 'SELL': return <TrendingDown className="w-8 h-8" />;
      default: return <Minus className="w-8 h-8" />;
    }
  };

  const priceChange = stock.currentPrice - stock.previousClose;
  const priceChangePercent = (priceChange / stock.previousClose) * 100;

  return (
    <div className="bg-gray-800 rounded-xl overflow-hidden">
      {/* Header with Recommendation */}
      <div className={cn(
        "bg-gradient-to-r p-6 text-white",
        getActionColor()
      )}>
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              {getActionIcon()}
              <div>
                <h2 className="text-3xl font-bold">{recommendation.action}</h2>
                <p className="text-white/80 text-sm">Rekomendasi Trading</p>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-white/80">Confidence Level</div>
            <div className="text-4xl font-bold">{recommendation.confidence}%</div>
          </div>
        </div>
      </div>

      {/* Price Information */}
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-gray-400 text-sm">Harga Saat Ini</p>
            <p className="text-3xl font-bold text-white">
              Rp {stock.currentPrice.toLocaleString()}
            </p>
          </div>
          <div className={cn(
            "px-4 py-2 rounded-lg text-lg font-semibold",
            priceChange >= 0 ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
          )}>
            {priceChange >= 0 ? '+' : ''}{priceChange.toLocaleString()} ({priceChangePercent.toFixed(2)}%)
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="bg-gray-700/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs">Open</p>
            <p className="text-white font-medium">Rp {stock.open.toLocaleString()}</p>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs">High</p>
            <p className="text-green-400 font-medium">Rp {stock.high.toLocaleString()}</p>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-3">
            <p className="text-gray-400 text-xs">Low</p>
            <p className="text-red-400 font-medium">Rp {stock.low.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Trading Levels */}
      <div className="p-6 border-b border-gray-700">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-blue-400" />
          Level Trading
        </h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-blue-500/10 rounded-lg border border-blue-500/30">
            <div>
              <p className="text-blue-400 text-sm font-medium">Entry Zone</p>
              <p className="text-gray-400 text-xs">Range harga masuk optimal</p>
            </div>
            <p className="text-white font-bold">
              Rp {Math.round(recommendation.entryPrice.min).toLocaleString()} - {Math.round(recommendation.entryPrice.max).toLocaleString()}
            </p>
          </div>

          <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg border border-green-500/30">
            <div>
              <p className="text-green-400 text-sm font-medium">Target Price</p>
              <p className="text-gray-400 text-xs">Target take profit</p>
            </div>
            <p className="text-white font-bold">
              Rp {Math.round(recommendation.targetPrice.min).toLocaleString()} - {Math.round(recommendation.targetPrice.max).toLocaleString()}
            </p>
          </div>

          <div className="flex items-center justify-between p-3 bg-red-500/10 rounded-lg border border-red-500/30">
            <div>
              <p className="text-red-400 text-sm font-medium">Stop Loss</p>
              <p className="text-gray-400 text-xs">Batasan kerugian maksimal</p>
            </div>
            <p className="text-white font-bold">
              Rp {Math.round(recommendation.stopLoss).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Risk/Reward */}
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center gap-2 mb-3">
          <Shield className="w-5 h-5 text-purple-400" />
          <h3 className="text-white font-semibold">Risk/Reward Ratio</h3>
        </div>
        <div className="flex items-center gap-4">
          <div className={cn(
            "text-3xl font-bold",
            recommendation.riskRewardRatio >= 2 ? "text-green-400" :
            recommendation.riskRewardRatio >= 1 ? "text-yellow-400" : "text-red-400"
          )}>
            1:{recommendation.riskRewardRatio.toFixed(2)}
          </div>
          <div className={cn(
            "px-3 py-1 rounded-full text-sm",
            recommendation.riskRewardRatio >= 2 ? "bg-green-500/20 text-green-400" :
            recommendation.riskRewardRatio >= 1 ? "bg-yellow-500/20 text-yellow-400" :
            "bg-red-500/20 text-red-400"
          )}>
            {recommendation.riskRewardRatio >= 2 ? 'Optimal' :
             recommendation.riskRewardRatio >= 1 ? 'Acceptable' : 'High Risk'}
          </div>
        </div>
      </div>

      {/* Analysis Reasons */}
      <div className="p-6">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-5 h-5 text-amber-400" />
          <h3 className="text-white font-semibold">Alasan Analisis</h3>
        </div>
        <ul className="space-y-2">
          {recommendation.reasons.map((reason, index) => (
            <li key={index} className="flex items-start gap-2 text-gray-300 text-sm">
              <span className="text-blue-400 mt-1">•</span>
              {reason}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
