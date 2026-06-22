import { useState } from 'react';
import { ClipboardList, CheckCircle2, Clock, UserPlus, HeartHandshake, Utensils } from 'lucide-react';
import Card from '@/components/ui/Card';
import StatCard from '@/components/ui/StatCard';
import PriorityPassenger from './PriorityPassenger';
import Catering from './Catering';

type TabType = 'priority' | 'catering';

export default function Service() {
  const [activeTab, setActiveTab] = useState<TabType>('priority');

  const tabs = [
    { key: 'priority' as TabType, label: '重点旅客', icon: HeartHandshake },
    { key: 'catering' as TabType, label: '餐饮服务', icon: Utensils },
  ];

  return (
    <div className="h-full flex flex-col gap-4 overflow-hidden">
      <div className="grid grid-cols-4 gap-4 flex-shrink-0">
        <StatCard
          icon={<ClipboardList className="w-6 h-6" />}
          value="156"
          label="今日服务请求"
          trend="up"
          trendValue="12.5%"
          iconColor="text-cyan-400"
        />
        <StatCard
          icon={<CheckCircle2 className="w-6 h-6" />}
          value="128"
          label="已完成"
          trend="up"
          trendValue="8.3%"
          iconColor="text-emerald-400"
        />
        <StatCard
          icon={<Clock className="w-6 h-6" />}
          value="18"
          label="进行中"
          trend="neutral"
          trendValue="持平"
          iconColor="text-amber-400"
        />
        <StatCard
          icon={<UserPlus className="w-6 h-6" />}
          value="10"
          label="待分配"
          trend="down"
          trendValue="15.2%"
          iconColor="text-rail-400"
        />
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden p-0">
        <div className="px-5 pt-4 pb-0">
          <div className="flex gap-1 border-b border-dark-600">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 -mb-px transition-all duration-200 ${
                    isActive
                      ? 'border-cyan-500 text-cyan-400'
                      : 'border-transparent text-dark-200 hover:text-white hover:border-dark-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex-1 overflow-hidden p-5">
          {activeTab === 'priority' && <PriorityPassenger />}
          {activeTab === 'catering' && <Catering />}
        </div>
      </Card>
    </div>
  );
}
