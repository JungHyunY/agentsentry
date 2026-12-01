import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Filter, RefreshCw, Layers, Radio, Search, Pause, Play, ArrowDownCircle } from 'lucide-react';

export default function LogStreamView({ theme = 'light', logs = [], onRefresh, isRefreshing }) {
  const isLight = theme === 'light';
  const [levelFilter, setLevelFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLiveStream, setIsLiveStream] = useState(true);
  const [liveLogs, setLiveLogs] = useState([]);
  const [autoScroll, setAutoScroll] = useState(true);
  const logTerminalRef = useRef(null);

  // Sync initial logs prop
  useEffect(() => {
    if (logs && logs.length > 0) {
      setLiveLogs(logs);
    }
  }, [logs]);

  // SSE Live Streaming connection
  useEffect(() => {
    if (!isLiveStream) return;

    const url = `/api/v1/logs/stream${levelFilter ? `?logLevel=${encodeURIComponent(levelFilter)}` : ''}`;
    const es = new EventSource(url);

    es.onmessage = (event) => {
      if (!event.data || event.data.trim() === '') return;
      try {
        const incoming = JSON.parse(event.data);
        if (Array.isArray(incoming) && incoming.length > 0) {
          setLiveLogs((prev) => {
            const existingIds = new Set(prev.map((item) => item.id));
            const freshItems = incoming.filter((item) => !existingIds.has(item.id));
            if (freshItems.length === 0) return prev;
            return [...freshItems, ...prev].slice(0, 300);
          });
        }
      } catch (err) {
        // keepalive or non-json message
      }
    };

    es.onerror = () => {
      // EventSource will automatically retry in background
    };

    return () => {
      es.close();
    };
  }, [isLiveStream, levelFilter]);

  // Auto-scroll on new logs if enabled
  useEffect(() => {
    if (autoScroll && logTerminalRef.current) {
      logTerminalRef.current.scrollTop = 0;
    }
  }, [liveLogs, autoScroll]);

  const displayLogs = liveLogs.filter((l) => {
    if (levelFilter && l.logLevel !== levelFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        (l.message && l.message.toLowerCase().includes(q)) ||
        (l.exceptionType && l.exceptionType.toLowerCase().includes(q)) ||
        (l.projectName && l.projectName.toLowerCase().includes(q)) ||
        (l.source && l.source.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const getLevelColor = (level) => {
    switch (level) {
      case 'FATAL':
        return 'text-rose-600 bg-rose-100 dark:bg-rose-950 dark:text-rose-300 border-rose-300';
      case 'ERROR':
        return 'text-rose-600 bg-rose-50 dark:bg-rose-950/60 dark:text-rose-400 border-rose-200';
      case 'WARN':
        return 'text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-400 border-amber-200';
      default:
        return 'text-[#6b7f42] dark:text-[#8a9a5b] bg-[#6b7f42]/15 dark:bg-[#6b7f42]/20 dark:text-[#8a9a5b] border-[#6b7f42]/30';
    }
  };

  return (
    <div className={`rounded-2xl border shadow-sm overflow-hidden flex flex-col h-[750px] ${
      isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
    }`}>
      {/* Log Header */}
      <div className={`p-4 border-b flex items-center justify-between gap-3 ${
        isLight ? 'border-slate-200 bg-slate-50' : 'border-slate-800 bg-slate-950/60'
      }`}>
        <div className="flex items-center gap-3">
          <Terminal className="w-4 h-4 text-[#6b7f42] dark:text-[#8a9a5b]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
            실시간 텔레메트리 스트림 (Live Telemetry Stream)
          </h3>

          {/* SSE Live Status Indicator */}
          <button
            onClick={() => setIsLiveStream(!isLiveStream)}
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold flex items-center gap-1.5 transition shadow-sm ${
              isLiveStream
                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-500 border border-slate-300 dark:border-slate-700'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isLiveStream ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
            <span>{isLiveStream ? 'LIVE SSE ON' : 'PAUSED'}</span>
          </button>

          <span className="text-[10px] font-mono text-slate-400">
            {displayLogs.length}개 로그
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Search box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="로그 메시지 검색..."
              className={`rounded-xl pl-8 pr-2.5 py-1 text-xs outline-none border w-44 transition ${
                isLight
                  ? 'bg-white border-slate-300 text-slate-800 focus:border-[#6b7f42]'
                  : 'bg-slate-950 border-slate-800 text-slate-200 focus:border-[#6b7f42]'
              }`}
            />
          </div>

          {/* Level Filter */}
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className={`rounded-xl px-2.5 py-1 text-xs font-semibold border outline-none cursor-pointer ${
              isLight ? 'bg-white border-slate-300 text-slate-800' : 'bg-slate-900 border-slate-800 text-slate-200'
            }`}
          >
            <option value="">전체 레벨</option>
            <option value="INFO">INFO</option>
            <option value="WARN">WARN</option>
            <option value="ERROR">ERROR</option>
            <option value="FATAL">FATAL</option>
          </select>

          {/* Manual Refresh */}
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            title="수동 즉시 새로고침"
            className={`p-1.5 rounded-xl border transition ${
              isLight ? 'bg-white hover:bg-slate-100 text-slate-600' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Log Terminal Window */}
      <div
        ref={logTerminalRef}
        className="flex-1 overflow-y-auto font-mono text-[11px] p-4 bg-slate-950 text-slate-200 space-y-1.5 scroll-smooth"
      >
        {displayLogs.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-500">
            {isLiveStream ? '수신 대기 중... 새로운 텔레메트리 로그가 실시간으로 표시됩니다.' : '표시할 로그가 없습니다.'}
          </div>
        ) : (
          displayLogs.map((l) => (
            <div key={l.id} className="leading-relaxed hover:bg-slate-900/90 p-1.5 rounded transition flex items-start gap-2">
              <span className="text-slate-500 shrink-0 select-none">
                {l.timestampUtc ? new Date(l.timestampUtc).toISOString().slice(11, 19) : '--:--:--'}
              </span>

              {/* Project Tag */}
              <span className="px-1.5 py-0.2 rounded text-[10px] font-sans font-bold bg-slate-800 text-cyan-300 border border-slate-700 shrink-0">
                {l.projectName || '프로젝트'}
              </span>

              <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold border shrink-0 ${getLevelColor(l.logLevel)}`}>
                {l.logLevel}
              </span>
              {l.exceptionType && (
                <span className="text-rose-400 font-bold shrink-0">
                  [{l.exceptionType}]
                </span>
              )}
              <span className="text-slate-200 break-all">{l.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
