import { create } from 'zustand';
import type { TrainInfo, AlertItem, OperationMetrics } from '@/types';

// 仪表盘状态接口
interface DashboardState {
  // 实时列车数据
  trains: TrainInfo[];
  // 告警列表
  alerts: AlertItem[];
  // 运营指标
  metrics: OperationMetrics;
  // 数据加载状态
  isLoading: boolean;
  // 轮询状态
  isPolling: boolean;
  // 最后更新时间
  lastUpdated: string | null;
  // 轮询间隔（毫秒）
  pollingInterval: number;
}

// 仪表盘操作接口
interface DashboardActions {
  // 获取实时数据
  fetchRealTimeData: () => Promise<void>;
  // 启动轮询
  startPolling: (interval?: number) => void;
  // 停止轮询
  stopPolling: () => void;
  // 标记告警已读
  markAlertAsRead: (alertId: string) => void;
  // 标记所有告警已读
  markAllAlertsAsRead: () => void;
  // 处理告警
  handleAlert: (alertId: string) => void;
  // 更新单条列车数据
  updateTrain: (trainId: string, data: Partial<TrainInfo>) => void;
}

// 轮询定时器引用
let pollingTimer: ReturnType<typeof setInterval> | null = null;

// 生成模拟列车数据
const generateMockTrains = (): TrainInfo[] => {
  const trainNumbers = ['G1', 'G2', 'G5', 'G7', 'G10', 'D31', 'D32', 'C2001', 'C2002', 'G101'];
  const stations = ['北京南', '上海虹桥', '广州南', '深圳北', '武汉', '郑州东', '西安北', '成都东', '杭州东', '南京南'];
  const statuses: TrainInfo['status'][] = ['running', 'arrived', 'delayed', 'boarding'];

  return trainNumbers.map((num, index) => {
    const status = statuses[index % statuses.length];
    const delay = status === 'delayed' ? Math.floor(Math.random() * 60) + 5 : undefined;
    const departure = stations[index % stations.length];
    const arrival = stations[(index + 3) % stations.length];

    return {
      id: `train-${index + 1}`,
      trainNumber: num,
      trainType: num.startsWith('G') ? 'G' : num.startsWith('D') ? 'D' : 'C',
      departureStation: departure,
      arrivalStation: arrival,
      departureTime: `0${8 + index}:${((index * 7) % 60).toString().padStart(2, '0')}`,
      arrivalTime: `${12 + Math.floor(index / 3)}:${((index * 13) % 60).toString().padStart(2, '0')}`,
      actualDepartureTime: delay ? `0${8 + index}:${(((index * 7) % 60) + delay).toString().padStart(2, '0')}` : undefined,
      status,
      delayMinutes: delay,
      currentSpeed: status === 'running' ? 280 + Math.floor(Math.random() * 80) : undefined,
      nextStation: status === 'running' ? stations[(index + 1) % stations.length] : undefined,
      platform: `${(index % 20) + 1}`,
      seatCount: 1200,
      occupiedSeats: Math.floor(1200 * (0.6 + Math.random() * 0.35)),
      route: [departure, stations[(index + 1) % stations.length], stations[(index + 2) % stations.length], arrival],
    };
  });
};

// 生成模拟告警数据
const generateMockAlerts = (): AlertItem[] => {
  const alertTemplates = [
    { title: '列车晚点预警', content: 'G123次列车预计晚点15分钟', level: 'warning' as const, type: 'train' as const },
    { title: '设备异常告警', content: '3号检票闸机通信异常', level: 'danger' as const, type: 'equipment' as const },
    { title: '客流高峰提醒', content: '北京南站当前客流已达预警阈值', level: 'info' as const, type: 'station' as const },
    { title: '系统性能告警', content: '调度服务器CPU使用率超过90%', level: 'critical' as const, type: 'system' as const },
    { title: '列车设备异常', content: 'D456次列车空调系统故障', level: 'danger' as const, type: 'train' as const },
    { title: '售票系统通知', content: '五一假期车票开售提醒', level: 'info' as const, type: 'system' as const },
  ];

  return alertTemplates.map((template, index) => ({
    id: `alert-${index + 1}`,
    ...template,
    trainNumber: index % 2 === 0 ? ['G123', 'D456'][index % 2] : undefined,
    stationId: index % 3 === 0 ? 'station-001' : undefined,
    timestamp: new Date(Date.now() - index * 1000 * 60 * (Math.floor(Math.random() * 30) + 1)).toISOString(),
    isRead: index > 3,
    isHandled: index > 4,
    handledBy: index > 4 ? 'admin' : undefined,
    handledAt: index > 4 ? new Date(Date.now() - index * 1000 * 60 * 5).toISOString() : undefined,
  }));
};

// 生成模拟运营指标数据
const generateMockMetrics = (): OperationMetrics => ({
  totalPassengers: 12856342,
  totalTrains: 48567,
  onTimeRate: 96.8,
  totalRevenue: 5823456789.5,
  todayPassengers: 586342,
  todayTrains: 1247,
  ticketSalesVolume: 892341,
  avgLoadFactor: 82.5,
  peakHourPassengers: 86234,
  complaints: 23,
  customerSatisfaction: 95.6,
  trainUtilization: 87.3,
});

// 仪表盘状态管理 Store
export const useDashboardStore = create<DashboardState & DashboardActions>()((set, get) => ({
  // 初始状态
  trains: [],
  alerts: [],
  metrics: {
    totalPassengers: 0,
    totalTrains: 0,
    onTimeRate: 0,
    totalRevenue: 0,
    todayPassengers: 0,
    todayTrains: 0,
    ticketSalesVolume: 0,
    avgLoadFactor: 0,
    peakHourPassengers: 0,
    complaints: 0,
    customerSatisfaction: 0,
    trainUtilization: 0,
  },
  isLoading: false,
  isPolling: false,
  lastUpdated: null,
  pollingInterval: 5000,

  // 获取实时数据
  fetchRealTimeData: async () => {
    set({ isLoading: true });

    try {
      // 模拟 API 请求延迟
      await new Promise((resolve) => setTimeout(resolve, 500));

      set({
        trains: generateMockTrains(),
        alerts: generateMockAlerts(),
        metrics: generateMockMetrics(),
        isLoading: false,
        lastUpdated: new Date().toISOString(),
      });
    } catch (error) {
      console.error('获取实时数据失败:', error);
      set({ isLoading: false });
    }
  },

  // 启动轮询
  startPolling: (interval?: number) => {
    const { isPolling, fetchRealTimeData } = get();

    if (isPolling) {
      return;
    }

    const pollingTime = interval || get().pollingInterval;

    set({ isPolling: true, pollingInterval: pollingTime });

    // 立即执行一次数据获取
    fetchRealTimeData();

    // 设置定时器
    pollingTimer = setInterval(() => {
      fetchRealTimeData();
    }, pollingTime);
  },

  // 停止轮询
  stopPolling: () => {
    if (pollingTimer) {
      clearInterval(pollingTimer);
      pollingTimer = null;
    }

    set({ isPolling: false });
  },

  // 标记告警已读
  markAlertAsRead: (alertId: string) => {
    set((state) => ({
      alerts: state.alerts.map((alert) =>
        alert.id === alertId ? { ...alert, isRead: true } : alert,
      ),
    }));
  },

  // 标记所有告警已读
  markAllAlertsAsRead: () => {
    set((state) => ({
      alerts: state.alerts.map((alert) => ({ ...alert, isRead: true })),
    }));
  },

  // 处理告警
  handleAlert: (alertId: string) => {
    set((state) => ({
      alerts: state.alerts.map((alert) =>
        alert.id === alertId
          ? {
              ...alert,
              isHandled: true,
              isRead: true,
              handledAt: new Date().toISOString(),
            }
          : alert,
      ),
    }));
  },

  // 更新单条列车数据
  updateTrain: (trainId: string, data: Partial<TrainInfo>) => {
    set((state) => ({
      trains: state.trains.map((train) =>
        train.id === trainId ? { ...train, ...data } : train,
      ),
    }));
  },
}));

export default useDashboardStore;
