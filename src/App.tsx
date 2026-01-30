import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Wifi, WifiOff, Clock, AlertCircle, TrendingUp, BarChart2, ClipboardCheck, BookOpen, Radio, Key, TrendingDown } from 'lucide-react';
import { StockSelector } from '@/components/StockSelector';
import { StockChart } from '@/components/StockChart';
import { RecommendationCard } from '@/components/RecommendationCard';
import { TechnicalIndicatorsPanel } from '@/components/TechnicalIndicators';
import { FundamentalAnalysis } from '@/components/FundamentalAnalysis';
import { TradingChecklist } from '@/components/TradingChecklist';
import { TokenSettings } from '@/components/TokenSettings';
import { fetchStockData, updateStockPrice, isMarketOpen, getMarketSession, clearCache, getDataSource, isAuthenticated, fetchMarketIndices, updateMarketIndices } from '@/services/stockService';
import type { MarketIndex } from '@/services/stockService';
import {
  calculateTechnicalIndicators,
  analyzeTrend,
  detectCandlestickPatterns,
  generateRecommendation,
  generateChecklist
} from '@/utils/stockAnalysis';
import type { StockData, TechnicalIndicators, TrendAnalysis, CandlestickPattern, TradingRecommendation, ChecklistCategory } from '@/types/stock';
import { cn } from '@/utils/cn';

type TabType = 'recommendation' | 'technical' | 'fundamental' | 'checklist';

export function App() {
  const [selectedSymbol, setSelectedSymbol] = useState('BBCA');
  const [stock, setStock] = useState<StockData | null>(null);
  const [indicators, setIndicators] = useState<TechnicalIndicators | null>(null);
  const [trend, setTrend] = useState<TrendAnalysis | null>(null);
  const [patterns, setPatterns] = useState<CandlestickPattern[]>([]);
  const [recommendation, setRecommendation] = useState<TradingRecommendation | null>(null);
  const [checklist, setChecklist] = useState<ChecklistCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [isOnline, setIsOnline] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('recommendation');
  const [chartType, setChartType] = useState<'price' | 'volume' | 'rsi'>('price');
  const [marketOpen, setMarketOpen] = useState(isMarketOpen());
  const [marketSession, setMarketSession] = useState(getMarketSession());
  const [dataSource, setDataSource] = useState<string>('Stockbit API');
  const [showTokenSettings, setShowTokenSettings] = useState(false);
  const [hasToken, setHasToken] = useState(isAuthenticated());
  const [marketIndices, setMarketIndices] = useState<MarketIndex[]>([]);
  const [indicesLoading, setIndicesLoading] = useState(true);

  // Load market indices
  const loadMarketIndices = useCallback(async () => {
    setIndicesLoading(true);
    try {
      const indices = await fetchMarketIndices();
      setMarketIndices(indices);
    } catch (err) {
      console.error('Failed to load market indices:', err);
    } finally {
      setIndicesLoading(false);
    }
  }, []);

  // Initial load of indices
  useEffect(() => {
    loadMarketIndices();
  }, [loadMarketIndices]);

  // Auto-refresh indices every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (!indicesLoading) {
        // Update with simulation
        setMarketIndices(prev => updateMarketIndices(prev));
      }
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [indicesLoading]);

  // Refresh indices every 2 minutes from API
  useEffect(() => {
    const interval = setInterval(() => {
      loadMarketIndices();
    }, 120000); // Every 2 minutes

    return () => clearInterval(interval);
  }, [loadMarketIndices]);

  const loadStockData = useCallback(async (symbol: string, forceRefresh: boolean = false) => {
    setLoading(true);
    setError(null);

    if (forceRefresh) {
      clearCache();
    }

    try {
      const data = await fetchStockData(symbol);
      setStock(data);
      
      // Get current data source
      setDataSource(getDataSource());

      // Calculate all analysis
      const technicalIndicators = calculateTechnicalIndicators(data.historicalData);
      setIndicators(technicalIndicators);

      const trendAnalysis: TrendAnalysis = {
        daily: analyzeTrend(data.historicalData, 'daily'),
        weekly: analyzeTrend(data.historicalData, 'weekly'),
        monthly: analyzeTrend(data.historicalData, 'monthly')
      };
      setTrend(trendAnalysis);

      const candlestickPatterns = detectCandlestickPatterns(data.historicalData);
      setPatterns(candlestickPatterns);

      const tradingRecommendation = generateRecommendation(
        data,
        technicalIndicators,
        trendAnalysis,
        candlestickPatterns
      );
      setRecommendation(tradingRecommendation);

      const tradingChecklist = generateChecklist(
        data,
        technicalIndicators,
        trendAnalysis,
        candlestickPatterns
      );
      setChecklist(tradingChecklist);

      setLastUpdate(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load stock data');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadStockData(selectedSymbol);
  }, [selectedSymbol, loadStockData]);

  // Real-time price update
  useEffect(() => {
    if (!stock) return;

    const interval = setInterval(() => {
      setStock(prev => prev ? updateStockPrice(prev) : null);
      setLastUpdate(new Date());
    }, 3000); // Update every 3 seconds

    return () => clearInterval(interval);
  }, [stock?.symbol]);

  // Auto-refresh data every 60 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (stock && !loading) {
        loadStockData(stock.symbol);
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [stock?.symbol, loading, loadStockData]);

  // Update market status
  useEffect(() => {
    const interval = setInterval(() => {
      setMarketOpen(isMarketOpen());
      setMarketSession(getMarketSession());
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, []);

  // Online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleRefresh = () => {
    loadStockData(selectedSymbol, true);
  };

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'recommendation', label: 'Rekomendasi', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'technical', label: 'Teknikal', icon: <BarChart2 className="w-4 h-4" /> },
    { id: 'fundamental', label: 'Fundamental', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'checklist', label: 'Checklist', icon: <ClipboardCheck className="w-4 h-4" /> }
  ];

  const getDataSourceInfo = () => {
    if (dataSource === 'Yahoo Finance') {
      return { label: 'Yahoo Finance (±15s delay)', color: 'text-green-400 bg-green-500/20' };
    } else if (dataSource === 'Stockbit API') {
      return { label: 'Stockbit API', color: 'text-blue-400 bg-blue-500/20' };
    } else if (dataSource.includes('Simulasi')) {
      return { label: 'Simulasi (Fallback)', color: 'text-yellow-400 bg-yellow-500/20' };
    }
    return { label: dataSource, color: 'text-gray-400 bg-gray-500/20' };
  };

  const sourceInfo = getDataSourceInfo();

  const handleTokenChange = () => {
    setHasToken(isAuthenticated());
    // Reload data with new token
    loadStockData(selectedSymbol, true);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Token Settings Modal */}
      {showTokenSettings && (
        <TokenSettings
          onClose={() => setShowTokenSettings(false)}
          onTokenChange={handleTokenChange}
        />
      )}
      {/* Market Indices Ticker */}
      <div className="bg-gray-950 border-b border-gray-800 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4">
          {indicesLoading && marketIndices.length === 0 ? (
            <div className="flex items-center gap-2 py-2">
              <RefreshCw className="w-3 h-3 text-gray-500 animate-spin" />
              <span className="text-gray-500 text-xs">Memuat data indeks...</span>
            </div>
          ) : marketIndices.length > 0 ? (
            <div className="flex items-center gap-1 py-2 overflow-x-auto" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
              <span className="text-gray-500 text-xs font-medium mr-2 flex-shrink-0">IDX:</span>
              {marketIndices.map((index) => (
                <div
                  key={index.symbol}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-lg flex-shrink-0 transition-all duration-300",
                    index.changePercent >= 0 
                      ? "bg-green-500/10 hover:bg-green-500/20" 
                      : "bg-red-500/10 hover:bg-red-500/20"
                  )}
                >
                  <span className="text-white font-semibold text-sm">{index.name}</span>
                  <span className="text-white font-bold text-sm">
                    {index.value.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <div className={cn(
                    "flex items-center gap-0.5 text-xs font-medium",
                    index.changePercent >= 0 ? "text-green-400" : "text-red-400"
                  )}>
                    {index.changePercent >= 0 ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    <span>
                      {index.changePercent >= 0 ? '+' : ''}{index.changePercent.toFixed(2)}%
                    </span>
                  </div>
                </div>
              ))}
              <div className="flex items-center gap-1 ml-2 text-gray-600 text-xs flex-shrink-0">
                <Clock className="w-3 h-3" />
                <span>{marketIndices[0]?.lastUpdate || '--:--'}</span>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">StockAdvisor Pro</h1>
                <p className="text-gray-400 text-sm">Rekomendasi Trading Saham Indonesia</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <StockSelector
                selectedSymbol={selectedSymbol}
                onSelect={setSelectedSymbol}
              />

              <button
                onClick={handleRefresh}
                disabled={loading}
                className={cn(
                  "p-2 rounded-lg bg-gray-700 hover:bg-gray-600 transition-colors",
                  loading && "opacity-50 cursor-not-allowed"
                )}
                title="Refresh data"
              >
                <RefreshCw className={cn("w-5 h-5 text-gray-300", loading && "animate-spin")} />
              </button>

              <button
                onClick={() => setShowTokenSettings(true)}
                className={cn(
                  "p-2 rounded-lg transition-colors flex items-center gap-2",
                  hasToken 
                    ? "bg-green-500/20 hover:bg-green-500/30 text-green-400" 
                    : "bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400"
                )}
                title={hasToken ? "Token Aktif - Klik untuk pengaturan" : "Set API Token"}
              >
                <Key className="w-5 h-5" />
                <span className="hidden sm:inline text-sm font-medium">
                  {hasToken ? 'Token Aktif' : 'Set Token'}
                </span>
              </button>
            </div>
          </div>

          {/* Status Bar */}
          <div className="flex flex-wrap items-center gap-3 mt-4 text-sm">
            {/* Connection Status */}
            <div className={cn(
              "flex items-center gap-1.5 px-2 py-1 rounded-full",
              isOnline ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
            )}>
              {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              <span>{isOnline ? 'Online' : 'Offline'}</span>
            </div>

            {/* Market Status */}
            <div className={cn(
              "flex items-center gap-1.5 px-2 py-1 rounded-full",
              marketOpen ? "bg-green-500/20 text-green-400" : "bg-orange-500/20 text-orange-400"
            )}>
              <Radio className="w-3 h-3" />
              <span className="hidden sm:inline">{marketSession}</span>
              <span className="sm:hidden">{marketOpen ? 'Open' : 'Closed'}</span>
            </div>

            {/* Data Source */}
            <div className={cn("flex items-center gap-1.5 px-2 py-1 rounded-full", sourceInfo.color)}>
              <div className="w-2 h-2 rounded-full bg-current animate-pulse" />
              <span>Data: {sourceInfo.label}</span>
            </div>

            {/* Last Update */}
            <div className="flex items-center gap-1.5 text-gray-400">
              <Clock className="w-3 h-3" />
              <span>Update: {lastUpdate.toLocaleTimeString('id-ID')}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {loading && !stock ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <RefreshCw className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
              <p className="text-gray-400">Memuat data saham...</p>
              <p className="text-gray-500 text-sm mt-2">📊 Primary: Yahoo Finance | 🔄 Fallback: Stockbit API</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <p className="text-red-400 mb-4">{error}</p>
              <button
                onClick={handleRefresh}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors"
              >
                Coba Lagi
              </button>
            </div>
          </div>
        ) : stock && indicators && trend && recommendation ? (
          <>
            {/* Price Header Card */}
            <div className="bg-gray-800 rounded-xl p-4 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-2xl font-bold text-white">{stock.symbol}</h2>
                    <span className={cn(
                      "px-2 py-1 rounded text-xs font-semibold",
                      recommendation.action === 'BUY' ? "bg-green-500/20 text-green-400" :
                      recommendation.action === 'SELL' ? "bg-red-500/20 text-red-400" :
                      "bg-yellow-500/20 text-yellow-400"
                    )}>
                      {recommendation.action}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm">{stock.name}</p>
                </div>
                
                <div className="text-right">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl font-bold text-white">
                      Rp {stock.currentPrice.toLocaleString()}
                    </span>
                    <span className={cn(
                      "px-3 py-1 rounded-lg text-sm font-semibold",
                      stock.currentPrice >= stock.previousClose 
                        ? "bg-green-500/20 text-green-400" 
                        : "bg-red-500/20 text-red-400"
                    )}>
                      {stock.currentPrice >= stock.previousClose ? '+' : ''}
                      {(stock.currentPrice - stock.previousClose).toLocaleString()} 
                      ({((stock.currentPrice - stock.previousClose) / stock.previousClose * 100).toFixed(2)}%)
                    </span>
                  </div>
                  <div className="flex gap-4 mt-2 text-sm text-gray-400">
                    <span>O: {stock.open.toLocaleString()}</span>
                    <span className="text-green-400">H: {stock.high.toLocaleString()}</span>
                    <span className="text-red-400">L: {stock.low.toLocaleString()}</span>
                    <span>Vol: {(stock.volume / 1000000).toFixed(2)}M</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex overflow-x-auto gap-2 mb-6 pb-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap",
                    activeTab === tab.id
                      ? "bg-blue-500 text-white"
                      : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white"
                  )}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Chart Section */}
            <div className="bg-gray-800 rounded-xl p-4 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">
                  Chart Harga - 3 Bulan Terakhir
                </h2>
                <div className="flex gap-2">
                  {(['price', 'volume', 'rsi'] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => setChartType(type)}
                      className={cn(
                        "px-3 py-1 rounded text-sm font-medium transition-colors capitalize",
                        chartType === type
                          ? "bg-blue-500 text-white"
                          : "bg-gray-700 text-gray-400 hover:bg-gray-600"
                      )}
                    >
                      {type === 'price' ? 'Harga' : type === 'volume' ? 'Volume' : 'RSI'}
                    </button>
                  ))}
                </div>
              </div>
              <StockChart
                data={stock.historicalData}
                indicators={indicators}
                chartType={chartType}
              />
            </div>

            {/* Content based on active tab */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {activeTab === 'recommendation' && (
                <>
                  <RecommendationCard recommendation={recommendation} stock={stock} />
                  <div className="space-y-6">
                    <TradingChecklist categories={checklist} />
                  </div>
                </>
              )}

              {activeTab === 'technical' && (
                <>
                  <TechnicalIndicatorsPanel
                    indicators={indicators}
                    trend={trend}
                    patterns={patterns}
                    currentPrice={stock.currentPrice}
                  />
                  <div className="space-y-6">
                    <RecommendationCard recommendation={recommendation} stock={stock} />
                  </div>
                </>
              )}

              {activeTab === 'fundamental' && (
                <>
                  <FundamentalAnalysis stock={stock} />
                  <RecommendationCard recommendation={recommendation} stock={stock} />
                </>
              )}

              {activeTab === 'checklist' && (
                <>
                  <TradingChecklist categories={checklist} />
                  <RecommendationCard recommendation={recommendation} stock={stock} />
                </>
              )}
            </div>

            {/* Data Source Info */}
            <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
              <div className="flex items-start gap-3">
                <Radio className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-blue-400 font-medium mb-1">🧱 Arsitektur Data Realtime</h4>
                  <div className="text-gray-400 text-sm space-y-1">
                    <p>
                      <span className="text-green-400 font-medium">✅ Primary:</span> Yahoo Finance (delay ±15 detik, legal & stabil)
                    </p>
                    <p>
                      <span className="text-blue-400 font-medium">🔄 Secondary:</span> Stockbit API (authenticated)
                    </p>
                    <p>
                      <span className="text-yellow-400 font-medium">⚡ Fallback:</span> Data simulasi
                    </p>
                    <p className="mt-2">
                      Interval tersedia: 1m, 2m, 5m, 15m (intraday) | Historical: 3 bulan
                    </p>
                    <p className="text-gray-500">
                      Saat ini menggunakan: <span className={dataSource === 'Yahoo Finance' ? 'text-green-400' : dataSource === 'Stockbit API' ? 'text-blue-400' : 'text-yellow-400'}>{dataSource}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="mt-4 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-yellow-400 font-medium mb-1">Disclaimer</h4>
                  <p className="text-gray-400 text-sm">
                    Asisten trading IDX ini hanya alat bantu analisis teknikal pribadi. Bukan rekomendasi investasi. 
                    Risiko transaksi sepenuhnya ditanggung pengguna.
                  </p>
                  <p className="text-gray-500 text-sm mt-2">
                    Pemilik: <span className="text-gray-300">Farid Ridwan</span> | <a href="mailto:farid.rdwan@gmail.com" className="text-blue-400 hover:text-blue-300 transition-colors">farid.rdwan@gmail.com</a>
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 border-t border-gray-700 mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm">
            © 2024 StockAdvisor Pro by Farid Ridwan. Data from Yahoo Finance & Stockbit API.
          </p>
          <p className="text-gray-500 text-xs mt-2">
            Indonesian Stock Exchange (IDX) | Primary: Yahoo Finance (±15s) | Fallback: Stockbit API | Update: 3 detik
          </p>
          <p className="text-gray-600 text-xs mt-1">
            <a href="mailto:farid.rdwan@gmail.com" className="hover:text-gray-400 transition-colors">farid.rdwan@gmail.com</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
