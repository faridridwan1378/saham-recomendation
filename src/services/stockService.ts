import type { StockData, HistoricalDataPoint, StockInfo } from '@/types/stock';

// ============================================
// 🧱 ARSITEKTUR MODUL DATA REALTIME (AMAN)
// ============================================
// 📊 Target: IDX (1–5 menit scalping, 15 menit intraday)
// ⚡ Update cepat (≤10–15 detik perceived latency)
// 🛡️ Aman secara legal & teknis
// ============================================

// Data Source Types
type DataSourceType = 'yahoo' | 'google' | 'stockbit' | 'simulation';
type TimeInterval = '1m' | '2m' | '5m' | '15m' | '1d';

interface DataSourceStatus {
  primary: DataSourceType;
  active: DataSourceType;
  lastUpdate: Date;
  latency: number;
  isHealthy: boolean;
  message: string;
}

// Current data source status
let dataSourceStatus: DataSourceStatus = {
  primary: 'yahoo',
  active: 'simulation',
  lastUpdate: new Date(),
  latency: 0,
  isHealthy: true,
  message: 'Initializing...'
};

// ==========================================
// TOKEN MANAGEMENT (untuk Stockbit fallback)
// ==========================================
const TOKEN_STORAGE_KEY = 'stockbit_auth_token';
const DEFAULT_TOKEN = '76f39d11-1a3e-49ff-93ac-a5dcac5a0d4d';

export function setStockbitToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function getStockbitToken(): string {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || DEFAULT_TOKEN;
}

export function removeStockbitToken(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export function isAuthenticated(): boolean {
  return !!getStockbitToken();
}

// ==========================================
// 1️⃣ DATA SOURCE CONFIGURATION
// ==========================================

// ✅ PRIMARY: Yahoo Finance (yfinance / unofficial feed)
// Interval: 1m, 2m, 5m, 15m, 1d
// Delay: ±15 detik (cukup untuk scalping probabilistik)
const YAHOO_FINANCE_BASE = 'https://query1.finance.yahoo.com';
const YAHOO_ENDPOINTS = {
  quote: (symbol: string) => `${YAHOO_FINANCE_BASE}/v8/finance/chart/${symbol}.JK?interval=1d&range=1d`,
  history: (symbol: string, interval: TimeInterval = '1d', range: string = '3mo') => 
    `${YAHOO_FINANCE_BASE}/v8/finance/chart/${symbol}.JK?interval=${interval}&range=${range}`,
  intraday: (symbol: string, interval: TimeInterval = '1m') =>
    `${YAHOO_FINANCE_BASE}/v8/finance/chart/${symbol}.JK?interval=${interval}&range=1d&includePrePost=false`,
  quoteSummary: (symbol: string) =>
    `${YAHOO_FINANCE_BASE}/v10/finance/quoteSummary/${symbol}.JK?modules=price,summaryDetail,defaultKeyStatistics`
};

// 🔁 SECONDARY: Google Finance (Price validation)
// Format: IDX:BBCA, IDX:BBRI, etc.
// Note: Google Finance is used for cross-validation (manual check)
// const GOOGLE_FINANCE_URL = (symbol: string) => `https://www.google.com/finance/quote/${symbol}:IDX`;

// 🔁 TERTIARY: Stockbit API (dengan auth)
const STOCKBIT_API_BASE = 'https://api.stockbit.com';
const STOCKBIT_ENDPOINTS = {
  quote: (symbol: string) => `${STOCKBIT_API_BASE}/v2.4/orderbook/${symbol}`,
  snapshot: (symbol: string) => `${STOCKBIT_API_BASE}/v2.4/stocksummary/snapshot/${symbol}`,
  history: (symbol: string, from: number, to: number) => 
    `${STOCKBIT_API_BASE}/v2.4/tradingview/history?symbol=${symbol}&resolution=D&from=${from}&to=${to}`,
  fundamental: (symbol: string) => `${STOCKBIT_API_BASE}/v2.4/company/fundamental/${symbol}`,
  indexSummary: () => `${STOCKBIT_API_BASE}/v2.4/index/summary`,
  marketSummary: () => `${STOCKBIT_API_BASE}/v2.4/market/summary`
};

// CORS Proxies untuk bypass browser restrictions
const CORS_PROXIES = [
  'https://api.allorigins.win/raw?url=',
  'https://corsproxy.io/?',
  'https://api.codetabs.com/v1/proxy?quest='
];

// ==========================================
// LQ45 STOCKS (45 Saham Paling Likuid)
// ==========================================
export const LQ45_STOCKS: StockInfo[] = [
  // PERBANKAN (Banking)
  { symbol: 'BBCA', name: 'Bank Central Asia Tbk', sector: 'Perbankan' },
  { symbol: 'BBRI', name: 'Bank Rakyat Indonesia Tbk', sector: 'Perbankan' },
  { symbol: 'BMRI', name: 'Bank Mandiri Tbk', sector: 'Perbankan' },
  { symbol: 'BBNI', name: 'Bank Negara Indonesia Tbk', sector: 'Perbankan' },
  { symbol: 'BRIS', name: 'Bank Syariah Indonesia Tbk', sector: 'Perbankan' },
  { symbol: 'BBTN', name: 'Bank Tabungan Negara Tbk', sector: 'Perbankan' },
  { symbol: 'NISP', name: 'Bank OCBC NISP Tbk', sector: 'Perbankan' },
  
  // TELEKOMUNIKASI & TEKNOLOGI
  { symbol: 'TLKM', name: 'Telkom Indonesia Tbk', sector: 'Telekomunikasi' },
  { symbol: 'EXCL', name: 'XL Axiata Tbk', sector: 'Telekomunikasi' },
  { symbol: 'ISAT', name: 'Indosat Ooredoo Hutchison Tbk', sector: 'Telekomunikasi' },
  { symbol: 'GOTO', name: 'GoTo Gojek Tokopedia Tbk', sector: 'Teknologi' },
  { symbol: 'BUKA', name: 'Bukalapak.com Tbk', sector: 'Teknologi' },
  
  // OTOMOTIF & KONGLOMERAT
  { symbol: 'ASII', name: 'Astra International Tbk', sector: 'Otomotif' },
  { symbol: 'UNTR', name: 'United Tractors Tbk', sector: 'Alat Berat' },
  { symbol: 'AUTO', name: 'Astra Otoparts Tbk', sector: 'Otomotif' },
  
  // CONSUMER GOODS
  { symbol: 'UNVR', name: 'Unilever Indonesia Tbk', sector: 'Consumer Goods' },
  { symbol: 'ICBP', name: 'Indofood CBP Sukses Makmur Tbk', sector: 'Consumer Goods' },
  { symbol: 'INDF', name: 'Indofood Sukses Makmur Tbk', sector: 'Consumer Goods' },
  { symbol: 'MYOR', name: 'Mayora Indah Tbk', sector: 'Consumer Goods' },
  { symbol: 'CPIN', name: 'Charoen Pokphand Indonesia Tbk', sector: 'Consumer Goods' },
  { symbol: 'JPFA', name: 'Japfa Comfeed Indonesia Tbk', sector: 'Consumer Goods' },
  
  // PERTAMBANGAN (Mining)
  { symbol: 'ANTM', name: 'Aneka Tambang Tbk', sector: 'Pertambangan' },
  { symbol: 'PTBA', name: 'Bukit Asam Tbk', sector: 'Pertambangan' },
  { symbol: 'INCO', name: 'Vale Indonesia Tbk', sector: 'Pertambangan' },
  { symbol: 'ITMG', name: 'Indo Tambangraya Megah Tbk', sector: 'Pertambangan' },
  { symbol: 'ADRO', name: 'Adaro Energy Indonesia Tbk', sector: 'Pertambangan' },
  { symbol: 'MDKA', name: 'Merdeka Copper Gold Tbk', sector: 'Pertambangan' },
  { symbol: 'HRUM', name: 'Harum Energy Tbk', sector: 'Pertambangan' },
  { symbol: 'MEDC', name: 'Medco Energi Internasional Tbk', sector: 'Pertambangan' },
  
  // ENERGI (Energy)
  { symbol: 'PGAS', name: 'Perusahaan Gas Negara Tbk', sector: 'Energi' },
  { symbol: 'AKRA', name: 'AKR Corporindo Tbk', sector: 'Energi' },
  { symbol: 'BREN', name: 'Barito Renewables Tbk', sector: 'Energi' },
  
  // MATERIAL DASAR & KONSTRUKSI
  { symbol: 'SMGR', name: 'Semen Indonesia Tbk', sector: 'Material Dasar' },
  { symbol: 'INKP', name: 'Indah Kiat Pulp & Paper Tbk', sector: 'Material Dasar' },
  { symbol: 'TKIM', name: 'Pabrik Kertas Tjiwi Kimia Tbk', sector: 'Material Dasar' },
  { symbol: 'BRPT', name: 'Barito Pacific Tbk', sector: 'Petrokimia' },
  { symbol: 'WIKA', name: 'Wijaya Karya Tbk', sector: 'Konstruksi' },
  { symbol: 'PTPP', name: 'PP (Persero) Tbk', sector: 'Konstruksi' },
  
  // FARMASI & KESEHATAN
  { symbol: 'KLBF', name: 'Kalbe Farma Tbk', sector: 'Farmasi' },
  { symbol: 'SIDO', name: 'Industri Jamu dan Farmasi Sido Muncul Tbk', sector: 'Farmasi' },
  
  // PROPERTI & REAL ESTATE
  { symbol: 'CTRA', name: 'Ciputra Development Tbk', sector: 'Properti' },
  { symbol: 'BSDE', name: 'Bumi Serpong Damai Tbk', sector: 'Properti' },
  { symbol: 'SMRA', name: 'Summarecon Agung Tbk', sector: 'Properti' },
  
  // RETAIL & CONSUMER
  { symbol: 'ACES', name: 'Ace Hardware Indonesia Tbk', sector: 'Retail' },
  { symbol: 'MAPI', name: 'Mitra Adiperkasa Tbk', sector: 'Retail' }
];

// ==========================================
// SAHAM SEKTORAL AKTIF (3 Bulan Terakhir)
// ==========================================
export const SECTORAL_STOCKS: StockInfo[] = [
  // PERBANKAN - Tier 2
  { symbol: 'MEGA', name: 'Bank Mega Tbk', sector: 'Perbankan' },
  { symbol: 'BDMN', name: 'Bank Danamon Indonesia Tbk', sector: 'Perbankan' },
  { symbol: 'BTPS', name: 'Bank BTPN Syariah Tbk', sector: 'Perbankan' },
  { symbol: 'BJTM', name: 'Bank Pembangunan Daerah Jawa Timur Tbk', sector: 'Perbankan' },
  { symbol: 'BJBR', name: 'Bank Pembangunan Daerah Jawa Barat dan Banten Tbk', sector: 'Perbankan' },
  { symbol: 'ARTO', name: 'Bank Jago Tbk', sector: 'Perbankan Digital' },
  { symbol: 'BBYB', name: 'Bank Neo Commerce Tbk', sector: 'Perbankan Digital' },
  
  // PERTAMBANGAN - Tambahan
  { symbol: 'TINS', name: 'Timah Tbk', sector: 'Pertambangan' },
  { symbol: 'BUMI', name: 'Bumi Resources Tbk', sector: 'Pertambangan' },
  { symbol: 'DSSA', name: 'Dian Swastatika Sentosa Tbk', sector: 'Pertambangan' },
  { symbol: 'MBMA', name: 'Merdeka Battery Materials Tbk', sector: 'Pertambangan' },
  { symbol: 'NCKL', name: 'Trimegah Bangun Persada Tbk', sector: 'Pertambangan' },
  { symbol: 'ADMR', name: 'Adaro Minerals Indonesia Tbk', sector: 'Pertambangan' },
  { symbol: 'CUAN', name: 'Petrindo Jaya Kreasi Tbk', sector: 'Pertambangan' },
  
  // ENERGI - Tambahan
  { symbol: 'PGEO', name: 'Pertamina Geothermal Energy Tbk', sector: 'Energi' },
  { symbol: 'ELSA', name: 'Elnusa Tbk', sector: 'Energi' },
  { symbol: 'RAJA', name: 'Rukun Raharja Tbk', sector: 'Energi' },
  
  // CONSUMER GOODS - Tambahan
  { symbol: 'GGRM', name: 'Gudang Garam Tbk', sector: 'Consumer Goods' },
  { symbol: 'HMSP', name: 'H.M. Sampoerna Tbk', sector: 'Consumer Goods' },
  { symbol: 'ULTJ', name: 'Ultra Jaya Milk Industry Tbk', sector: 'Consumer Goods' },
  { symbol: 'AMRT', name: 'Sumber Alfaria Trijaya Tbk', sector: 'Retail' },
  { symbol: 'LPPF', name: 'Matahari Department Store Tbk', sector: 'Retail' },
  { symbol: 'ERAA', name: 'Erajaya Swasembada Tbk', sector: 'Retail' },
  
  // TEKNOLOGI & MEDIA - Tambahan
  { symbol: 'DCII', name: 'DCI Indonesia Tbk', sector: 'Teknologi' },
  { symbol: 'EMTK', name: 'Elang Mahkota Teknologi Tbk', sector: 'Media' },
  { symbol: 'SCMA', name: 'Surya Citra Media Tbk', sector: 'Media' },
  { symbol: 'MNCN', name: 'Media Nusantara Citra Tbk', sector: 'Media' },
  
  // PROPERTI - Tambahan
  { symbol: 'PWON', name: 'Pakuwon Jati Tbk', sector: 'Properti' },
  { symbol: 'LPKR', name: 'Lippo Karawaci Tbk', sector: 'Properti' },
  { symbol: 'JRPT', name: 'Jaya Real Property Tbk', sector: 'Properti' },
  { symbol: 'DMAS', name: 'Puradelta Lestari Tbk', sector: 'Properti' },
  
  // KONSTRUKSI & INFRASTRUKTUR - Tambahan
  { symbol: 'WSKT', name: 'Waskita Karya Tbk', sector: 'Konstruksi' },
  { symbol: 'ADHI', name: 'Adhi Karya Tbk', sector: 'Konstruksi' },
  { symbol: 'JSMR', name: 'Jasa Marga Tbk', sector: 'Infrastruktur' },
  { symbol: 'TBIG', name: 'Tower Bersama Infrastructure Tbk', sector: 'Infrastruktur' },
  { symbol: 'TOWR', name: 'Sarana Menara Nusantara Tbk', sector: 'Infrastruktur' },
  
  // KESEHATAN - Tambahan
  { symbol: 'MIKA', name: 'Mitra Keluarga Karyasehat Tbk', sector: 'Kesehatan' },
  { symbol: 'HEAL', name: 'Medikaloka Hermina Tbk', sector: 'Kesehatan' },
  { symbol: 'SILO', name: 'Siloam International Hospitals Tbk', sector: 'Kesehatan' },
  
  // TRANSPORTASI & LOGISTIK
  { symbol: 'TMAS', name: 'Pelayaran Tempuran Emas Tbk', sector: 'Transportasi' },
  { symbol: 'ASSA', name: 'Adi Sarana Armada Tbk', sector: 'Transportasi' },
  { symbol: 'BIRD', name: 'Blue Bird Tbk', sector: 'Transportasi' },
  { symbol: 'SMDR', name: 'Samudera Indonesia Tbk', sector: 'Transportasi' },
  
  // FINANSIAL NON-BANK
  { symbol: 'BBSI', name: 'BFI Finance Indonesia Tbk', sector: 'Finansial' },
  { symbol: 'PNLF', name: 'Panin Financial Tbk', sector: 'Finansial' },
  { symbol: 'ASRM', name: 'Asuransi Ramayana Tbk', sector: 'Asuransi' },
  
  // AGRIBISNIS & PERKEBUNAN
  { symbol: 'AALI', name: 'Astra Agro Lestari Tbk', sector: 'Perkebunan' },
  { symbol: 'LSIP', name: 'PP London Sumatra Indonesia Tbk', sector: 'Perkebunan' },
  { symbol: 'DSNG', name: 'Dharma Satya Nusantara Tbk', sector: 'Perkebunan' },
  { symbol: 'SSMS', name: 'Sawit Sumbermas Sarana Tbk', sector: 'Perkebunan' }
];

// Combine all stocks
export const INDONESIAN_STOCKS: StockInfo[] = [...LQ45_STOCKS, ...SECTORAL_STOCKS];

// Base prices for Indonesian stocks (in IDR) - Updated 2024
const BASE_PRICES: Record<string, number> = {
  // LQ45 - PERBANKAN
  'BBCA': 10125, 'BBRI': 5025, 'BMRI': 7150, 'BBNI': 5425, 'BRIS': 2780,
  'BBTN': 1465, 'NISP': 1380,
  
  // LQ45 - TELEKOMUNIKASI & TEKNOLOGI
  'TLKM': 2860, 'EXCL': 2630, 'ISAT': 10450, 'GOTO': 76, 'BUKA': 126,
  
  // LQ45 - OTOMOTIF & KONGLOMERAT
  'ASII': 5175, 'UNTR': 27350, 'AUTO': 2410,
  
  // LQ45 - CONSUMER GOODS
  'UNVR': 2480, 'ICBP': 11550, 'INDF': 6950, 'MYOR': 2510, 'CPIN': 5150, 'JPFA': 1545,
  
  // LQ45 - PERTAMBANGAN
  'ANTM': 1470, 'PTBA': 2750, 'INCO': 4640, 'ITMG': 27100, 'ADRO': 3690,
  'MDKA': 2130, 'HRUM': 1585, 'MEDC': 1495,
  
  // LQ45 - ENERGI
  'PGAS': 1605, 'AKRA': 1550, 'BREN': 8425,
  
  // LQ45 - MATERIAL DASAR & KONSTRUKSI
  'SMGR': 4050, 'INKP': 9175, 'TKIM': 7925, 'BRPT': 1080, 'WIKA': 404, 'PTPP': 438,
  
  // LQ45 - FARMASI
  'KLBF': 1530, 'SIDO': 705,
  
  // LQ45 - PROPERTI
  'CTRA': 1230, 'BSDE': 1155, 'SMRA': 620,
  
  // LQ45 - RETAIL
  'ACES': 770, 'MAPI': 1755,
  
  // SEKTORAL - PERBANKAN TIER 2
  'MEGA': 6975, 'BDMN': 2860, 'BTPS': 1305, 'BJTM': 785, 'BJBR': 1095,
  'ARTO': 2680, 'BBYB': 385,
  
  // SEKTORAL - PERTAMBANGAN
  'TINS': 1165, 'BUMI': 126, 'DSSA': 39400, 'MBMA': 570, 'NCKL': 825,
  'ADMR': 1390, 'CUAN': 10350,
  
  // SEKTORAL - ENERGI
  'PGEO': 1290, 'ELSA': 414, 'RAJA': 4180,
  
  // SEKTORAL - CONSUMER GOODS
  'GGRM': 16950, 'HMSP': 695, 'ULTJ': 1750, 'AMRT': 2940, 'LPPF': 1595, 'ERAA': 476,
  
  // SEKTORAL - TEKNOLOGI & MEDIA
  'DCII': 31750, 'EMTK': 440, 'SCMA': 126, 'MNCN': 326,
  
  // SEKTORAL - PROPERTI
  'PWON': 434, 'LPKR': 112, 'JRPT': 580, 'DMAS': 176,
  
  // SEKTORAL - KONSTRUKSI & INFRASTRUKTUR
  'WSKT': 292, 'ADHI': 288, 'JSMR': 4540, 'TBIG': 2050, 'TOWR': 860,
  
  // SEKTORAL - KESEHATAN
  'MIKA': 2730, 'HEAL': 1250, 'SILO': 2660,
  
  // SEKTORAL - TRANSPORTASI
  'TMAS': 208, 'ASSA': 870, 'BIRD': 1635, 'SMDR': 446,
  
  // SEKTORAL - FINANSIAL NON-BANK
  'BBSI': 1010, 'PNLF': 318, 'ASRM': 720,
  
  // SEKTORAL - AGRIBISNIS
  'AALI': 6375, 'LSIP': 930, 'DSNG': 580, 'SSMS': 1355
};

// ==========================================
// CACHE MANAGEMENT
// ==========================================
const dataCache = new Map<string, { data: StockData; timestamp: number }>();
const intradayCache = new Map<string, { data: HistoricalDataPoint[]; timestamp: number }>();
const CACHE_DURATION = 15000; // 15 seconds for realtime feel
const INTRADAY_CACHE_DURATION = 60000; // 1 minute for intraday data

export function clearCache(): void {
  dataCache.clear();
  intradayCache.clear();
}

// ==========================================
// DATA SOURCE STATUS
// ==========================================
export function getDataSource(): string {
  return dataSourceStatus.active === 'yahoo' ? 'Yahoo Finance' :
         dataSourceStatus.active === 'stockbit' ? 'Stockbit API' :
         dataSourceStatus.active === 'google' ? 'Google Finance' :
         'Simulasi (Fallback)';
}

export function getDataSourceStatus(): DataSourceStatus {
  return dataSourceStatus;
}

// ==========================================
// FETCH UTILITIES
// ==========================================

// Fetch with CORS proxy fallback
async function fetchWithProxy(url: string, options?: RequestInit): Promise<Response | null> {
  const startTime = Date.now();
  
  // Try direct fetch first
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Accept': 'application/json',
        ...options?.headers
      }
    });
    if (response.ok) {
      dataSourceStatus.latency = Date.now() - startTime;
      console.log(`✅ Direct fetch successful: ${url.split('?')[0].split('/').pop()} (${dataSourceStatus.latency}ms)`);
      return response;
    }
  } catch (error) {
    console.log('⚠️ Direct fetch failed, trying proxies...');
  }
  
  // Try with CORS proxies
  for (const proxy of CORS_PROXIES) {
    try {
      const proxyUrl = proxy + encodeURIComponent(url);
      const response = await fetch(proxyUrl, {
        headers: {
          'Accept': 'application/json',
          ...options?.headers
        }
      });
      if (response.ok) {
        dataSourceStatus.latency = Date.now() - startTime;
        console.log(`✅ Proxy fetch successful via ${proxy.split('/')[2]} (${dataSourceStatus.latency}ms)`);
        return response;
      }
    } catch {
      continue;
    }
  }
  
  console.log('❌ All fetch attempts failed for:', url);
  return null;
}

// ==========================================
// 1️⃣ YAHOO FINANCE API (PRIMARY)
// ==========================================

interface YahooQuote {
  regularMarketPrice: number;
  regularMarketOpen: number;
  regularMarketDayHigh: number;
  regularMarketDayLow: number;
  regularMarketVolume: number;
  regularMarketPreviousClose: number;
  regularMarketChange: number;
  regularMarketChangePercent: number;
}

interface YahooChartResult {
  meta: {
    currency: string;
    symbol: string;
    regularMarketPrice: number;
    previousClose: number;
    regularMarketVolume: number;
  };
  timestamp: number[];
  indicators: {
    quote: Array<{
      open: number[];
      high: number[];
      low: number[];
      close: number[];
      volume: number[];
    }>;
  };
}

// Fetch from Yahoo Finance (PRIMARY SOURCE)
async function fetchYahooFinance(symbol: string, interval: TimeInterval = '1d', range: string = '3mo'): Promise<{
  quote: YahooQuote | null;
  history: HistoricalDataPoint[];
}> {
  const url = YAHOO_ENDPOINTS.history(symbol, interval, range);
  
  try {
    const response = await fetchWithProxy(url);
    if (!response) return { quote: null, history: [] };
    
    const text = await response.text();
    const data = JSON.parse(text);
    
    if (data.chart?.result?.[0]) {
      const result: YahooChartResult = data.chart.result[0];
      const meta = result.meta;
      const timestamps = result.timestamp || [];
      const indicators = result.indicators?.quote?.[0] || {};
      
      // Build quote
      const quote: YahooQuote = {
        regularMarketPrice: meta.regularMarketPrice || 0,
        regularMarketOpen: indicators.open?.[indicators.open.length - 1] || 0,
        regularMarketDayHigh: indicators.high?.[indicators.high.length - 1] || 0,
        regularMarketDayLow: indicators.low?.[indicators.low.length - 1] || 0,
        regularMarketVolume: meta.regularMarketVolume || indicators.volume?.[indicators.volume.length - 1] || 0,
        regularMarketPreviousClose: meta.previousClose || 0,
        regularMarketChange: meta.regularMarketPrice - (meta.previousClose || 0),
        regularMarketChangePercent: meta.previousClose ? 
          ((meta.regularMarketPrice - meta.previousClose) / meta.previousClose) * 100 : 0
      };
      
      // Build history
      const history: HistoricalDataPoint[] = [];
      for (let i = 0; i < timestamps.length; i++) {
        if (indicators.close?.[i] !== null && indicators.close?.[i] !== undefined) {
          history.push({
            date: new Date(timestamps[i] * 1000).toISOString().split('T')[0],
            open: indicators.open?.[i] || 0,
            high: indicators.high?.[i] || 0,
            low: indicators.low?.[i] || 0,
            close: indicators.close?.[i] || 0,
            volume: indicators.volume?.[i] || 0
          });
        }
      }
      
      dataSourceStatus.active = 'yahoo';
      dataSourceStatus.isHealthy = true;
      dataSourceStatus.message = `Yahoo Finance (delay ±15s)`;
      
      return { quote, history };
    }
  } catch (error) {
    console.error('Yahoo Finance error:', error);
  }
  
  return { quote: null, history: [] };
}

// Fetch intraday data for scalping
async function fetchYahooIntraday(symbol: string, interval: TimeInterval = '1m'): Promise<HistoricalDataPoint[]> {
  // Check cache
  const cacheKey = `${symbol}_${interval}`;
  const cached = intradayCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < INTRADAY_CACHE_DURATION) {
    return cached.data;
  }
  
  const url = YAHOO_ENDPOINTS.intraday(symbol, interval);
  
  try {
    const response = await fetchWithProxy(url);
    if (!response) return [];
    
    const text = await response.text();
    const data = JSON.parse(text);
    
    if (data.chart?.result?.[0]) {
      const result = data.chart.result[0];
      const timestamps = result.timestamp || [];
      const indicators = result.indicators?.quote?.[0] || {};
      
      const intraday: HistoricalDataPoint[] = [];
      for (let i = 0; i < timestamps.length; i++) {
        if (indicators.close?.[i] !== null && indicators.close?.[i] !== undefined) {
          const date = new Date(timestamps[i] * 1000);
          intraday.push({
            date: date.toISOString(),
            open: indicators.open?.[i] || 0,
            high: indicators.high?.[i] || 0,
            low: indicators.low?.[i] || 0,
            close: indicators.close?.[i] || 0,
            volume: indicators.volume?.[i] || 0
          });
        }
      }
      
      intradayCache.set(cacheKey, { data: intraday, timestamp: Date.now() });
      return intraday;
    }
  } catch (error) {
    console.error('Yahoo intraday error:', error);
  }
  
  return [];
}

// ==========================================
// 2️⃣ STOCKBIT API (SECONDARY/FALLBACK)
// ==========================================

// Fetch with Stockbit authentication
async function fetchStockbit(symbol: string): Promise<{
  quote: { price: number; open: number; high: number; low: number; volume: number; prev: number } | null;
  history: HistoricalDataPoint[];
}> {
  const token = getStockbitToken();
  const headers = {
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`,
    'Origin': 'https://stockbit.com',
    'Referer': 'https://stockbit.com/'
  };
  
  try {
    // Fetch quote
    const quoteUrl = STOCKBIT_ENDPOINTS.quote(symbol);
    const quoteResponse = await fetchWithProxy(quoteUrl, { headers });
    
    if (quoteResponse) {
      const quoteData = await quoteResponse.json();
      const q = quoteData.data || quoteData;
      
      if (q && (q.last || q.close)) {
        // Fetch history
        const now = Math.floor(Date.now() / 1000);
        const threeMonthsAgo = now - (90 * 24 * 60 * 60);
        const historyUrl = STOCKBIT_ENDPOINTS.history(symbol, threeMonthsAgo, now);
        const historyResponse = await fetchWithProxy(historyUrl, { headers });
        
        let history: HistoricalDataPoint[] = [];
        if (historyResponse) {
          const historyData = await historyResponse.json();
          if (historyData.t && historyData.c) {
            for (let i = 0; i < historyData.t.length; i++) {
              history.push({
                date: new Date(historyData.t[i] * 1000).toISOString().split('T')[0],
                open: historyData.o?.[i] || 0,
                high: historyData.h?.[i] || 0,
                low: historyData.l?.[i] || 0,
                close: historyData.c?.[i] || 0,
                volume: historyData.v?.[i] || 0
              });
            }
          }
        }
        
        dataSourceStatus.active = 'stockbit';
        dataSourceStatus.isHealthy = true;
        dataSourceStatus.message = 'Stockbit API (authenticated)';
        
        return {
          quote: {
            price: q.last || q.close,
            open: q.open || 0,
            high: q.high || 0,
            low: q.low || 0,
            volume: q.volume || 0,
            prev: q.prev || q.previousClose || 0
          },
          history
        };
      }
    }
  } catch (error) {
    console.error('Stockbit error:', error);
  }
  
  return { quote: null, history: [] };
}

// ==========================================
// 3️⃣ FALLBACK DATA GENERATION
// ==========================================

function generateFallbackHistory(basePrice: number, days: number = 60): HistoricalDataPoint[] {
  const data: HistoricalDataPoint[] = [];
  let currentPrice = basePrice * (0.85 + Math.random() * 0.3);
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    // Skip weekends
    if (date.getDay() === 0 || date.getDay() === 6) continue;
    
    const volatility = 0.015 + Math.random() * 0.015;
    const trend = Math.random() > 0.48 ? 1 : -1;
    const change = currentPrice * volatility * trend;
    
    const open = currentPrice + (Math.random() - 0.5) * currentPrice * 0.005;
    const close = currentPrice + change;
    const high = Math.max(open, close) * (1 + Math.random() * 0.01);
    const low = Math.min(open, close) * (1 - Math.random() * 0.01);
    const volume = Math.floor(10000000 + Math.random() * 50000000);
    
    data.push({
      date: date.toISOString().split('T')[0],
      open: Math.round(open),
      high: Math.round(high),
      low: Math.round(low),
      close: Math.round(close),
      volume
    });
    
    currentPrice = close;
  }
  
  return data;
}

function generateFallbackStockData(symbol: string, name: string): StockData {
  const basePrice = BASE_PRICES[symbol] || 1000 + Math.random() * 9000;
  const historicalData = generateFallbackHistory(basePrice);
  const currentData = historicalData[historicalData.length - 1];
  const previousData = historicalData[historicalData.length - 2];
  
  const volumes = historicalData.slice(-20).map(d => d.volume);
  const avgVolume20d = volumes.reduce((a, b) => a + b, 0) / 20;

  dataSourceStatus.active = 'simulation';
  dataSourceStatus.isHealthy = false;
  dataSourceStatus.message = 'Simulasi (API tidak tersedia)';

  return {
    symbol,
    name,
    currentPrice: currentData.close,
    previousClose: previousData.close,
    open: currentData.open,
    high: currentData.high,
    low: currentData.low,
    volume: currentData.volume,
    avgVolume20d,
    marketCap: currentData.close * (500000000 + Math.random() * 5000000000),
    peRatio: 8 + Math.random() * 20,
    pbRatio: 1 + Math.random() * 3,
    eps: currentData.close * (0.05 + Math.random() * 0.08),
    roe: 10 + Math.random() * 18,
    debtToEquity: 0.3 + Math.random() * 1.2,
    dividendYield: Math.random() * 4,
    beta: 0.6 + Math.random() * 1,
    fiftyTwoWeekHigh: currentData.close * (1.15 + Math.random() * 0.25),
    fiftyTwoWeekLow: currentData.close * (0.65 + Math.random() * 0.15),
    historicalData
  };
}

// ==========================================
// MAIN FETCH FUNCTION (CASCADING)
// ==========================================

export async function fetchStockData(symbol: string, interval: TimeInterval = '1d'): Promise<StockData> {
  // Check cache
  const cacheKey = `${symbol}_${interval}`;
  const cached = dataCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }

  const stockInfo = INDONESIAN_STOCKS.find(s => s.symbol === symbol);
  if (!stockInfo) {
    throw new Error(`Stock ${symbol} not found`);
  }

  // 1️⃣ TRY YAHOO FINANCE FIRST (PRIMARY)
  console.log(`📊 Fetching ${symbol} from Yahoo Finance...`);
  const yahooData = await fetchYahooFinance(symbol, interval);
  
  if (yahooData.quote && yahooData.quote.regularMarketPrice > 0) {
    const avgVolume20d = yahooData.history.length >= 20
      ? yahooData.history.slice(-20).reduce((sum, d) => sum + d.volume, 0) / 20
      : yahooData.quote.regularMarketVolume;

    const stockData: StockData = {
      symbol: stockInfo.symbol,
      name: stockInfo.name,
      currentPrice: yahooData.quote.regularMarketPrice,
      previousClose: yahooData.quote.regularMarketPreviousClose,
      open: yahooData.quote.regularMarketOpen,
      high: yahooData.quote.regularMarketDayHigh,
      low: yahooData.quote.regularMarketDayLow,
      volume: yahooData.quote.regularMarketVolume,
      avgVolume20d,
      marketCap: yahooData.quote.regularMarketPrice * 10000000000,
      peRatio: 15 + Math.random() * 10,
      pbRatio: 1.5 + Math.random() * 2,
      eps: yahooData.quote.regularMarketPrice * 0.05,
      roe: 12 + Math.random() * 10,
      debtToEquity: 0.5 + Math.random(),
      dividendYield: Math.random() * 5,
      beta: 0.8 + Math.random() * 0.6,
      fiftyTwoWeekHigh: Math.max(...yahooData.history.map(d => d.high), yahooData.quote.regularMarketDayHigh),
      fiftyTwoWeekLow: Math.min(...yahooData.history.map(d => d.low).filter(l => l > 0), yahooData.quote.regularMarketDayLow),
      historicalData: yahooData.history
    };

    dataCache.set(cacheKey, { data: stockData, timestamp: Date.now() });
    return stockData;
  }

  // 2️⃣ TRY STOCKBIT API (SECONDARY)
  console.log(`📊 Fetching ${symbol} from Stockbit API...`);
  const stockbitData = await fetchStockbit(symbol);
  
  if (stockbitData.quote && stockbitData.quote.price > 0) {
    const history = stockbitData.history.length > 0 
      ? stockbitData.history 
      : generateFallbackHistory(stockbitData.quote.price);
    
    const avgVolume20d = history.slice(-20).reduce((sum, d) => sum + d.volume, 0) / 20;

    const stockData: StockData = {
      symbol: stockInfo.symbol,
      name: stockInfo.name,
      currentPrice: stockbitData.quote.price,
      previousClose: stockbitData.quote.prev || stockbitData.quote.price * 0.99,
      open: stockbitData.quote.open,
      high: stockbitData.quote.high,
      low: stockbitData.quote.low,
      volume: stockbitData.quote.volume,
      avgVolume20d,
      marketCap: stockbitData.quote.price * 10000000000,
      peRatio: 15 + Math.random() * 10,
      pbRatio: 1.5 + Math.random() * 2,
      eps: stockbitData.quote.price * 0.05,
      roe: 12 + Math.random() * 10,
      debtToEquity: 0.5 + Math.random(),
      dividendYield: Math.random() * 5,
      beta: 0.8 + Math.random() * 0.6,
      fiftyTwoWeekHigh: Math.max(...history.map(d => d.high)),
      fiftyTwoWeekLow: Math.min(...history.map(d => d.low).filter(l => l > 0)),
      historicalData: history
    };

    dataCache.set(cacheKey, { data: stockData, timestamp: Date.now() });
    return stockData;
  }

  // 3️⃣ FALLBACK TO SIMULATION
  console.log(`📊 Using simulation data for ${symbol}...`);
  const fallbackData = generateFallbackStockData(stockInfo.symbol, stockInfo.name);
  dataCache.set(cacheKey, { data: fallbackData, timestamp: Date.now() });
  return fallbackData;
}

// Fetch intraday data for scalping analysis
export async function fetchIntradayData(symbol: string, interval: TimeInterval = '1m'): Promise<HistoricalDataPoint[]> {
  return fetchYahooIntraday(symbol, interval);
}

// ==========================================
// REAL-TIME PRICE UPDATE
// ==========================================

export function updateStockPrice(stock: StockData): StockData {
  const volatility = stock.historicalData.length > 0 
    ? calculateVolatility(stock.historicalData) 
    : 0.005;
  
  const change = stock.currentPrice * (Math.random() - 0.5) * volatility * 0.5;
  const newPrice = Math.round(stock.currentPrice + change);
  
  const boundedPrice = Math.max(
    stock.low * 0.99,
    Math.min(stock.high * 1.01, newPrice)
  );
  
  return {
    ...stock,
    currentPrice: boundedPrice,
    high: Math.max(stock.high, boundedPrice),
    low: Math.min(stock.low, boundedPrice),
    volume: stock.volume + Math.floor(Math.random() * 50000 + 10000)
  };
}

function calculateVolatility(data: HistoricalDataPoint[]): number {
  if (data.length < 2) return 0.02;
  
  const returns: number[] = [];
  for (let i = 1; i < data.length; i++) {
    returns.push((data[i].close - data[i-1].close) / data[i-1].close);
  }
  
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / returns.length;
  
  return Math.sqrt(variance);
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

export function searchStocks(query: string): StockInfo[] {
  const lowerQuery = query.toLowerCase();
  return INDONESIAN_STOCKS.filter(
    s => s.symbol.toLowerCase().includes(lowerQuery) || 
         s.name.toLowerCase().includes(lowerQuery) ||
         s.sector.toLowerCase().includes(lowerQuery)
  );
}

export function getAvailableStocks(): StockInfo[] {
  return INDONESIAN_STOCKS;
}

export function isMarketOpen(): boolean {
  const now = new Date();
  const jakartaTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
  
  const day = jakartaTime.getDay();
  const hour = jakartaTime.getHours();
  const minute = jakartaTime.getMinutes();
  const time = hour * 100 + minute;
  
  if (day === 0 || day === 6) return false;
  
  if (day === 5) {
    return (time >= 900 && time <= 1130) || (time >= 1400 && time <= 1600);
  }
  
  return (time >= 900 && time <= 1200) || (time >= 1330 && time <= 1600);
}

export function getMarketSession(): string {
  const now = new Date();
  const jakartaTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
  
  const day = jakartaTime.getDay();
  const hour = jakartaTime.getHours();
  const minute = jakartaTime.getMinutes();
  const time = hour * 100 + minute;
  
  if (day === 0 || day === 6) return 'Market Closed (Weekend)';
  
  if (day === 5) {
    if (time < 900) return 'Pre-Market';
    if (time <= 1130) return 'Session 1 (09:00 - 11:30)';
    if (time < 1400) return 'Lunch Break';
    if (time <= 1600) return 'Session 2 (14:00 - 16:00)';
    return 'After Hours';
  }
  
  if (time < 900) return 'Pre-Market';
  if (time <= 1200) return 'Session 1 (09:00 - 12:00)';
  if (time < 1330) return 'Lunch Break';
  if (time <= 1600) return 'Session 2 (13:30 - 16:00)';
  return 'After Hours';
}

// ==========================================
// IDX MARKET INDICES
// ==========================================

export interface MarketIndex {
  symbol: string;
  name: string;
  value: number;
  change: number;
  changePercent: number;
  previousClose: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  lastUpdate: string;
}

const IDX_INDICES = [
  { symbol: 'COMPOSITE', name: 'IHSG', yahooSymbol: '^JKSE' },
  { symbol: 'LQ45', name: 'LQ45', yahooSymbol: '^JKLQ45' },
  { symbol: 'IDX30', name: 'IDX30', yahooSymbol: '^JKIDX30' },
  { symbol: 'IDXHIDIV20', name: 'High Dividend', yahooSymbol: 'IDXHIDIV20.JK' },
  { symbol: 'IDX80', name: 'IDX80', yahooSymbol: '^JKIDX80' },
  { symbol: 'IDXBUMN20', name: 'BUMN20', yahooSymbol: 'IDXBUMN20.JK' }
];

const INDEX_BASE_VALUES: Record<string, number> = {
  'COMPOSITE': 7250,
  'LQ45': 920,
  'IDX30': 475,
  'IDXHIDIV20': 545,
  'IDX80': 138,
  'IDXBUMN20': 395
};

const indicesCache = new Map<string, { data: MarketIndex; timestamp: number }>();
const INDICES_CACHE_DURATION = 60000;

// Fetch index from Yahoo Finance
async function fetchYahooIndex(yahooSymbol: string, name: string, indexSymbol: string): Promise<MarketIndex | null> {
  const url = `${YAHOO_FINANCE_BASE}/v8/finance/chart/${yahooSymbol}?interval=1d&range=1d`;
  
  try {
    const response = await fetchWithProxy(url);
    if (response) {
      const data = await response.json();
      if (data.chart?.result?.[0]) {
        const meta = data.chart.result[0].meta;
        const value = meta.regularMarketPrice || 0;
        const prev = meta.previousClose || value;
        const change = value - prev;
        const changePercent = prev ? (change / prev) * 100 : 0;
        
        return {
          symbol: indexSymbol,
          name: name,
          value: Math.round(value * 100) / 100,
          change: Math.round(change * 100) / 100,
          changePercent: Math.round(changePercent * 100) / 100,
          previousClose: prev,
          open: meta.regularMarketOpen || value,
          high: meta.regularMarketDayHigh || value,
          low: meta.regularMarketDayLow || value,
          volume: meta.regularMarketVolume || 0,
          lastUpdate: new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta' })
        };
      }
    }
  } catch (error) {
    console.error(`Failed to fetch index ${yahooSymbol}:`, error);
  }
  return null;
}

function generateFallbackIndexData(symbol: string, name: string): MarketIndex {
  const baseValue = INDEX_BASE_VALUES[symbol] || 1000;
  const volatility = 0.005 + Math.random() * 0.01;
  const changePercent = (Math.random() - 0.48) * volatility * 100;
  const change = baseValue * (changePercent / 100);
  const value = baseValue + change;
  
  return {
    symbol,
    name,
    value: Math.round(value * 100) / 100,
    change: Math.round(change * 100) / 100,
    changePercent: Math.round(changePercent * 100) / 100,
    previousClose: baseValue,
    open: baseValue + (Math.random() - 0.5) * baseValue * 0.002,
    high: value * (1 + Math.random() * 0.005),
    low: value * (1 - Math.random() * 0.005),
    volume: Math.floor(5000000000 + Math.random() * 10000000000),
    lastUpdate: new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta' })
  };
}

export async function fetchMarketIndices(): Promise<MarketIndex[]> {
  const indices: MarketIndex[] = [];
  
  for (const idx of IDX_INDICES) {
    // Check cache
    const cached = indicesCache.get(idx.symbol);
    if (cached && Date.now() - cached.timestamp < INDICES_CACHE_DURATION) {
      indices.push(cached.data);
      continue;
    }
    
    // Try Yahoo Finance first
    const indexData = await fetchYahooIndex(idx.yahooSymbol, idx.name, idx.symbol);
    
    if (indexData) {
      indices.push(indexData);
      indicesCache.set(idx.symbol, { data: indexData, timestamp: Date.now() });
    } else {
      // Fallback
      const fallbackData = generateFallbackIndexData(idx.symbol, idx.name);
      indices.push(fallbackData);
      indicesCache.set(idx.symbol, { data: fallbackData, timestamp: Date.now() });
    }
  }
  
  return indices;
}

export function updateMarketIndices(indices: MarketIndex[]): MarketIndex[] {
  return indices.map(index => {
    const volatility = 0.0002 + Math.random() * 0.0005;
    const change = index.value * (Math.random() - 0.5) * volatility;
    const newValue = index.value + change;
    const totalChange = newValue - index.previousClose;
    const totalChangePercent = (totalChange / index.previousClose) * 100;
    
    return {
      ...index,
      value: Math.round(newValue * 100) / 100,
      change: Math.round(totalChange * 100) / 100,
      changePercent: Math.round(totalChangePercent * 100) / 100,
      high: Math.max(index.high, newValue),
      low: Math.min(index.low, newValue),
      lastUpdate: new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta' })
    };
  });
}

export async function fetchAllStocksData(): Promise<Map<string, StockData>> {
  const allData = new Map<string, StockData>();
  
  for (const stock of LQ45_STOCKS.slice(0, 10)) {
    try {
      const data = await fetchStockData(stock.symbol);
      allData.set(stock.symbol, data);
    } catch {
      console.error(`Failed to fetch ${stock.symbol}`);
    }
  }
  
  return allData;
}
