import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

type TrendDirection = 'up' | 'down' | 'neutral';

interface StatCardProps {
  icon?: React.ReactNode;
  value: string | number;
  label: string;
  trend?: TrendDirection;
  trendValue?: string | number;
  iconColor?: string;
  className?: string;
}

const trendStyles: Record<TrendDirection, { icon: React.ElementType; color: string; bgColor: string }> = {
  up: {
    icon: TrendingUp,
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/15',
  },
  down: {
    icon: TrendingDown,
    color: 'text-rail-400',
    bgColor: 'bg-rail-500/15',
  },
  neutral: {
    icon: Minus,
    color: 'text-dark-300',
    bgColor: 'bg-dark-600/50',
  },
};

export default function StatCard({
  icon,
  value,
  label,
  trend,
  trendValue,
  iconColor = 'text-cyan-400',
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        'relative rounded-xl p-5 bg-gradient-card border border-dark-600 shadow-card',
        'transition-all duration-300 hover:border-cyan-500/40 hover:shadow-glow-cyan',
        className
      )}
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />

      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-dark-300 text-sm mb-2">{label}</p>
          <p className="text-3xl md:text-4xl font-bold text-white tabular-nums tracking-tight">
            {value}
          </p>

          {trend && trendValue !== undefined && (
            <div className="flex items-center gap-1.5 mt-3">
              <span
                className={cn(
                  'inline-flex items-center justify-center w-5 h-5 rounded-full',
                  trendStyles[trend].bgColor
                )}
              >
                {(() => {
                  const Icon = trendStyles[trend].icon;
                  return <Icon className={cn('w-3 h-3', trendStyles[trend].color)} />;
                })()}
              </span>
              <span className={cn('text-sm font-medium', trendStyles[trend].color)}>
                {trendValue}
              </span>
              <span className="text-dark-400 text-xs">较昨日</span>
            </div>
          )}
        </div>

        {icon && (
          <div
            className={cn(
              'w-12 h-12 rounded-xl flex items-center justify-center',
              'bg-dark-700/80 border border-dark-600',
              iconColor
            )}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
