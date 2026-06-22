import { useState } from 'react';
import { Train, MapPin, Clock, AlertTriangle, Activity, Route, TrendingUp, Users } from 'lucide-react';
import Card from '@/components/ui/Card';
import StatCard from '@/components/ui/StatCard';
import Badge from '@/components/ui/Badge';
import Emergency from './Emergency';
import { cn } from '@/lib/utils';

type TabKey = 'overview' | 'emergency';

interface DispatchTrain {
  id: string;
  trainNo: string;
  route: string;
  currentStation: string;
  status: 'on_time' | 'delayed' | 'boarding' | 'departed';
  delayMinutes?: number;
  nextStation: string;
  passengerCount: number;
  departureTime: string;
  arrivalTime: string;
}

const mockTrains: DispatchTrain[] = [
  { id: '1', trainNo: 'G1234', route: '北京南 → 上海虹桥', currentStation: '济南西', status: 'on_time', nextStation: '徐州东', passengerCount: 1024, departureTime: '07:00', arrivalTime: '11:29' },
  { id: '2', trainNo: 'G3456', route: '北京南 → 广州南', currentStation: '郑州东', status: 'delayed', delayMinutes: 8, nextStation: '武汉', passengerCount: 986, departureTime: '07:30', arrivalTime: '14:45' },
  { id: '3', trainNo: 'D7890', route: '上海虹桥 → 成都东', currentStation: '南京南', status: 'boarding', nextStation: '合肥南', passengerCount: 856, departureTime: '08:00', arrivalTime: '17:30' },
  { id: '4', trainNo: 'G2345', route: '北京南 → 杭州东', currentStation: '德州东', status: 'on_time', nextStation: '济南西', passengerCount: 1102, departureTime: '08:15', arrivalTime: '12:45' },
  { id: '5', trainNo: 'C2008', route: '天津 → 北京南', currentStation: '天津', status: 'departed', nextStation: '北京南', passengerCount: 456, departureTime: '08:30', arrivalTime: '09:05' },
  { id: '6', trainNo: 'G5678', route: '深圳北 → 武汉', currentStation: '广州南', status: 'on_time', nextStation: '长沙南', passengerCount: 923, departureTime: '07:45', arrivalTime: '12:20' },
];

const statusConfig = {
  on_time: { label: '正点运行', variant: 'success' as const, color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  delayed: { label: '晚点', variant: 'warning' as const, color: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
  boarding: { label: '乘客上车', variant: 'info' as const, color: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30' },
  departed: { label: '已发车', variant: 'default' as const, color: 'bg-dark-600/50 text-dark-200 border-dark-600' },
};

export default function Dispatch() {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');

  const tabs = [
    { key: 'overview' as TabKey, label: '调度总览', icon: Activity },
    { key: 'emergency' as TabKey, label: '应急处置', icon: AlertTriangle },
  ];

  const stats = {
    totalTrains: 156,
    running: 142,
    onTimeRate: 96.8,
    delayed: 5,
  };

  if (activeTab === 'emergency') {
    return <Emergency />;
  }

  return (
    <div className="h-full flex flex-col gap-4 overflow-auto">
      <div className="grid grid-cols-4 gap-4 flex-shrink-0">
        <StatCard
          icon={<Train className="w-6 h-6" />}
          value={stats.totalTrains}
          label="今日运行列车"
          trend="up"
          trendValue="3.2%"
          iconColor="text-cyan-400"
        />
        <StatCard
          icon={<Activity className="w-6 h-6" />}
          value={stats.running}
          label="运行中"
          trend="neutral"
          trendValue="稳定"
          iconColor="text-emerald-400"
        />
        <StatCard
          icon={<TrendingUp className="w-6 h-6" />}
          value={`${stats.onTimeRate}%`}
          label="准点率"
          trend="up"
          trendValue="0.5%"
          iconColor="text-amber-400"
        />
        <StatCard
          icon={<AlertTriangle className="w-6 h-6" />}
          value={stats.delayed}
          label="晚点列车"
          trend="down"
          trendValue="2辆"
          iconColor="text-rail-400"
        />
      </div>

      <div className="grid grid-cols-3 gap-4 flex-1 min-h-0">
        <Card className="col-span-2 flex flex-col overflow-hidden">
          <div className="px-5 py-3 border-b border-dark-600/80 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <Route className="w-4 h-4 text-cyan-400" />
              <span className="text-white font-semibold">实时列车调度</span>
            </div>
            <Badge variant="success" dot pulse>实时监控中</Badge>
          </div>
          <div className="flex-1 overflow-auto divide-y divide-dark-600/50">
            {mockTrains.map((train) => {
              const config = statusConfig[train.status];
              return (
                <div key={train.id} className="px-5 py-4 hover:bg-dark-700/30 transition-colors">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="text-center min-w-[72px]">
                        <div className="text-white text-lg font-bold">{train.trainNo}</div>
                        <div className="text-dark-400 text-xs">高速动车</div>
                      </div>
                      <div className="w-px h-10 bg-dark-600" />
                      <div className="min-w-0">
                        <div className="text-white font-medium truncate">{train.route}</div>
                        <div className="flex items-center gap-3 mt-1">
                          <div className="flex items-center gap-1 text-xs">
                            <Clock className="w-3 h-3 text-dark-400" />
                            <span className="text-dark-300">{train.departureTime} - {train.arrivalTime}</span>
                          </div>
                          <div className="flex items-center gap-1 text-xs">
                            <Users className="w-3 h-3 text-dark-400" />
                            <span className="text-dark-300">{train.passengerCount}人</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-5 flex-shrink-0">
                      <div className="text-right">
                        <div className="flex items-center gap-1 justify-end">
                          <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                          <span className="text-cyan-400 text-sm font-medium">{train.currentStation}</span>
                        </div>
                        <div className="text-dark-400 text-xs mt-0.5">下一站: {train.nextStation}</div>
                      </div>
                      <Badge className={cn(config.color, 'border')} dot={train.status === 'delayed' || train.status === 'boarding'} pulse={train.status === 'boarding'}>
                        {config.label}
                        {train.delayMinutes ? ` ${train.delayMinutes}分钟` : ''}
                      </Badge>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <div className="flex flex-col gap-4 min-h-0">
          <Card className="flex-1 flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-dark-600/80 flex items-center gap-2 flex-shrink-0">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span className="text-white font-semibold">调度告警</span>
              <Badge variant="warning" dot pulse className="ml-auto">2</Badge>
            </div>
            <div className="flex-1 overflow-auto p-3 space-y-2">
              {[
                { level: 'critical', title: 'G3456次列车晚点', desc: '郑州东站滞留约8分钟', time: '刚刚' },
                { level: 'warning', title: 'G1234次客流高峰', desc: '徐州东站预计超员15%', time: '5分钟前' },
                { level: 'info', title: 'D7890次开始检票', desc: '南京南站乘客上车中', time: '10分钟前' },
              ].map((alert, i) => (
                <div
                  key={i}
                  className={cn(
                    'p-3 rounded-lg border transition-colors',
                    alert.level === 'critical'
                      ? 'bg-rail-500/10 border-rail-500/30 hover:bg-rail-500/15'
                      : alert.level === 'warning'
                      ? 'bg-amber-500/10 border-amber-500/30 hover:bg-amber-500/15'
                      : 'bg-cyan-500/10 border-cyan-500/30 hover:bg-cyan-500/15'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className={cn(
                        'text-sm font-medium truncate',
                        alert.level === 'critical' ? 'text-rail-400' : alert.level === 'warning' ? 'text-amber-400' : 'text-cyan-400'
                      )}>
                        {alert.title}
                      </div>
                      <div className="text-dark-300 text-xs mt-0.5">{alert.desc}</div>
                    </div>
                    <span className="text-dark-400 text-xs flex-shrink-0">{alert.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="flex-1 flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-dark-600/80 flex items-center gap-2 flex-shrink-0">
              <MapPin className="w-4 h-4 text-cyan-400" />
              <span className="text-white font-semibold">关键站点状态</span>
            </div>
            <div className="flex-1 overflow-auto p-3 space-y-2">
              {[
                { name: '北京南', trains: 28, status: 'normal', load: 85 },
                { name: '上海虹桥', trains: 32, status: 'normal', load: 90 },
                { name: '广州南', trains: 24, status: 'normal', load: 78 },
                { name: '郑州东', trains: 18, status: 'warning', load: 65 },
                { name: '武汉', trains: 20, status: 'normal', load: 72 },
              ].map((station) => (
                <div key={station.name} className="p-3 rounded-lg bg-dark-700/40 border border-dark-600/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-medium text-sm">{station.name}</span>
                    <Badge variant={station.status === 'normal' ? 'success' : 'warning'} dot>
                      {station.status === 'normal' ? '正常' : '繁忙'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-dark-300">途经列车 {station.trains}</span>
                    <span className="text-cyan-400 font-medium">负载 {station.load}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 bg-dark-600 rounded-full overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all',
                        station.load > 85 ? 'bg-gradient-to-r from-rail-500 to-amber-500' : 'bg-gradient-to-r from-cyan-500 to-emerald-500'
                      )}
                      style={{ width: `${station.load}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
