import { useState, useRef, useEffect } from 'react';
import {
  AlertTriangle,
  AlertCircle,
  Info,
  Train,
  Building2,
  Settings,
  Cpu,
  Check,
  Bell,
  ChevronDown,
} from 'lucide-react';
import Card from '@/components/ui/Card';
import { useDashboardStore } from '@/store/useDashboardStore';
import type { AlertItem, AlertLevel } from '@/types';
import { cn } from '@/lib/utils';

const levelConfig: Record<AlertLevel, { bg: string; border: string; icon: typeof AlertTriangle; label: string }> = {
  critical: {
    bg: 'bg-rail-500/20',
    border: 'border-rail-500/50',
    icon: AlertTriangle,
    label: '紧急',
  },
  warning: {
    bg: 'bg-amber-500/20',
    border: 'border-amber-500/50',
    icon: AlertCircle,
    label: '警告',
  },
  info: {
    bg: 'bg-cyan-500/20',
    border: 'border-cyan-500/50',
    icon: Info,
    label: '信息',
  },
  danger: {
    bg: 'bg-rail-500/15',
    border: 'border-rail-500/40',
    icon: AlertTriangle,
    label: '危险',
  },
};

const typeIcons: Record<AlertItem['type'], typeof Train> = {
  train: Train,
  station: Building2,
  system: Cpu,
  equipment: Settings,
};

const formatTime = (timestamp: string) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}小时前`;
  return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
};

export default function AlertPanel() {
  const { alerts, handleAlert, markAlertAsRead } = useDashboardStore();
  const [displayCount, setDisplayCount] = useState(10);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const sortedAlerts = [...alerts].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const displayedAlerts = sortedAlerts.slice(0, displayCount);
  const hasMore = displayCount < sortedAlerts.length;

  const unreadCount = alerts.filter((a) => !a.isRead).length;

  const handleScroll = () => {
    if (!scrollRef.current || isLoading || !hasMore) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    if (scrollTop + clientHeight >= scrollHeight - 50) {
      setIsLoading(true);
      setTimeout(() => {
        setDisplayCount((prev) => prev + 10);
        setIsLoading(false);
      }, 500);
    }
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', handleScroll);
    return () => el.removeEventListener('scroll', handleScroll);
  }, [isLoading, hasMore, displayCount]);

  const handleConfirm = (alert: AlertItem, e: React.MouseEvent) => {
    e.stopPropagation();
    handleAlert(alert.id);
  };

  const handleClick = (alert: AlertItem) => {
    if (!alert.isRead) {
      markAlertAsRead(alert.id);
    }
  };

  return (
    <Card
      title={
        <div className="flex items-center gap-2">
          <div className="relative">
            <Bell className="w-4 h-4 text-cyan-400" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-rail-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </div>
          <span>告警信息</span>
        </div>
      }
      headerAction={
        <span className="text-dark-300 text-xs">
          共 {sortedAlerts.length} 条
        </span>
      }
      className="h-full flex flex-col"
    >
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-2 pr-1 -mr-1 min-h-0"
      >
        {displayedAlerts.map((alert) => {
          const config = levelConfig[alert.level];
          const TypeIcon = typeIcons[alert.type];
          const LevelIcon = config.icon;

          return (
            <div
              key={alert.id}
              onClick={() => handleClick(alert)}
              className={cn(
                'relative rounded-lg border p-3 cursor-pointer transition-all duration-200',
                config.bg,
                config.border,
                !alert.isRead && 'ring-1 ring-cyan-500/30',
                'hover:brightness-110'
              )}
            >
              {!alert.isRead && (
                <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              )}

              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-0.5">
                  <div className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center',
                    alert.level === 'critical' || alert.level === 'danger'
                      ? 'bg-rail-500/30'
                      : alert.level === 'warning'
                      ? 'bg-amber-500/30'
                      : 'bg-cyan-500/30'
                  )}>
                    <LevelIcon className={cn(
                      'w-4 h-4',
                      alert.level === 'critical' || alert.level === 'danger'
                        ? 'text-rail-400'
                        : alert.level === 'warning'
                        ? 'text-amber-400'
                        : 'text-cyan-400'
                    )} />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-white font-medium text-sm truncate">
                      {alert.title}
                    </span>
                    <span className={cn(
                      'text-[10px] px-1.5 py-0.5 rounded font-medium flex-shrink-0',
                      alert.level === 'critical' || alert.level === 'danger'
                        ? 'bg-rail-500/30 text-rail-400'
                        : alert.level === 'warning'
                        ? 'bg-amber-500/30 text-amber-400'
                        : 'bg-cyan-500/30 text-cyan-400'
                    )}>
                      {config.label}
                    </span>
                  </div>

                  <p className="text-dark-200 text-xs mb-2 line-clamp-2">
                    {alert.content}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-xs text-dark-300">
                      <span className="flex items-center gap-1">
                        <TypeIcon className="w-3 h-3" />
                        {alert.trainNumber || alert.stationId || '系统'}
                      </span>
                      <span>{formatTime(alert.timestamp)}</span>
                    </div>

                    {!alert.isHandled ? (
                      <button
                        onClick={(e) => handleConfirm(alert, e)}
                        className="flex items-center gap-1 px-2 py-1 text-xs rounded bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors border border-cyan-500/30"
                      >
                        <Check className="w-3 h-3" />
                        确认
                      </button>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-emerald-400">
                        <Check className="w-3 h-3" />
                        已处理
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {hasMore && (
          <div className="flex justify-center py-2">
            <div className="flex items-center gap-1 text-dark-300 text-xs">
              <ChevronDown className={cn('w-4 h-4', isLoading && 'animate-bounce')} />
              {isLoading ? '加载中...' : '滚动加载更多'}
            </div>
          </div>
        )}

        {!hasMore && displayedAlerts.length > 0 && (
          <div className="text-center py-2 text-dark-400 text-xs">
            已加载全部告警
          </div>
        )}
      </div>
    </Card>
  );
}
