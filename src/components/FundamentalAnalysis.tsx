import { DollarSign, PieChart, Percent, Building2 } from 'lucide-react';
import type { StockData } from '@/types/stock';
import { cn } from '@/utils/cn';

interface FundamentalAnalysisProps {
  stock: StockData;
}

export function FundamentalAnalysis({ stock }: FundamentalAnalysisProps) {
  const getRatioStatus = (value: number, thresholds: { good: number; bad: number; lowerIsBetter?: boolean }) => {
    if (thresholds.lowerIsBetter) {
      if (value <= thresholds.good) return { status: 'good', color: 'text-green-400' };
      if (value >= thresholds.bad) return { status: 'bad', color: 'text-red-400' };
      return { status: 'neutral', color: 'text-yellow-400' };
    }
    if (value >= thresholds.good) return { status: 'good', color: 'text-green-400' };
    if (value <= thresholds.bad) return { status: 'bad', color: 'text-red-400' };
    return { status: 'neutral', color: 'text-yellow-400' };
  };

  const metrics = [
    {
      label: 'P/E Ratio',
      value: stock.peRatio.toFixed(2),
      icon: DollarSign,
      description: 'Price to Earnings Ratio',
      ...getRatioStatus(stock.peRatio, { good: 15, bad: 30, lowerIsBetter: true })
    },
    {
      label: 'P/B Ratio',
      value: stock.pbRatio.toFixed(2),
      icon: Building2,
      description: 'Price to Book Ratio',
      ...getRatioStatus(stock.pbRatio, { good: 1.5, bad: 3, lowerIsBetter: true })
    },
    {
      label: 'EPS',
      value: `Rp ${stock.eps.toFixed(0)}`,
      icon: DollarSign,
      description: 'Earnings Per Share',
      ...getRatioStatus(stock.eps, { good: 500, bad: 100, lowerIsBetter: false })
    },
    {
      label: 'ROE',
      value: `${stock.roe.toFixed(1)}%`,
      icon: Percent,
      description: 'Return on Equity',
      ...getRatioStatus(stock.roe, { good: 15, bad: 8, lowerIsBetter: false })
    },
    {
      label: 'Debt/Equity',
      value: stock.debtToEquity.toFixed(2),
      icon: PieChart,
      description: 'Debt to Equity Ratio',
      ...getRatioStatus(stock.debtToEquity, { good: 0.5, bad: 1.5, lowerIsBetter: true })
    },
    {
      label: 'Dividend Yield',
      value: `${stock.dividendYield.toFixed(2)}%`,
      icon: Percent,
      description: 'Yield dividen tahunan',
      ...getRatioStatus(stock.dividendYield, { good: 3, bad: 1, lowerIsBetter: false })
    }
  ];

  return (
    <div className="bg-gray-800 rounded-xl p-4">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <PieChart className="w-5 h-5 text-purple-400" />
        Analisis Fundamental
      </h3>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {metrics.map((metric) => (
          <div key={metric.label} className="bg-gray-700/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <metric.icon className={cn("w-4 h-4", metric.color)} />
              <span className="text-gray-400 text-sm">{metric.label}</span>
            </div>
            <p className={cn("text-xl font-bold", metric.color)}>{metric.value}</p>
            <p className="text-gray-500 text-xs mt-1">{metric.description}</p>
          </div>
        ))}
      </div>

      {/* Additional Info */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="bg-gray-700/50 rounded-lg p-3">
          <p className="text-gray-400 text-sm mb-1">Market Cap</p>
          <p className="text-white font-bold">
            Rp {(stock.marketCap / 1000000000000).toFixed(2)} T
          </p>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-3">
          <p className="text-gray-400 text-sm mb-1">Beta</p>
          <p className={cn(
            "font-bold",
            stock.beta > 1.2 ? "text-red-400" : stock.beta < 0.8 ? "text-green-400" : "text-white"
          )}>
            {stock.beta.toFixed(2)}
          </p>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-3">
          <p className="text-gray-400 text-sm mb-1">52W High</p>
          <p className="text-green-400 font-bold">
            Rp {Math.round(stock.fiftyTwoWeekHigh).toLocaleString()}
          </p>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-3">
          <p className="text-gray-400 text-sm mb-1">52W Low</p>
          <p className="text-red-400 font-bold">
            Rp {Math.round(stock.fiftyTwoWeekLow).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Volume Analysis */}
      <div className="mt-4 bg-gray-700/50 rounded-lg p-4">
        <h4 className="text-white font-medium mb-3">Volume Analysis</h4>
        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-400 text-sm">Volume Hari Ini</span>
          <span className="text-white font-medium">{(stock.volume / 1000000).toFixed(2)}M</span>
        </div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-400 text-sm">Rata-rata 20 Hari</span>
          <span className="text-white font-medium">{(stock.avgVolume20d / 1000000).toFixed(2)}M</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-400 text-sm">Rasio Volume</span>
          <span className={cn(
            "font-medium",
            stock.volume > stock.avgVolume20d * 1.5 ? "text-green-400" :
            stock.volume < stock.avgVolume20d * 0.5 ? "text-red-400" : "text-white"
          )}>
            {(stock.volume / stock.avgVolume20d * 100).toFixed(0)}%
          </span>
        </div>
        <div className="mt-3 h-2 bg-gray-600 rounded-full overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              stock.volume > stock.avgVolume20d * 1.5 ? "bg-green-500" :
              stock.volume < stock.avgVolume20d * 0.5 ? "bg-red-500" : "bg-blue-500"
            )}
            style={{ width: `${Math.min((stock.volume / stock.avgVolume20d) * 50, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
