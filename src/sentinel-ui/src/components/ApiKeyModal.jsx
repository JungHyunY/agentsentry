import React, { useState, useEffect } from 'react';
import { Key, ShieldCheck, ExternalLink, Check, X, Sparkles } from 'lucide-react';
import { fetchGeminiConfig, updateGeminiApiKey } from '../services/api';

export default function ApiKeyModal({ theme = 'light', isOpen, onClose, onKeySaved }) {
  const isLight = theme === 'light';
  const [apiKey, setApiKey] = useState('');
  const [maskedKey, setMaskedKey] = useState('');
  const [hasKey, setHasKey] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadConfig();
    }
  }, [isOpen]);

  const loadConfig = async () => {
    try {
      const data = await fetchGeminiConfig();
      setHasKey(data.hasKey);
      setMaskedKey(data.maskedKey);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!apiKey.trim()) return;

    setIsLoading(true);
    try {
      const res = await updateGeminiApiKey(apiKey.trim());
      setMaskedKey(res.maskedKey);
      setHasKey(true);
      setIsSaved(true);
      setApiKey('');
      if (onKeySaved) onKeySaved();
      setTimeout(() => {
        setIsSaved(false);
        onClose();
      }, 1500);
    } catch (e) {
      console.error('Failed to update API key:', e);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 backdrop-blur-sm flex items-center justify-center p-4 transition-colors ${
      isLight ? 'bg-slate-900/40' : 'bg-slate-950/80'
    }`}>
      <div className={`rounded-3xl w-full max-w-md p-6 shadow-2xl relative border transition-all ${
        isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#6b7f42]/10 text-[#6b7f42] dark:text-[#8a9a5b] border border-[#6b7f42]/20">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base">Gemini API 키 설정</h3>
              <p className="text-xs text-slate-500">AI 자율 장애 진단에 사용됩니다</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="space-y-4 mt-4">
          {/* Current Status */}
          <div className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
            hasKey 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400' 
              : 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-400'
          }`}>
            <div className="flex items-center gap-2 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>{hasKey ? `현재 등록된 키: ${maskedKey}` : '등록된 API 키가 없습니다'}</span>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              새 Gemini API Key 입력
            </label>
            <input
              type="password"
              placeholder="AIzaSy..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono outline-none transition focus:ring-2 focus:ring-blue-500/30 ${
                isLight ? 'bg-slate-50 border-slate-300 text-slate-800' : 'bg-slate-950 border-slate-800 text-white'
              }`}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
            <span>키가 없으신가요?</span>
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noreferrer"
              className="text-[#6b7f42] dark:text-[#8a9a5b] font-semibold flex items-center gap-1 hover:underline"
            >
              <span>Google AI Studio에서 무료 발급</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              닫기
            </button>
            <button
              type="submit"
              disabled={isLoading || !apiKey.trim()}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-[#6b7f42] hover:bg-[#556832] disabled:opacity-50 text-white shadow-md shadow-[#6b7f42]/25 transition"
            >
              {isSaved ? <Check className="w-4 h-4 text-white" /> : <Sparkles className="w-4 h-4" />}
              <span>{isSaved ? '저장 완료!' : isLoading ? '저장 중...' : 'API 키 저장'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
