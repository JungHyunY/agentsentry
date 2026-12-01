import React, { useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Clock, Sparkles, Filter, Search, ChevronRight, Activity, Flame, ShieldAlert, Check, Layers, Zap, Tag } from 'lucide-react';

const AVAILABLE_TAGS = ['DATABASE', 'NETWORK', 'MEMORY_LEAK', 'NULL_POINTER', 'SECURITY', 'CONCURRENCY', 'PERFORMANCE'];

export default function IncidentsView({
  theme = 'light',
  incidents,
  onSelectIncident,
  selectedIncident,
  onUpdateStatus,
  onDiagnose,
  isDiagnosing
}) {
  const isLight = theme === 'light';
  const [filterSeverity, setFilterSeverity] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterTag, setFilterTag] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = incidents.filter((inc) => {
    if (filterSeverity && inc.severity !== filterSeverity) return false;
    if (filterStatus && inc.status !== filterStatus) return false;
    if (filterTag && (!inc.tags || !inc.tags.includes(filterTag))) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        inc.title.toLowerCase().includes(q) ||
        inc.exceptionType.toLowerCase().includes(q) ||
        inc.projectName.toLowerCase().includes(q) ||
        (inc.tags && inc.tags.some(t => t.toLowerCase().includes(q))) ||
        (inc.sampleMessage && inc.sampleMessage.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const getSeverityBadge = (sev) => {
    switch (sev) {
      case 'Critical':
        return 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800';
      case 'High':
        return 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800';
      case 'Medium':
        return 'bg-[#6b7f42]/15 text-[#3d4b1f] dark:text-[#8a9a5b] border-[#6b7f42]/40 dark:bg-[#6b7f42]/20 dark:text-[#8a9a5b] dark:border-[#6b7f42]/30';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
    }
  };

  const getStatusBadge = (st) => {
    switch (st) {
      case 'Open':
        return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/80 dark:text-rose-300';
      case 'Investigating':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/80 dark:text-amber-300';
      case 'Resolved':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300';
    }
  };

  const getProjectTagColor = (projName) => {
    if (!projName) return 'bg-slate-100 text-slate-700 border-slate-300';
    if (projName.includes('RAG')) return 'bg-[#6b7f42]/15 text-[#3d4b1f] dark:text-[#8a9a5b] border-[#6b7f42]/40 dark:bg-[#6b7f42]/20 dark:text-[#8a9a5b] dark:border-[#6b7f42]/30';
    if (projName.includes('SAP')) return 'bg-cyan-100 text-cyan-800 border-cyan-300 dark:bg-cyan-950 dark:text-cyan-300 dark:border-cyan-800';
    if (projName.includes('STO') || projName.includes('Asset')) return 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-800';
    return 'bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-800';
  };

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className={`p-4 rounded-2xl border shadow-sm flex items-center justify-between gap-4 transition ${
        isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
      }`}>
        <div className="flex items-center gap-3 flex-1">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="프로젝트명, 인시던트 제목, 예외 타입, 메시지 실시간 검색..."
              className={`w-full rounded-xl pl-10 pr-4 py-2 text-xs outline-none border transition ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-800 placeholder-slate-400 focus:border-[#6b7f42] focus:bg-white'
                  : 'bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-600 focus:border-[#6b7f42]'
              }`}
            />
          </div>

          {/* Severity Filter */}
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className={`rounded-xl px-3 py-2 text-xs font-semibold border outline-none cursor-pointer ${
              isLight ? 'bg-slate-50 border-slate-300 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-200'
            }`}
          >
            <option value="">전체 심각도</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className={`rounded-xl px-3 py-2 text-xs font-semibold border outline-none cursor-pointer ${
              isLight ? 'bg-slate-50 border-slate-300 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-200'
            }`}
          >
            <option value="">전체 상태</option>
            <option value="Open">Open (미해결)</option>
            <option value="Investigating">Investigating (조사중)</option>
            <option value="Resolved">Resolved (해결됨)</option>
          </select>
        </div>

        <span className="text-xs font-mono text-slate-500 font-semibold">
          총 {filtered.length}개 인시던트 클러스터
        </span>
      </div>

      {/* Semantic Auto-Triage Tag Filter Bar */}
      <div className="flex items-center gap-1.5 flex-wrap px-1">
        <span className="text-[11px] font-bold text-slate-400 mr-1 flex items-center gap-1">
          <Tag className="w-3 h-3 text-cyan-500" />
          트리아지 태그:
        </span>
        <button
          onClick={() => setFilterTag('')}
          className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold transition ${
            filterTag === ''
              ? 'bg-[#6b7f42] text-white shadow-sm'
              : isLight ? 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50' : 'bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700'
          }`}
        >
          전체 보기
        </button>
        {AVAILABLE_TAGS.map((t) => (
          <button
            key={t}
            onClick={() => setFilterTag(filterTag === t ? '' : t)}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-mono font-semibold transition ${
              filterTag === t
                ? 'bg-cyan-600 text-white shadow-sm'
                : isLight ? 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50' : 'bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
          >
            #{t}
          </button>
        ))}
      </div>

      {/* Incidents Table */}
      <div className={`rounded-2xl border shadow-sm overflow-hidden ${
        isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
      }`}>
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-500 opacity-60" />
            <p className="font-semibold text-sm">감지된 장애 인시던트가 없습니다.</p>
            <p className="text-[11px] mt-1 text-slate-500">모든 시스템이 정상 작동 중이거나 필터 조건에 맞는 인시던트가 없습니다.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((inc) => (
              <div
                key={inc.id}
                onClick={() => onSelectIncident(inc)}
                className={`p-4 transition cursor-pointer flex items-center justify-between group ${
                  selectedIncident?.id === inc.id
                    ? isLight ? 'bg-[#6b7f42]/10 border-l-4 border-[#6b7f42]' : 'bg-[#6b7f42]/20 border-l-4 border-[#6b7f42]'
                    : isLight ? 'hover:bg-slate-50' : 'hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-start gap-3.5 overflow-hidden flex-1 pr-4">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                    inc.severity === 'Critical' || inc.isAnomalySpike
                      ? 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-400'
                      : 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-400'
                  }`}>
                    {inc.severity === 'Critical' || inc.isAnomalySpike ? <Flame className="w-5 h-5 text-rose-600 animate-pulse" /> : <AlertTriangle className="w-5 h-5" />}
                  </div>

                  <div className="overflow-hidden flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      {/* Project Origin Badge */}
                      <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border flex items-center gap-1 shadow-sm ${getProjectTagColor(inc.projectName)}`}>
                        <Layers className="w-2.5 h-2.5" />
                        {inc.projectName || '미지정 프로젝트'}
                      </span>

                      {/* Anomaly Spike Warning Badge */}
                      {inc.isAnomalySpike && (
                        <span className="text-[10px] px-2.5 py-0.5 rounded-full font-mono font-extrabold bg-gradient-to-r from-rose-600 to-amber-500 text-white animate-pulse flex items-center gap-1 shadow-md shadow-rose-500/20 border border-rose-400">
                          <Zap className="w-2.5 h-2.5" />
                          ANOMALY SPIKE
                        </span>
                      )}

                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold border ${getSeverityBadge(inc.severity)}`}>
                        {inc.severity.toUpperCase()}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${getStatusBadge(inc.status)}`}>
                        {inc.status}
                      </span>

                      {/* Semantic Auto-Triage Tags */}
                      {inc.tags && inc.tags.length > 0 && inc.tags.map((t) => (
                        <span key={t} className="text-[10px] px-2 py-0.5 rounded-lg font-mono font-bold bg-cyan-950/80 text-cyan-300 border border-cyan-800/80">
                          #{t}
                        </span>
                      ))}

                      <span className="font-mono text-[10px] text-[#6b7f42] dark:text-[#8a9a5b] font-bold bg-[#6b7f42]/15 dark:bg-[#6b7f42]/20 px-2 py-0.5 rounded border border-[#6b7f42]/30 dark:border-[#6b7f42]/30">
                        {inc.occurrenceCount.toLocaleString()}회 발생 (군집화됨)
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        FP: {inc.fingerprint}
                      </span>
                    </div>

                    <h3 className={`text-xs font-bold truncate mb-1 ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}>
                      {inc.title}
                    </h3>

                    <p className="text-[11px] text-slate-500 truncate font-mono">
                      {inc.sampleMessage || inc.sampleStackTrace || '에러 로그 상세'}
                    </p>

                    <div className="flex items-center gap-4 text-[10px] text-slate-400 font-mono mt-1.5">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        최초: {new Date(inc.firstSeenUtc).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span>•</span>
                      <span>
                        최근: {new Date(inc.lastSeenUtc).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span>•</span>
                      <span className="text-slate-500 font-sans">
                        환경: <strong>{inc.environment}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {inc.diagnosis ? (
                    <span className="flex items-center gap-1 text-[11px] text-purple-700 dark:text-purple-300 font-semibold px-2.5 py-1 bg-purple-50 dark:bg-purple-950 rounded-xl border border-purple-200 dark:border-purple-800">
                      <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                      AI 진단 완료
                    </span>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDiagnose(inc.id);
                      }}
                      disabled={isDiagnosing}
                      className="flex items-center gap-1 text-[11px] font-semibold px-3 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl shadow-md hover:from-purple-500 hover:to-indigo-500 transition"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      AI 실시간 진단
                    </button>
                  )}
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#6b7f42] transition" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
