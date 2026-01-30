import React, { useState, useEffect } from 'react';
import { getStockbitToken, setStockbitToken, removeStockbitToken, isAuthenticated } from '@/services/stockService';

interface TokenSettingsProps {
  onClose: () => void;
  onTokenChange: () => void;
}

export const TokenSettings: React.FC<TokenSettingsProps> = ({ onClose, onTokenChange }) => {
  const [token, setToken] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [isAuth, setIsAuth] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const currentToken = getStockbitToken();
    if (currentToken) {
      setToken(currentToken);
    }
    setIsAuth(isAuthenticated());
  }, []);

  const handleSave = () => {
    if (token.trim()) {
      setStockbitToken(token.trim());
      setIsAuth(true);
      setSaved(true);
      onTokenChange();
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const handleRemove = () => {
    removeStockbitToken();
    setToken('');
    setIsAuth(false);
    onTokenChange();
  };

  const maskToken = (t: string) => {
    if (t.length <= 8) return '••••••••';
    return t.substring(0, 4) + '••••••••••••••••••••' + t.substring(t.length - 4);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Stockbit API Token</h2>
                <p className="text-blue-200 text-sm">Konfigurasi akses data real-time</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status */}
          <div className={`flex items-center space-x-3 p-4 rounded-xl ${isAuth ? 'bg-green-500/10 border border-green-500/30' : 'bg-yellow-500/10 border border-yellow-500/30'}`}>
            <div className={`w-3 h-3 rounded-full ${isAuth ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`} />
            <span className={isAuth ? 'text-green-400' : 'text-yellow-400'}>
              {isAuth ? 'Token Aktif - Terhubung ke Stockbit API' : 'Belum ada token aktif'}
            </span>
          </div>

          {/* Token Input */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-300">
              API Token / Access Token
            </label>
            <div className="relative">
              <input
                type={showToken ? 'text' : 'password'}
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Masukkan token Stockbit Anda..."
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-12"
              />
              <button
                type="button"
                onClick={() => setShowToken(!showToken)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                {showToken ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
            {token && !showToken && (
              <p className="text-xs text-gray-500 font-mono">
                {maskToken(token)}
              </p>
            )}
          </div>

          {/* Info Box */}
          <div className="bg-gray-700/50 rounded-xl p-4 space-y-3">
            <h4 className="font-semibold text-white flex items-center space-x-2">
              <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Cara Mendapatkan Token:</span>
            </h4>
            <ol className="text-sm text-gray-300 space-y-2 list-decimal list-inside">
              <li>Login ke <a href="https://stockbit.com" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">stockbit.com</a></li>
              <li>Buka <strong>Developer Tools</strong> (F12)</li>
              <li>Pergi ke tab <strong>Application → Storage → Cookies</strong></li>
              <li>Cari cookie bernama <code className="bg-gray-600 px-1 rounded">access_token</code></li>
              <li>Copy nilai token tersebut</li>
            </ol>
          </div>

          {/* Current Token Info */}
          {isAuth && (
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-300">Token Aktif</p>
                  <p className="text-xs text-gray-400 font-mono mt-1">{maskToken(getStockbitToken())}</p>
                </div>
                <button
                  onClick={handleRemove}
                  className="px-3 py-1.5 bg-red-500/20 text-red-400 rounded-lg text-sm hover:bg-red-500/30 transition-colors"
                >
                  Hapus Token
                </button>
              </div>
            </div>
          )}

          {/* Success Message */}
          {saved && (
            <div className="bg-green-500/20 border border-green-500/30 rounded-xl p-3 flex items-center space-x-2">
              <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-green-400 text-sm">Token berhasil disimpan!</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-700/50 px-6 py-4 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
          >
            Batal
          </button>
          <button
            onClick={handleSave}
            disabled={!token.trim()}
            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-purple-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Simpan Token
          </button>
        </div>
      </div>
    </div>
  );
};

export default TokenSettings;
