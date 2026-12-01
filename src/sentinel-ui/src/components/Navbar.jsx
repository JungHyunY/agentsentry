import React from 'react';
import { Shield, Layers, Plus, UploadCloud, Play, Sun, Moon, Heart, Github, Sparkles } from 'lucide-react';

export default function Navbar({
  theme = 'light',
  onToggleTheme,
  projects,
  selectedProject,
  onSelectProject,
  onOpenCreateProject,
  onOpenUpload,
  onSimulateError,
  isSimulating,
  onOpenApiKeyModal
}) {
  const isLight = theme === 'light';

  return (
    <header className={`h-16 px-6 border-b flex items-center justify-between sticky top-0 z-40 backdrop-blur-md transition-colors ${
      isLight ? 'bg-white/95 border-slate-200 text-slate-800' : 'bg-slate-900/95 border-slate-800 text-white'
    }`}>
      {/* Brand: AgentSentry */}
      <div className="flex items-center gap-3">
        <img
          src={isLight ? "/assets/agentsentry_tactical_logo_light.svg" : "/assets/agentsentry_tactical_logo_dark.svg"}
          alt="AgentSentry Tactical"
          className="w-10 h-10 rounded-2xl border border-[#6b7f42]/40 shadow-md object-cover select-none"
        />
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-black text-base tracking-tight">
              AgentSentry <span className="text-[#6b7f42] dark:text-[#8a9a5b] font-bold">Sentinel</span>
            </h1>
            <span className="text-[10px] px-2.5 py-0.5 rounded-full font-mono font-bold bg-[#6b7f42]/15 text-[#3d4b1f] dark:text-[#8a9a5b] border border-[#6b7f42]/40">
              AIOps Observability
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">실시간 텔레메트리 군집화 & AI 자율 진단 AIOps 플랫폼</p>
        </div>
      </div>

      {/* Center: Multi-Project Switcher */}
      <div className="flex items-center gap-2">
        <div className={`flex items-center gap-2 rounded-xl px-3 py-1.5 shadow-inner border transition ${
          isLight ? 'bg-slate-100 border-slate-300' : 'bg-slate-950 border-slate-800'
        }`}>
          <Layers className="w-4 h-4 text-[#6b7f42] dark:text-[#8a9a5b]" />
          <select
            value={selectedProject?.id || 'all'}
            onChange={(e) => {
              const val = e.target.value;
              if (val === 'all') {
                onSelectProject(null);
              } else {
                const p = projects.find((x) => x.id === val);
                if (p) onSelectProject(p);
              }
            }}
            className={`bg-transparent text-xs font-semibold outline-none cursor-pointer pr-2 max-w-[240px] truncate ${
              isLight ? 'text-slate-800' : 'text-slate-200'
            }`}
          >
            <option value="all" className={isLight ? 'bg-white text-slate-800 font-bold' : 'bg-slate-900 text-slate-200 font-bold'}>
              전체 관제 대상 (통합 뷰)
            </option>
            {projects.map((proj) => (
              <option key={proj.id} value={proj.id} className={isLight ? 'bg-white text-slate-800' : 'bg-slate-900 text-slate-200'}>
                {proj.name} ({proj.systemType || 'General'})
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={onOpenCreateProject}
          title="신규 모니터링 프로젝트 등록"
          className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Right Controls: Ingest, Simulate, Sponsor, Theme */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={onOpenUpload}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#6b7f42] hover:bg-[#556832] text-white text-xs font-bold rounded-xl shadow-md shadow-[#6b7f42]/20 border border-[#8a9a5b]/40 transition"
        >
          <UploadCloud className="w-3.5 h-3.5" />
          <span>로그 업로드</span>
        </button>

        <button
          onClick={onSimulateError}
          disabled={isSimulating}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-700/50 text-xs font-semibold rounded-xl transition"
        >
          <Play className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
          <span>에러 시뮬레이션</span>
        </button>

        {/* API Key Modal Button */}
        <button
          onClick={onOpenApiKeyModal}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 transition"
          title="Gemini API 키 조회 및 설정"
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-500 dark:text-cyan-400" />
          <span>API 키 설정</span>
        </button>

        {/* Sponsor / GitHub Button */}
        <a
          href="https://github.com/JungHyunY"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 text-xs font-semibold rounded-xl transition"
          title="개인 오픈소스 개발자 후원하기"
        >
          <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
          <span>후원</span>
        </a>

        {/* Theme Toggle */}
        <button
          onClick={onToggleTheme}
          className={`p-2 rounded-xl border transition ${
            isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300' : 'bg-slate-800 hover:bg-slate-700 text-cyan-300 border-slate-700'
          }`}
          title={isLight ? 'Dark 테마로 전환' : 'Light 테마로 전환'}
        >
          {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}
