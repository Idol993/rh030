import { Users, DollarSign, Percent, Clock, CheckCircle, Smile } from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import { useDashboardStore } from '@/store/useDashboardStore';

export default function MetricCards() {
  const { metrics } = useDashboardStore();

  const formatRevenue = (value: number) => {
    if (value >= 100000000) {
      return `${(value / 100000000).toFixed(2)}亿`;
    }
    if (value >= 10000) {
      return `${(value / 10000).toFixed(1)}万`;
    }
    return value.toLocaleString();
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      <StatCard
        icon={<Users className="w-6 h-6" />}
        iconColor="text-cyan-400"
        value={metrics.todayPassengers.toLocaleString()}
        label="发送旅客(人次)"
        trend="up"
        trendValue="8.5%"
      />
      <StatCard
        icon={<DollarSign className="w-6 h-6" />}
        iconColor="text-emerald-400"
        value={formatRevenue(metrics.totalRevenue)}
        label="今日营收(元)"
        trend="up"
        trendValue="12.3%"
      />
      <StatCard
        icon={<Percent className="w-6 h-6" />}
        iconColor="text-amber-400"
        value={`${metrics.avgLoadFactor}%`}
        label="平均客座率"
        trend="up"
        trendValue="3.2%"
      />
      <StatCard
        icon={<Clock className="w-6 h-6" />}
        iconColor="text-blue-400"
        value={`${metrics.onTimeRate}%`}
        label="正点率"
        trend="neutral"
        trendValue="0.1%"
      />
      <StatCard
        icon={<CheckCircle className="w-6 h-6" />}
        iconColor="text-purple-400"
        value={`${metrics.trainUtilization}%`}
        label="兑现率"
        trend="up"
        trendValue="1.8%"
      />
      <StatCard
        icon={<Smile className="w-6 h-6" />}
        iconColor="text-pink-400"
        value={`${metrics.customerSatisfaction}%`}
        label="旅客满意度"
        trend="up"
        trendValue="0.6%"
      />
    </div>
  );
}
