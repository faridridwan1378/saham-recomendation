import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, BarChart, Bar, ComposedChart, Line, ReferenceLine } from 'recharts';
import type { HistoricalDataPoint, TechnicalIndicators } from '@/types/stock';
import { calculateRSI } from '@/utils/stockAnalysis';

interface StockChartProps {
  data: HistoricalDataPoint[];
  indicators: TechnicalIndicators;
  chartType: 'price' | 'volume' | 'rsi';
}

export function StockChart({ data, indicators, chartType }: StockChartProps) {
  // Use last 60 data points for display
  const displayData = data.slice(-60);
  
  // Calculate moving averages for chart
  const chartData = displayData.map((d, i) => {
    const allDataToPoint = data.slice(0, data.length - displayData.length + i + 1);
    
    // Calculate SMA20
    let sma20 = null;
    if (allDataToPoint.length >= 20) {
      sma20 = allDataToPoint.slice(-20).reduce((sum, item) => sum + item.close, 0) / 20;
    }
    
    // Calculate EMA9
    let ema9 = null;
    if (allDataToPoint.length >= 9) {
      const multiplier = 2 / 10;
      ema9 = allDataToPoint.slice(-9).reduce((acc, item, idx) => {
        if (idx === 0) return item.close;
        return (item.close - acc) * multiplier + acc;
      }, allDataToPoint[allDataToPoint.length - 9].close);
    }
    
    return {
      ...d,
      sma20,
      ema9,
      // Color bars based on price movement
      volumeColor: d.close >= d.open ? '#10B981' : '#EF4444'
    };
  });

  // Calculate RSI for each point
  const rsiData = displayData.map((d, i) => {
    const allDataToPoint = data.slice(0, data.length - displayData.length + i + 1);
    const rsi = calculateRSI(allDataToPoint, 14);
    return {
      date: d.date,
      rsi,
      close: d.close
    };
  });

  // Custom tooltip component
  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-800 border border-gray-600 rounded-lg p-3 shadow-xl">
          <p className="text-gray-400 text-xs mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (chartType === 'volume') {
    return (
      <div className="space-y-2">
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis 
              dataKey="date" 
              tick={{ fill: '#9CA3AF', fontSize: 10 }}
              tickFormatter={(value) => value.slice(5)}
              interval="preserveStartEnd"
            />
            <YAxis 
              tick={{ fill: '#9CA3AF', fontSize: 10 }}
              tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey="volume" 
              name="Volume"
              radius={[2, 2, 0, 0]}
              fill="#60A5FA"
            />
          </BarChart>
        </ResponsiveContainer>
        <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
          <span>Rata-rata 20 hari: <span className="text-white font-medium">{(chartData.reduce((sum, d) => sum + d.volume, 0) / chartData.length / 1000000).toFixed(2)}M</span></span>
        </div>
      </div>
    );
  }

  if (chartType === 'rsi') {
    return (
      <div className="space-y-2">
        <ResponsiveContainer width="100%" height={200}>
          <ComposedChart data={rsiData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis 
              dataKey="date" 
              tick={{ fill: '#9CA3AF', fontSize: 10 }}
              tickFormatter={(value) => value.slice(5)}
              interval="preserveStartEnd"
            />
            <YAxis 
              domain={[0, 100]}
              tick={{ fill: '#9CA3AF', fontSize: 10 }}
              ticks={[0, 30, 50, 70, 100]}
            />
            <Tooltip content={<CustomTooltip />} />
            
            {/* Overbought zone */}
            <ReferenceLine y={70} stroke="#EF4444" strokeDasharray="5 5" />
            <ReferenceLine y={30} stroke="#10B981" strokeDasharray="5 5" />
            <ReferenceLine y={50} stroke="#6B7280" strokeDasharray="3 3" />
            
            <Area 
              type="monotone" 
              dataKey="rsi" 
              name="RSI"
              stroke="#F59E0B" 
              fill="#F59E0B" 
              fillOpacity={0.2}
              strokeWidth={2}
            />
          </ComposedChart>
        </ResponsiveContainer>
        <div className="flex items-center justify-center gap-6 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-red-500"></div>
            <span className="text-red-400">Overbought (&gt;70)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-green-500"></div>
            <span className="text-green-400">Oversold (&lt;30)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-amber-500/50"></div>
            <span className="text-amber-400">RSI (14)</span>
          </div>
        </div>
      </div>
    );
  }

  // Price chart with indicators
  return (
    <div className="space-y-2">
      <ResponsiveContainer width="100%" height={350}>
        <ComposedChart data={chartData}>
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis 
            dataKey="date" 
            tick={{ fill: '#9CA3AF', fontSize: 10 }}
            tickFormatter={(value) => value.slice(5)}
            interval="preserveStartEnd"
          />
          <YAxis 
            domain={['auto', 'auto']}
            tick={{ fill: '#9CA3AF', fontSize: 10 }}
            tickFormatter={(value) => value.toLocaleString()}
            width={70}
          />
          <Tooltip content={<CustomTooltip />} />
          
          {/* Support Line */}
          <ReferenceLine 
            y={indicators.supportLevel} 
            stroke="#10B981" 
            strokeDasharray="5 5" 
            label={{ value: 'Support', fill: '#10B981', fontSize: 10 }}
          />
          
          {/* Resistance Line */}
          <ReferenceLine 
            y={indicators.resistanceLevel} 
            stroke="#EF4444" 
            strokeDasharray="5 5" 
            label={{ value: 'Resistance', fill: '#EF4444', fontSize: 10 }}
          />
          
          {/* Price Area */}
          <Area 
            type="monotone" 
            dataKey="close" 
            name="Harga"
            stroke="#10B981" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorPrice)" 
          />
          
          {/* SMA 20 Line */}
          <Line 
            type="monotone" 
            dataKey="sma20" 
            name="SMA 20"
            stroke="#F59E0B" 
            strokeWidth={1.5}
            dot={false}
            connectNulls
          />
          
          {/* EMA 9 Line */}
          <Line 
            type="monotone" 
            dataKey="ema9" 
            name="EMA 9"
            stroke="#8B5CF6" 
            strokeWidth={1.5}
            dot={false}
            connectNulls
          />
        </ComposedChart>
      </ResponsiveContainer>
      
      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-green-500"></div>
          <span className="text-green-400">Harga</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-0.5 bg-amber-500"></div>
          <span className="text-amber-400">SMA 20</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-0.5 bg-purple-500"></div>
          <span className="text-purple-400">EMA 9</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-0.5 bg-green-500 border-dashed"></div>
          <span className="text-green-400">Support: Rp {indicators.supportLevel.toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-0.5 bg-red-500 border-dashed"></div>
          <span className="text-red-400">Resistance: Rp {indicators.resistanceLevel.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}
