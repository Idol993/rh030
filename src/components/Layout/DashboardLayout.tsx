import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { TrainFront } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DashboardLayoutProps {
  title?: string;
  className?: string;
}

export default function DashboardLayout({
  title = '高铁智慧客运与调度指挥大屏',
  className,
}: DashboardLayoutProps) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', { hour12: false });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'long',
    });
  };

  return (
    <div className={cn('relative h-screen w-screen overflow-hidden bg-dark-950 bg-grid', className)}>
      <div className="absolute inset-0 pointer-events-none z-10">
        <div className="absolute top-0 left-0 w-32 h-32 border-l-2 border-t-2 border-cyan-500/60">
          <div className="absolute top-0 left-0 w-4 h-4 border-l-2 border-t-2 border-rail-500" />
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 border-r-2 border-t-2 border-cyan-500/60">
          <div className="absolute top-0 right-0 w-4 h-4 border-r-2 border-t-2 border-rail-500" />
        </div>
        <div className="absolute bottom-0 left-0 w-32 h-32 border-l-2 border-b-2 border-cyan-500/60">
          <div className="absolute bottom-0 left-0 w-4 h-4 border-l-2 border-b-2 border-rail-500" />
        </div>
        <div className="absolute bottom-0 right-0 w-32 h-32 border-r-2 border-b-2 border-cyan-500/60">
          <div className="absolute bottom-0 right-0 w-4 h-4 border-r-2 border-b-2 border-rail-500" />
        </div>

        <div className="absolute top-20 left-8 right-8 h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />
        <div className="absolute bottom-20 left-8 right-8 h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />
      </div>

      <header className="relative h-20 flex items-center justify-center z-20">
        <div className="absolute left-8 top-1/2 -translate-y-1/2 flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-rail-500 animate-pulse" />
          <span className="text-cyan-400 font-mono text-sm">{formatDate(currentTime)}</span>
        </div>

        <div className="relative flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="h-px w-16 bg-gradient-to-r from-transparent via-cyan-500/60 to-cyan-500" />
            <div className="w-2 h-2 rotate-45 border border-cyan-500/60" />
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-rail-500 to-rail-700 flex items-center justify-center shadow-glow-rail">
              <TrainFront className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-wider text-gradient-rail glow-text">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rotate-45 border border-cyan-500/60" />
            <div className="h-px w-16 bg-gradient-to-l from-transparent via-cyan-500/60 to-cyan-500" />
          </div>
        </div>

        <div className="absolute right-8 top-1/2 -translate-y-1/2 flex items-center gap-3">
          <span className="text-dark-300 text-sm">系统时间</span>
          <span className="text-cyan-400 font-mono text-2xl font-bold glow-text tabular-nums">
            {formatTime(currentTime)}
          </span>
          <div className="w-3 h-3 rounded-full bg-cyan-500 animate-pulse" />
        </div>
      </header>

      <div className="h-px w-full bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent" />

      <main className="relative h-[calc(100vh-80px)] p-4 md:p-6 overflow-hidden z-20">
        <Outlet />
      </main>
    </div>
  );
}
