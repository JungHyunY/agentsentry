import React, { useState } from 'react';
import { Heart, Coffee, Gift, ExternalLink, Sparkles, Server, Mail, Check, Settings2, X } from 'lucide-react';

export default function SponsoredCard({ isLight }) {
  const [activeTab, setActiveTab] = useState('coffee'); // 'coffee', 'cloud', 'ad'
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  // Default Links (User can customize)
  const [coffeeUrl, setCoffeeUrl] = useState('https://buymeacoffee.com/junghyuny');
  const [cloudUrl, setCloudUrl] = useState('https://www.digitalocean.com/?refcode=sentinel_dev');
  const [contactEmail, setContactEmail] = useState('tpp6347@gmail.com');
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard.writeText(contactEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`p-4 rounded-2xl border transition-all shadow-sm relative overflow-hidden ${
      isLight 
        ? 'bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-50/40 border-[#6b7f42]/30/80 text-slate-800' 
        : 'bg-gradient-to-br from-slate-900/95 via-slate-900 to-indigo-950/50 border-slate-800 text-slate-200'
    }`}>
      {/* Top Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#6b7f42]/10 text-[#6b7f42] dark:text-[#8a9a5b] border border-[#6b7f42]/20 flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5" />
            Developer Support
          </span>
        </div>
        
        <button
          onClick={() => setIsConfigOpen(!isConfigOpen)}
          title="후원 및 제휴 링크 설정"
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg transition"
        >
          <Settings2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Mini Tab Switcher */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/60 dark:bg-slate-800/80 mb-3 text-[11px] font-semibold">
        <button
          onClick={() => setActiveTab('coffee')}
          className={`flex-1 py-1 rounded-lg transition flex items-center justify-center gap-1 ${
            activeTab === 'coffee'
              ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-400 shadow-sm'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
          }`}
        >
          <Coffee className="w-3 h-3" />
          <span>커피 후원</span>
        </button>

        <button
          onClick={() => setActiveTab('cloud')}
          className={`flex-1 py-1 rounded-lg transition flex items-center justify-center gap-1 ${
            activeTab === 'cloud'
              ? 'bg-white dark:bg-slate-700 text-[#6b7f42] dark:text-[#8a9a5b] shadow-sm'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
          }`}
        >
          <Gift className="w-3 h-3" />
          <span>$200 혜택</span>
        </button>

        <button
          onClick={() => setActiveTab('ad')}
          className={`flex-1 py-1 rounded-lg transition flex items-center justify-center gap-1 ${
            activeTab === 'ad'
              ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
          }`}
        >
          <Mail className="w-3 h-3" />
          <span>광고 문의</span>
        </button>
      </div>

      {/* Tab 1: Buy Me a Coffee / GitHub Sponsors */}
      {activeTab === 'coffee' && (
        <div className="space-y-2.5">
          <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            이 도구가 유용하셨다면 개발자에게 <strong>따뜻한 커피 한 잔($5)</strong>을 선물해 주세요. 큰 동기부여가 됩니다!
          </p>
          <a
            href={coffeeUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-white shadow-md shadow-rose-500/20 transition"
          >
            <Coffee className="w-3.5 h-3.5" />
            <span>Buy Me a Coffee ($5 후원)</span>
            <ExternalLink className="w-3 h-3 ml-0.5 opacity-80" />
          </a>
        </div>
      )}

      {/* Tab 2: Cloud Partner Free $200 Credit Referral */}
      {activeTab === 'cloud' && (
        <div className="space-y-2.5">
          <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            인프라 호스팅 파트너사에서 신규 가입 개발자분들께 <strong>$200 무료 클라우드 크레딧</strong>을 드립니다.
          </p>
          <a
            href={cloudUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-[#6b7f42] hover:bg-[#556832] text-white shadow-md shadow-[#6b7f42]/25 transition"
          >
            <Server className="w-3.5 h-3.5" />
            <span>$200 무료 클라우드 크레딧 받기</span>
            <ExternalLink className="w-3 h-3 ml-0.5 opacity-80" />
          </a>
        </div>
      )}

      {/* Tab 3: Direct Sponsor Ad Slot */}
      {activeTab === 'ad' && (
        <div className="space-y-2.5">
          <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            AI / 클라우드 / DevOps 스타트업 및 개발 도구 스폰서 배너를 게재하실 분은 언제든 문의해 주세요.
          </p>
          <button
            onClick={copyEmail}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Mail className="w-3.5 h-3.5 text-blue-500" />}
            <span>{copied ? '이메일 주소 복사됨!' : `스폰서 문의 (${contactEmail})`}</span>
          </button>
        </div>
      )}

      {/* In-Card Config Modal */}
      {isConfigOpen && (
        <div className="absolute inset-0 bg-slate-900/95 p-4 flex flex-col justify-between text-white z-20 backdrop-blur-md rounded-2xl animate-fade-in">
          <div className="flex items-center justify-between pb-2 border-b border-slate-700">
            <span className="text-xs font-bold flex items-center gap-1">
              <Settings2 className="w-3.5 h-3.5 text-cyan-400" />
              수익화 & 후원 링크 설정
            </span>
            <button onClick={() => setIsConfigOpen(false)} className="text-slate-400 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2 text-[11px] my-1">
            <div>
              <label className="text-slate-400 block mb-0.5">Buy Me a Coffee URL:</label>
              <input
                type="text"
                value={coffeeUrl}
                onChange={(e) => setCoffeeUrl(e.target.value)}
                className="w-full px-2 py-1 bg-slate-800 rounded border border-slate-700 text-white outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-0.5">클라우드 제휴 Referral URL:</label>
              <input
                type="text"
                value={cloudUrl}
                onChange={(e) => setCloudUrl(e.target.value)}
                className="w-full px-2 py-1 bg-slate-800 rounded border border-slate-700 text-white outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-0.5">문의 수신 Gmail 주소:</label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full px-2 py-1 bg-slate-800 rounded border border-slate-700 text-white outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <button
            onClick={() => setIsConfigOpen(false)}
            className="w-full py-1 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
          >
            저장 및 닫기
          </button>
        </div>
      )}
    </div>
  );
}
