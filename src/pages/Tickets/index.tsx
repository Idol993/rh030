import { useState } from 'react';
import { Ticket, RefreshCw, DollarSign, UserPlus } from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import Card from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import Booking from './Booking';
import Refund from './Refund';

type TabKey = 'booking' | 'orders' | 'refund';

const tabList: { key: TabKey; label: string; icon: React.ElementType }[] = [
  { key: 'booking', label: '车票预订', icon: Ticket },
  { key: 'orders', label: '我的订单', icon: UserPlus },
  { key: 'refund', label: '退改签管理', icon: RefreshCw },
];

const mockOrders = [
  { id: '1', trainNo: 'G1234', from: '北京南', to: '上海虹桥', date: '2026-06-22', departure: '08:00', arrival: '13:28', passenger: '张三', seatType: '二等座', price: 553, status: '已出行' },
  { id: '2', trainNo: 'D305', from: '北京南', to: '南京南', date: '2026-06-25', departure: '14:30', arrival: '19:12', passenger: '李四', seatType: '一等座', price: 748, status: '待出行' },
  { id: '3', trainNo: 'G101', from: '上海虹桥', to: '杭州东', date: '2026-06-28', departure: '09:15', arrival: '10:25', passenger: '王五', seatType: '商务座', price: 231, status: '待出行' },
  { id: '4', trainNo: 'C2008', from: '天津', to: '北京南', date: '2026-06-20', departure: '10:30', arrival: '11:05', passenger: '赵六', seatType: '二等座', price: 54.5, status: '已退票' },
];

export default function Tickets() {
  const [activeTab, setActiveTab] = useState<TabKey>('booking');

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      '已出行': 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
      '待出行': 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30',
      '已退票': 'bg-rail-500/15 text-rail-400 border border-rail-500/30',
      '已改签': 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
    };
    return styles[status] || 'bg-dark-600/50 text-dark-200 border border-dark-600';
  };

  return (
    <div className="h-full flex flex-col gap-4 overflow-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Ticket className="w-6 h-6" />}
          value="1,286"
          label="今日售票数"
          trend="up"
          trendValue="12.5%"
          iconColor="text-cyan-400"
        />
        <StatCard
          icon={<RefreshCw className="w-6 h-6" />}
          value="89"
          label="今日退票数"
          trend="down"
          trendValue="5.2%"
          iconColor="text-rail-400"
        />
        <StatCard
          icon={<UserPlus className="w-6 h-6" />}
          value="156"
          label="今日改签数"
          trend="up"
          trendValue="8.3%"
          iconColor="text-amber-400"
        />
        <StatCard
          icon={<DollarSign className="w-6 h-6" />}
          value="¥892,450"
          label="今日营收"
          trend="up"
          trendValue="15.8%"
          iconColor="text-emerald-400"
        />
      </div>

      <Card className="flex-1 flex flex-col min-h-0">
        <div className="border-b border-dark-600/80 px-5 py-3">
          <div className="flex gap-1">
            {tabList.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-gradient-rail text-white shadow-glow-rail'
                      : 'text-dark-200 hover:bg-dark-700/50 hover:text-cyan-400'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-auto p-5">
          {activeTab === 'booking' && <Booking />}
          {activeTab === 'orders' && (
            <div className="overflow-auto rounded-lg border border-dark-600">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-dark-700/80">
                    <th className="h-11 px-4 text-left font-medium text-cyan-400 border-b border-dark-600">车次</th>
                    <th className="h-11 px-4 text-left font-medium text-cyan-400 border-b border-dark-600">行程</th>
                    <th className="h-11 px-4 text-left font-medium text-cyan-400 border-b border-dark-600">时间</th>
                    <th className="h-11 px-4 text-left font-medium text-cyan-400 border-b border-dark-600">乘车人</th>
                    <th className="h-11 px-4 text-left font-medium text-cyan-400 border-b border-dark-600">席别</th>
                    <th className="h-11 px-4 text-left font-medium text-cyan-400 border-b border-dark-600">票价</th>
                    <th className="h-11 px-4 text-left font-medium text-cyan-400 border-b border-dark-600">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {mockOrders.map((order) => (
                    <tr key={order.id} className="border-b border-dark-600/60 hover:bg-dark-700/30 transition-colors">
                      <td className="p-4 text-white font-semibold">{order.trainNo}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="text-dark-100">{order.from}</span>
                          <span className="text-dark-400">→</span>
                          <span className="text-dark-100">{order.to}</span>
                        </div>
                        <span className="text-dark-400 text-xs">{order.date}</span>
                      </td>
                      <td className="p-4">
                        <div className="text-dark-100">{order.departure} - {order.arrival}</div>
                      </td>
                      <td className="p-4 text-dark-100">{order.passenger}</td>
                      <td className="p-4 text-dark-100">{order.seatType}</td>
                      <td className="p-4 text-rail-400 font-semibold">¥{order.price}</td>
                      <td className="p-4">
                        <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', getStatusBadge(order.status))}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {activeTab === 'refund' && <Refund />}
        </div>
      </Card>
    </div>
  );
}
