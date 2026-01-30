import { Search, ChevronDown, X, Filter } from 'lucide-react';
import { useState, useRef, useEffect, useMemo } from 'react';
import { getAvailableStocks, LQ45_STOCKS, SECTORAL_STOCKS } from '@/services/stockService';
import { cn } from '@/utils/cn';

interface StockSelectorProps {
  selectedSymbol: string;
  onSelect: (symbol: string) => void;
}

// Get unique sectors
const getAllSectors = (): string[] => {
  const allStocks = [...LQ45_STOCKS, ...SECTORAL_STOCKS];
  const sectors = [...new Set(allStocks.map(s => s.sector))];
  return sectors.sort();
};

// Get sector color
const getSectorColor = (sector: string): string => {
  const colors: Record<string, string> = {
    'Perbankan': 'from-blue-500 to-blue-600',
    'Perbankan Digital': 'from-indigo-500 to-indigo-600',
    'Telekomunikasi': 'from-cyan-500 to-cyan-600',
    'Teknologi': 'from-violet-500 to-violet-600',
    'Otomotif': 'from-slate-500 to-slate-600',
    'Alat Berat': 'from-gray-500 to-gray-600',
    'Consumer Goods': 'from-pink-500 to-pink-600',
    'Pertambangan': 'from-amber-500 to-amber-600',
    'Energi': 'from-orange-500 to-orange-600',
    'Material Dasar': 'from-stone-500 to-stone-600',
    'Petrokimia': 'from-lime-500 to-lime-600',
    'Konstruksi': 'from-yellow-500 to-yellow-600',
    'Farmasi': 'from-emerald-500 to-emerald-600',
    'Kesehatan': 'from-teal-500 to-teal-600',
    'Properti': 'from-rose-500 to-rose-600',
    'Retail': 'from-fuchsia-500 to-fuchsia-600',
    'Media': 'from-purple-500 to-purple-600',
    'Infrastruktur': 'from-sky-500 to-sky-600',
    'Transportasi': 'from-red-500 to-red-600',
    'Finansial': 'from-green-500 to-green-600',
    'Asuransi': 'from-blue-400 to-blue-500',
    'Perkebunan': 'from-green-600 to-green-700',
  };
  return colors[sector] || 'from-gray-500 to-gray-600';
};

export function StockSelector({ selectedSymbol, onSelect }: StockSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState<string | 'all' | 'lq45'>('all');
  const [showSectorFilter, setShowSectorFilter] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const sectors = useMemo(() => getAllSectors(), []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredStocks = useMemo(() => {
    let result = getAvailableStocks();
    
    // Apply sector filter
    if (selectedSector === 'lq45') {
      result = LQ45_STOCKS;
    } else if (selectedSector !== 'all') {
      result = result.filter(s => s.sector === selectedSector);
    }
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(s => 
        s.symbol.toLowerCase().includes(query) || 
        s.name.toLowerCase().includes(query) ||
        s.sector?.toLowerCase().includes(query)
      );
    }
    
    return result;
  }, [searchQuery, selectedSector]);

  const selectedStock = getAvailableStocks().find(s => s.symbol === selectedSymbol);
  const totalStocks = getAvailableStocks().length;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 bg-gray-700 hover:bg-gray-600 transition-colors rounded-lg px-4 py-3 min-w-[280px]"
      >
        <div className={cn(
          "w-10 h-10 rounded-full bg-gradient-to-br flex items-center justify-center text-white font-bold text-sm",
          getSectorColor(selectedStock?.sector || '')
        )}>
          {selectedSymbol.slice(0, 2)}
        </div>
        <div className="flex-1 text-left">
          <p className="text-white font-semibold">{selectedSymbol}</p>
          <p className="text-gray-400 text-sm truncate">{selectedStock?.name}</p>
        </div>
        <ChevronDown className={cn(
          "w-5 h-5 text-gray-400 transition-transform",
          isOpen && "rotate-180"
        )} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 bg-gray-800 rounded-lg shadow-xl border border-gray-700 z-50 overflow-hidden w-[400px]">
          {/* Header */}
          <div className="p-3 border-b border-gray-700 bg-gray-750">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">
                Total: <span className="text-white font-semibold">{totalStocks} Saham</span> | 
                Filter: <span className="text-blue-400 font-semibold">{filteredStocks.length}</span>
              </span>
              <button
                onClick={() => setShowSectorFilter(!showSectorFilter)}
                className={cn(
                  "p-1.5 rounded transition-colors",
                  showSectorFilter ? "bg-blue-500 text-white" : "bg-gray-700 text-gray-400 hover:bg-gray-600"
                )}
              >
                <Filter className="w-4 h-4" />
              </button>
            </div>
            
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kode atau nama saham..."
                className="w-full bg-gray-700 text-white rounded-lg pl-10 pr-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <X className="w-4 h-4 text-gray-400 hover:text-white" />
                </button>
              )}
            </div>
          </div>

          {/* Sector Filter */}
          {showSectorFilter && (
            <div className="p-3 border-b border-gray-700 max-h-40 overflow-y-auto">
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setSelectedSector('all')}
                  className={cn(
                    "px-2 py-1 rounded text-xs font-medium transition-colors",
                    selectedSector === 'all' 
                      ? "bg-blue-500 text-white" 
                      : "bg-gray-700 text-gray-400 hover:bg-gray-600"
                  )}
                >
                  Semua
                </button>
                <button
                  onClick={() => setSelectedSector('lq45')}
                  className={cn(
                    "px-2 py-1 rounded text-xs font-medium transition-colors",
                    selectedSector === 'lq45' 
                      ? "bg-green-500 text-white" 
                      : "bg-gray-700 text-green-400 hover:bg-gray-600"
                  )}
                >
                  ★ LQ45
                </button>
                {sectors.map((sector) => (
                  <button
                    key={sector}
                    onClick={() => setSelectedSector(sector)}
                    className={cn(
                      "px-2 py-1 rounded text-xs font-medium transition-colors",
                      selectedSector === sector 
                        ? "bg-blue-500 text-white" 
                        : "bg-gray-700 text-gray-400 hover:bg-gray-600"
                    )}
                  >
                    {sector}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stock List */}
          <div className="max-h-80 overflow-y-auto">
            {filteredStocks.length === 0 ? (
              <div className="p-4 text-center text-gray-400">
                Tidak ada hasil ditemukan
              </div>
            ) : (
              filteredStocks.map((stock) => {
                const isLQ45 = LQ45_STOCKS.some(s => s.symbol === stock.symbol);
                return (
                  <button
                    key={stock.symbol}
                    onClick={() => {
                      onSelect(stock.symbol);
                      setIsOpen(false);
                      setSearchQuery('');
                    }}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-700 transition-colors text-left border-b border-gray-700/50 last:border-0",
                      stock.symbol === selectedSymbol && "bg-blue-500/20"
                    )}
                  >
                    <div className={cn(
                      "w-10 h-10 rounded-full bg-gradient-to-br flex items-center justify-center text-white font-bold text-sm flex-shrink-0",
                      getSectorColor(stock.sector || '')
                    )}>
                      {stock.symbol.slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-white font-medium">{stock.symbol}</p>
                        {isLQ45 && (
                          <span className="px-1.5 py-0.5 bg-green-500/20 text-green-400 text-[10px] font-semibold rounded">
                            LQ45
                          </span>
                        )}
                      </div>
                      <p className="text-gray-400 text-sm truncate">{stock.name}</p>
                      <p className="text-gray-500 text-xs">{stock.sector}</p>
                    </div>
                    {stock.symbol === selectedSymbol && (
                      <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>
          
          {/* Footer */}
          <div className="p-2 border-t border-gray-700 bg-gray-750">
            <p className="text-[10px] text-gray-500 text-center">
              Primary: Yahoo Finance | Fallback: Stockbit API • {totalStocks} saham
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
