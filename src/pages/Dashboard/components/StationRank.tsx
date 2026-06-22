import { useMemo } from 'react';
import { Building2, Flame, TrendingUp, TrendingDown } from 'lucide-react';
import Card from '@/components/ui/Card';
import { stations } from '@/data/stations';
import { cn } from '@/lib/utils';

interface StationData {
  name: string;
  passengers: number;
  trend: 'up' | 'down';
  trendValue: number;
  level: string;
}

const generateStationData = (): StationData[] => {
  return stations
    .slice(0, 15)
    .map((station): StationData => ({
      name: station.name,
      passengers: Math.floor(Math.random() * 80000) + 20000,
      trend: Math.random() > 0.3 ? 'up' : 'down',
      trendValue: Math.round(Math.random() * 20 * 10) / 10,
      level: station.level,
    }))
    .sort((a, b) => b.passengers - a.passengers)
    .slice(0, 10);
};

export default function StationRank() {
  const stationData = useMemo(() => generateStationData(), []);
  const maxPassengers = stationData[0]?.passengers || 1;

  const getRankStyle = (index: number) => {
    if (index === 0) return 'bg-gradient-to-br from-amber-400 to-amber-600 text-white';
    if (index === 1) return 'bg-gradient-to-br from-slate-300 to-slate-400 text-white';
    if (index === 2) return 'bg-gradient-to-br from-orange-400 to-orange-600 text-white';
    return 'bg-dark-600 text-dark-200';
  };

  const getBarGradient = (index: number) => {
    if (index === 0) return 'from-amber-500 via-amber-400 to-yellow-400';
    if (index === 1) return 'from-slate-400 via-slate-300 to-slate-200';
    if (index === 2) return 'from-orange-500 via-orange-400 to-orange-300';
    return 'from-cyan-500 via-cyan-400 to-cyan-300';
  };

  const formatPassengers = (value: number) => {
    if (value >= 10000) {
      return `${(value / 10000).toFixed(1)}万`;
    }
    return value.toLocaleString();
  };

  const totalPassengers = stationData.reduce((sum, s) => sum + s.passengers, 0);

  return (
    <Card
      title={
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-amber-400" />
          <span>车站客流热力排行</span>
        </div>
      }
      headerAction={
        <span className="text-dark-300 text-xs">
          TOP10 合计: <span className="text-cyan-400 font-mono font-bold">{formatPassengers(totalPassengers)}</span>
        </span>
      }
      className="h-full flex flex-col"
    >
      <div className="flex-1 overflow-y-auto -mx-2 -my-1 px-2 py-1 min-h-0">
        <div className="space-y-2.5">
          {stationData.map((station, index) => {
            const percentage = (station.passengers / maxPassengers) * 100;

            return (
              <div
                key={station.name}
                className={cn(
                  'group rounded-lg p-2.5 transition-all duration-200',
                  'bg-dark-700/30 hover:bg-dark-700/60'
                )}
              >
                <div className="flex items-center gap-2.5 mb-1.5">
                  <div
                    className={cn(
                      'w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold flex-shrink-0',
                      getRankStyle(index)
                    )}
                  >
                    {index + 1}
                  </div>

                  <Building2 className={cn(
                    'w-3.5 h-3.5 flex-shrink-0',
                    index < 3 ? 'text-amber-400' : 'text-dark-300'
                  )} />

                  <span className={cn(
                    'text-sm font-medium flex-1 truncate',
                    index < 3 ? 'text-white' : 'text-dark-100'
                  )}>
                    {station.name}
                  </span>

                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-dark-600 text-dark-300 flex-shrink-0">
                    {station.level}
                  </span>

                  <div className={cn(
                    'flex items-center gap-0.5 flex-shrink-0',
                    station.trend === 'up' ? 'text-emerald-400' : 'text-rail-400'
                  )}>
                    {station.trend === 'up' ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    <span className="text-[10px] font-mono font-bold">
                      {station.trendValue}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-8.5">
                  <div className="flex-1 h-2 rounded-full bg-dark-600 overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full bg-gradient-to-r transition-all duration-700',
                        getBarGradient(index)
                      )}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className={cn(
                    'text-xs font-mono font-bold min-w-[60px] text-right',
                    index < 3 ? 'text-white' : 'text-cyan-400'
                  )}>
                    {formatPassengers(station.passengers)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
