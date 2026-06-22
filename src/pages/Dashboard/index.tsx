import { useEffect, useState } from 'react';
import { Users, Shield, UserCircle, BarChart3 } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useDashboardStore } from '@/store/useDashboardStore';
import MetricCards from './components/MetricCards';
import TrainMap from './components/TrainMap';
import AlertPanel from './components/AlertPanel';
import TrainList from './components/TrainList';
import PassengerFlow from './components/PassengerFlow';
import StationRank from './components/StationRank';

export default function Dashboard() {
  const { user } = useAuthStore();
  const { metrics, startPolling, stopPolling } = useDashboardStore();
  const [onlineCount] = useState(1286);

  useEffect(() => {
    startPolling(5000);
    return () => stopPolling();
  }, [startPolling, stopPolling]);

  const roleMap: Record<string, string> = {
    admin: '系统管理员',
    dispatcher: '调度员',
    crew: '乘务员',
    passenger: '旅客',
  };

  return (
    <div className="h-full flex flex-col gap-4">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400" />
            <span className="text-dark-300 text-sm">在线人数</span>
            <span className="text-cyan-400 font-bold font-mono text-lg tabular-nums glow-text">
              {onlineCount.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-rail-400" />
            <span className="text-dark-300 text-sm">今日发送旅客</span>
            <span className="text-rail-400 font-bold font-mono text-lg tabular-nums glow-text">
              {metrics.todayPassengers.toLocaleString()}
            </span>
            <span className="text-dark-400 text-sm">人次</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-dark-700/60 border border-dark-600">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span className="text-emerald-400 text-sm">系统运行正常</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rail-500 to-rail-700 flex items-center justify-center">
              <UserCircle className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-white text-sm font-medium">{user?.realName || '未登录'}</span>
              <span className="text-dark-300 text-xs">
                {user ? `${roleMap[user.role] || user.role} · ${user.department}` : ''}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-12 gap-4 min-h-0">
        <div className="col-span-3 flex flex-col gap-4 min-h-0">
          <div className="flex-shrink-0 h-[38%] min-h-0">
            <TrainList />
          </div>
          <div className="flex-1 min-h-0">
            <AlertPanel />
          </div>
        </div>

        <div className="col-span-6 flex flex-col gap-4 min-h-0">
          <div className="flex-1 min-h-0">
            <TrainMap />
          </div>
          <div className="flex-shrink-0 h-[38%] min-h-0">
            <PassengerFlow />
          </div>
        </div>

        <div className="col-span-3 flex flex-col gap-4 min-h-0">
          <div className="flex-shrink-0">
            <MetricCards />
          </div>
          <div className="flex-1 min-h-0">
            <StationRank />
          </div>
        </div>
      </div>
    </div>
  );
}
