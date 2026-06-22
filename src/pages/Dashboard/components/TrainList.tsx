import { Train, ArrowRight, Clock, CheckCircle, AlertCircle, Ban } from 'lucide-react';
import Card from '@/components/ui/Card';
import { useDashboardStore } from '@/store/useDashboardStore';
import type { TrainStatus } from '@/types';
import { cn } from '@/lib/utils';

const statusConfig: Record<TrainStatus, { color: string; bg: string; label: string; icon: typeof Train }> = {
  running: { color: 'text-emerald-400', bg: 'bg-emerald-500/20', label: '运行中', icon: Train },
  arrived: { color: 'text-cyan-400', bg: 'bg-cyan-500/20', label: '已到站', icon: CheckCircle },
  delayed: { color: 'text-amber-400', bg: 'bg-amber-500/20', label: '晚点', icon: Clock },
  boarding: { color: 'text-blue-400', bg: 'bg-blue-500/20', label: '检票中', icon: Train },
  cancelled: { color: 'text-rail-400', bg: 'bg-rail-500/20', label: '已取消', icon: Ban },
  maintenance: { color: 'text-purple-400', bg: 'bg-purple-500/20', label: '维护中', icon: AlertCircle },
};

const trainTypeColors: Record<string, string> = {
  G: 'bg-rail-500/80 text-white',
  D: 'bg-cyan-500/80 text-white',
  C: 'bg-emerald-500/80 text-white',
  Z: 'bg-purple-500/80 text-white',
  T: 'bg-amber-500/80 text-white',
  K: 'bg-dark-400 text-white',
};

const trainTypeLabels: Record<string, string> = {
  G: '高铁',
  D: '动车',
  C: '城际',
  Z: '直达',
  T: '特快',
  K: '快速',
};

export default function TrainList() {
  const { trains } = useDashboardStore();

  return (
    <Card
      title={
        <div className="flex items-center gap-2">
          <Train className="w-4 h-4 text-cyan-400" />
          <span>列车实时运行</span>
        </div>
      }
      headerAction={<span className="text-dark-300 text-xs">{trains.length} 列</span>}
      className="h-full flex flex-col"
    >
      <div className="flex-1 overflow-y-auto -mx-2 -my-1 px-2 py-1 min-h-0">
        <div className="space-y-1.5">
          {trains.map((train) => {
            const config = statusConfig[train.status];
            const StatusIcon = config.icon;
            const loadRate = Math.round((train.occupiedSeats / train.seatCount) * 100);

            return (
              <div
                key={train.id}
                className={cn(
                  'rounded-lg p-3 border border-transparent transition-all duration-200',
                  'bg-dark-700/40 hover:bg-dark-700/70 hover:border-cyan-500/30 cursor-pointer',
                  'group'
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      'px-1.5 py-0.5 rounded text-[10px] font-bold',
                      trainTypeColors[train.trainType]
                    )}>
                      {trainTypeLabels[train.trainType]}
                    </span>
                    <span className="text-white font-bold font-mono text-sm">
                      {train.trainNumber}
                    </span>
                  </div>
                  <div className={cn('flex items-center gap-1', config.color)}>
                    <StatusIcon className="w-3.5 h-3.5" />
                    <span className="text-xs font-medium">{config.label}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-2">
                  <span className="text-dark-100 text-xs font-medium truncate max-w-[70px]">
                    {train.departureStation}
                  </span>
                  <span className="text-dark-400 text-xs font-mono">{train.departureTime}</span>
                  <ArrowRight className="w-3 h-3 text-cyan-500 flex-shrink-0" />
                  <span className="text-dark-100 text-xs font-medium truncate max-w-[70px]">
                    {train.arrivalStation}
                  </span>
                  <span className="text-dark-400 text-xs font-mono ml-auto">{train.arrivalTime}</span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-dark-300 text-[10px]">客座率</span>
                      <span className="text-cyan-400 text-[10px] font-mono font-bold">
                        {loadRate}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-dark-600 overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all duration-500',
                          loadRate >= 90
                            ? 'bg-gradient-to-r from-rail-500 to-rail-400'
                            : loadRate >= 70
                            ? 'bg-gradient-to-r from-amber-500 to-amber-400'
                            : 'bg-gradient-to-r from-cyan-500 to-cyan-400'
                        )}
                        style={{ width: `${loadRate}%` }}
                      />
                    </div>
                  </div>

                  {train.delayMinutes !== undefined && train.delayMinutes > 0 && (
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 text-[10px] font-mono">
                      <Clock className="w-3 h-3" />
                      晚{train.delayMinutes}分
                    </div>
                  )}
                </div>

                {train.nextStation && (
                  <div className="mt-2 pt-2 border-t border-dark-600/60 flex items-center justify-between">
                    <span className="text-dark-400 text-[10px]">
                      下一站: <span className="text-cyan-400">{train.nextStation}</span>
                    </span>
                    {train.currentSpeed && (
                      <span className="text-dark-400 text-[10px] font-mono">
                        {train.currentSpeed} km/h
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
