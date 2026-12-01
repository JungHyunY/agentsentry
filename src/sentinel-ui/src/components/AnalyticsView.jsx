import React from 'react';
import { BarChart3, TrendingUp, AlertOctagon, CheckCircle2, ShieldCheck, Activity, Flame, Layers } from 'lucide-react';

export default function AnalyticsView({ theme = 'light', metrics }) {
  const isLight = theme === 'light';

  if (!metrics) return null;

  const getHealthBadge = (st) => {
    switch (st) {
      case 'Healthy':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300';
      case 'Warning':
        return 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-300';
      case 'Critical':
        return 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950 dark:text-rose-300';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Metric Cards Grid */}
      <div className="grid grid-cols-4 gap-4">
        <div className={`p-4 rounded-2xl border shadow-sm space-y-1 ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
        }`}>
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>수집된 총 로그 (BigData)</span>
            <Activity className="w-4 h-4 text-[#6b7f42] dark:text-[#8a9a5b]" />
          </div>
          <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
            {metrics.totalLogsIngested.toLocaleString()}건
          </p>
          <span className="text-[10px] text-slate-400 block font-mono">실시간 빅데이터 인덱싱 완료</span>
        </div>

        <div className={`p-4 rounded-2xl border shadow-sm space-y-1 ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
        }`}>
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>에러 발생률 (Error Rate)</span>
            <TrendingUp className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-bold font-mono text-rose-600">
            {metrics.errorRatePercentage}%
          </p>
          <span className="text-[10px] text-slate-400 block">전체 트래픽 대비 에러 비중</span>
        </div>

        <div className={`p-4 rounded-2xl border shadow-sm space-y-1 ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
        }`}>
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>군집화된 인시던트</span>
            <AlertOctagon className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold font-mono text-amber-600">
            {metrics.totalIncidentsCount}개
          </p>
          <span className="text-[10px] text-slate-400 block">
            Critical {metrics.criticalIncidentsCount}개 / High {metrics.highIncidentsCount}개
          </span>
        </div>

        <div className={`p-4 rounded-2xl border shadow-sm space-y-1 ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
        }`}>
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>해결된 인시던트</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold font-mono text-emerald-600">
            {metrics.resolvedIncidentsCount}개
          </p>
          <span className="text-[10px] text-slate-400 block font-mono">조치 완료율 {(metrics.totalIncidentsCount > 0 ? (metrics.resolvedIncidentsCount / metrics.totalIncidentsCount * 100).toFixed(0) : 0)}%</span>
        </div>
      </div>

      {/* Multi-Project Health Comparison Matrix */}
      {metrics.projectHealths && metrics.projectHealths.length > 0 && (
        <div className={`p-5 rounded-2xl border shadow-sm space-y-3.5 ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#6b7f42] dark:text-[#8a9a5b]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                프로젝트별 실시간 건강도 및 장애 비교 매트릭스 (Project Health Matrix)
              </h3>
            </div>
            <span className="text-[10px] font-mono text-slate-400">총 {metrics.projectHealths.length}개 모니터링 프로젝트</span>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {metrics.projectHealths.map((p) => (
              <div
                key={p.projectId}
                className={`p-4 rounded-2xl border space-y-2.5 transition ${
                  isLight ? 'bg-slate-50/80 border-slate-200 hover:border-slate-300' : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900 dark:text-white truncate pr-2">
                    {p.projectName}
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold font-mono border ${getHealthBadge(p.healthStatus)}`}>
                    {p.healthStatus}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[11px] font-mono pt-1">
                  <div>
                    <span className="text-slate-400 text-[10px] block">총 로그</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{p.totalLogs.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">에러 건수</span>
                    <span className="font-bold text-rose-600">{p.errorCount.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">인시던트</span>
                    <span className="font-bold text-amber-600">{p.incidentCount}개</span>
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 font-sans flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-800">
                  <span>환경: <strong>{p.environment}</strong></span>
                  <span className="font-mono text-[#6b7f42] dark:text-[#8a9a5b]">{p.projectId}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hourly Trend & Top Exceptions */}
      <div className="grid grid-cols-12 gap-6">
        {/* Hourly Volume Bar Chart (7 cols) */}
        <div className={`col-span-7 p-5 rounded-2xl border shadow-sm space-y-4 ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
        }`}>
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              시간대별 에러 스파이크 모니터링 (Hourly Volume)
            </h3>
            <span className="text-[10px] font-mono text-slate-400">최근 12개 시간 구간</span>
          </div>

          <div className="h-44 flex items-end gap-3 pt-6 pb-2 border-b border-slate-100 dark:border-slate-800">
            {metrics.hourlyVolumes.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                시간대별 데이터 수집 대기 중...
              </div>
            ) : (
              metrics.hourlyVolumes.map((v, i) => {
                const maxTotal = Math.max(...metrics.hourlyVolumes.map((x) => x.totalCount), 1);
                const heightPct = Math.max((v.totalCount / maxTotal) * 100, 10);
                const errorPct = v.totalCount > 0 ? (v.errorCount / v.totalCount) * 100 : 0;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative">
                    <div
                      className="w-full rounded-t-lg bg-slate-200 dark:bg-slate-800 relative overflow-hidden transition-all duration-300 group-hover:opacity-90"
                      style={{ height: `${heightPct}%` }}
                    >
                      <div
                        className="w-full bg-rose-500 absolute bottom-0 transition-all duration-300"
                        style={{ height: `${errorPct}%` }}
                      />
                    </div>
                    <span className="text-[9px] font-mono text-slate-400 truncate w-full text-center">
                      {v.hourLabel.slice(11, 16)}
                    </span>

                    <div className="absolute -top-10 opacity-0 group-hover:opacity-100 bg-slate-950 text-white text-[10px] px-2 py-1 rounded shadow-lg pointer-events-none transition whitespace-nowrap z-20 font-mono">
                      에러: {v.errorCount} / 총 {v.totalCount}건
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Top Exceptions List (5 cols) */}
        <div className={`col-span-5 p-5 rounded-2xl border shadow-sm space-y-4 ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
        }`}>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
            최다 발생 예외 패턴 TOP 5 (Top Exceptions)
          </h3>

          <div className="space-y-2.5">
            {metrics.topExceptions.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">감지된 예외 패턴이 없습니다.</p>
            ) : (
              metrics.topExceptions.map((ex, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 overflow-hidden pr-2">
                    <span className="w-5 h-5 rounded-md bg-[#6b7f42]/15 dark:bg-[#6b7f42]/20 text-[#6b7f42] dark:text-[#8a9a5b] font-bold font-mono text-[10px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="font-mono truncate font-semibold text-slate-800 dark:text-slate-200">
                      {ex.exceptionType}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-900 shrink-0">
                    {ex.count.toLocaleString()}회
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
