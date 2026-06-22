import { useState } from 'react';
import { BarChart3, TrendingUp, Users, DollarSign, Train, ArrowUpRight, ArrowDownRight, FileBarChart } from 'lucide-react';
import Card from '@/components/ui/Card';
import StatCard from '@/components/ui/StatCard';
import Badge from '@/components/ui/Badge';
import Report from './Report';
import { cn } from '@/lib/utils';

type TabKey = 'overview' | 'report';

const mockWeeklyData = [
  { day: '周一', passengers: 128000, revenue: 5800000, trains: 156 },
  { day: '周二', passengers: 135000, revenue: 6100000, trains: 158 },
  { day: '周三', passengers: 142000, revenue: 6400000, trains: 162 },
  { day: '周四', passengers: 158000, revenue: 7100000, trains: 168 },
  { day: '周五', passengers: 185000, revenue: 8300000, trains: 175 },
  { day: '周六', passengers: 198000, revenue: 8900000, trains: 180 },
  { day: '周日', passengers: 176000, revenue: 7900000, trains: 172 },
];

const mockRoutes = [
  { route: '北京南 → 上海虹桥', passengers: 28500, revenue: 15800000, growth: 8.5, onTime: 98.2 },
  { route: '北京南 → 广州南', passengers: 18200, revenue: 12600000, growth: 12.3, onTime: 96.5 },
  { route: '上海虹桥 → 成都东', passengers: 15600, revenue: 9800000, growth: 5.8, onTime: 95.8 },
  { route: '深圳北 → 武汉', passengers: 12400, revenue: 7200000, growth: 6.2, onTime: 97.1 },
  { route: '北京南 → 杭州东', passengers: 11200, revenue: 6500000, growth: 9.1, onTime: 98.5 },
];

export default function Analytics() {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');

  const weekTotal = {
    passengers: mockWeeklyData.reduce((s, d) => s + d.passengers, 0),
    revenue: mockWeeklyData.reduce((s, d) => s + d.revenue, 0),
    trains: mockWeeklyData.reduce((s, d) => s + d.trains, 0),
  };

  const maxPassengers = Math.max(...mockWeeklyData.map((d) => d.passengers));
  const maxRevenue = Math.max(...mockWeeklyData.map((d) => d.revenue));

  const isTab = (tab: TabKey) => activeTab === tab;

  if (isTab('report')) {
    return <Report />;
  }

  return (
    <div className="h-full flex flex-col gap-4 overflow-auto">
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={() => setActiveTab('overview')}
          className={cn(
            'flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all',
            isTab('overview') ? 'bg-gradient-rail text-white shadow-glow-rail' : 'text-dark-200 hover:bg-dark-700/50 hover:text-white'
          )}
        >
          <BarChart3 className="w-4 h-4" />
          数据总览
        </button>
        <button
          onClick={() => setActiveTab('report')}
          className={cn(
            'flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all',
            isTab('report') ? 'bg-gradient-rail text-white shadow-glow-rail' : 'text-dark-200 hover:bg-dark-700/50 hover:text-white'
          )}
        >
          <FileBarChart className="w-4 h-4" />
          运营报表
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4 flex-shrink-0">
        <StatCard
          icon={<Users className="w-6 h-6" />}
          value={(weekTotal.passengers / 10000).toFixed(1) + '万'}
          label="本周发送旅客"
          trend="up"
          trendValue="8.2%"
          iconColor="text-cyan-400"
        />
        <StatCard
          icon={<DollarSign className="w-6 h-6" />}
          value={(weekTotal.revenue / 10000).toFixed(0) + '万'}
          label="本周票款收入"
          trend="up"
          trendValue="10.5%"
          iconColor="text-emerald-400"
        />
        <StatCard
          icon={<Train className="w-6 h-6" />}
          value={weekTotal.trains}
          label="本周开行列次"
          trend="up"
          trendValue="3.8%"
          iconColor="text-amber-400"
        />
        <StatCard
          icon={<TrendingUp className="w-6 h-6" />}
          value="96.8%"
          label="平均准点率"
          trend="up"
          trendValue="0.3%"
          iconColor="text-rail-400"
        />
      </div>

      <div className="grid grid-cols-5 gap-4 flex-1 min-h-0">
        <Card className="col-span-3 flex flex-col overflow-hidden">
          <div className="px-5 py-3 border-b border-dark-600/80 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              <span className="text-white font-semibold">本周客流与收入趋势</span>
            </div>
            <Badge variant="info">近7日</Badge>
          </div>
          <div className="flex-1 p-5 flex flex-col">
            <div className="flex items-center gap-6 mb-4 text-xs">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-sm bg-gradient-to-t from-cyan-600 to-cyan-400" />
                <span className="text-dark-300">旅客发送量</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-sm bg-gradient-to-t from-rail-600 to-rail-400" />
                <span className="text-dark-300">票款收入</span>
              </div>
            </div>
            <div className="flex-1 flex items-end gap-3 min-h-[200px]">
              {mockWeeklyData.map((d) => (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full flex items-end gap-1 h-full min-h-[180px]">
                    <div
                      className="flex-1 bg-gradient-to-t from-cyan-600/80 to-cyan-400 rounded-t transition-all hover:from-cyan-500 hover:to-cyan-300 relative group"
                      style={{ height: `${(d.passengers / maxPassengers) * 100}%` }}
                    >
                      <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-dark-800 border border-dark-600 rounded px-2 py-1 text-[10px] text-white font-mono whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                        {(d.passengers / 10000).toFixed(1)}万
                      </div>
                    </div>
                    <div
                      className="flex-1 bg-gradient-to-t from-rail-600/80 to-rail-400 rounded-t transition-all hover:from-rail-500 hover:to-rail-300 relative group"
                      style={{ height: `${(d.revenue / maxRevenue) * 100}%` }}
                    >
                      <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-dark-800 border border-dark-600 rounded px-2 py-1 text-[10px] text-white font-mono whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                        {(d.revenue / 10000).toFixed(0)}万
                      </div>
                    </div>
                  </div>
                  <span className="text-dark-300 text-xs font-medium">{d.day}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="col-span-2 flex flex-col overflow-hidden">
          <div className="px-5 py-3 border-b border-dark-600/80 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span className="text-white font-semibold">热门线路排名</span>
            </div>
            <span className="text-dark-400 text-xs">TOP 5</span>
          </div>
          <div className="flex-1 overflow-auto divide-y divide-dark-600/50">
            {mockRoutes.map((route, idx) => (
              <div key={route.route} className="px-5 py-4 hover:bg-dark-700/30 transition-colors">
                <div className="flex items-center gap-3 mb-2">
                  <div className={cn(
                    'w-6 h-6 rounded flex items-center justify-center text-xs font-bold',
                    idx === 0 ? 'bg-amber-500/20 text-amber-400' : idx === 1 ? 'bg-silver-400/20 text-silver-300' : idx === 2 ? 'bg-amber-700/20 text-amber-600' : 'bg-dark-600 text-dark-300'
                  )}>
                    {idx + 1}
                  </div>
                  <span className="text-white font-medium flex-1">{route.route}</span>
                  <Badge variant={route.growth >= 0 ? 'success' : 'error'} className="text-[10px]">
                    {route.growth >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {Math.abs(route.growth)}%
                  </Badge>
                </div>
                <div className="grid grid-cols-3 gap-3 text-xs ml-9">
                  <div>
                    <span className="text-dark-400">旅客量</span>
                    <div className="text-white font-semibold mt-0.5">{(route.passengers / 10000).toFixed(1)}万</div>
                  </div>
                  <div>
                    <span className="text-dark-400">收入</span>
                    <div className="text-rail-400 font-semibold mt-0.5">{(route.revenue / 10000).toFixed(0)}万</div>
                  </div>
                  <div>
                    <span className="text-dark-400">准点率</span>
                    <div className="text-emerald-400 font-semibold mt-0.5">{route.onTime}%</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
