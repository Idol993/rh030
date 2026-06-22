import { useState } from 'react';
import {
  AlertTriangle,
  AlertCircle,
  AlertOctagon,
  Info,
  MapPin,
  Clock,
  Radio,
  Megaphone,
  Phone,
  Ticket,
  CheckCircle,
  User,
  ChevronRight,
  Send,
  X,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

type AlertLevel = 'critical' | 'danger' | 'warning' | 'info';
type AlertType = 'equipment' | 'weather' | 'passenger' | 'schedule' | 'system';

interface AlertItem {
  id: string;
  title: string;
  content: string;
  level: AlertLevel;
  type: AlertType;
  trainNo?: string;
  station?: string;
  location: string;
  timestamp: string;
  affectedTrains: string[];
  affectedPassengers: number;
  suggestions: string[];
  isHandled: boolean;
}

interface HistoryRecord {
  id: string;
  time: string;
  operator: string;
  action: string;
  detail: string;
}

const mockAlerts: AlertItem[] = [
  {
    id: '1',
    title: 'G13次列车设备故障',
    content: '列车牵引系统出现异常报警，当前运行速度降至160km/h，预计晚点15-20分钟。',
    level: 'critical',
    type: 'equipment',
    trainNo: 'G13',
    location: '京沪高铁 K425+300m',
    station: '泰安站',
    timestamp: '2026-06-22 10:18:32',
    affectedTrains: ['G13', 'G17', 'D301', 'G21'],
    affectedPassengers: 1248,
    suggestions: [
      '立即启动备用牵引系统，维持安全运行',
      '前方济南西站准备技术停车检查',
      '通知后续列车减速运行，保持安全间距',
      '向旅客发布晚点通知，做好安抚工作',
    ],
    isHandled: false,
  },
  {
    id: '2',
    title: '徐州东站信号系统告警',
    content: '徐州东站3号道岔信号联锁系统异常，触发安全防护机制，相关进路已自动锁闭。',
    level: 'danger',
    type: 'equipment',
    location: '徐州东站',
    station: '徐州东站',
    timestamp: '2026-06-22 09:45:10',
    affectedTrains: ['G102', 'G104'],
    affectedPassengers: 856,
    suggestions: [
      '切换备用信号系统',
      '调度员人工监控相关进路',
      '做好列车晚点调整方案准备',
    ],
    isHandled: false,
  },
  {
    id: '3',
    title: '山东段强对流天气预警',
    content: '济南至泰安区间预计未来2小时出现雷雨大风天气，最大风力可达8级。',
    level: 'warning',
    type: 'weather',
    location: '京沪高铁济南西-泰安区间',
    timestamp: '2026-06-22 09:30:00',
    affectedTrains: ['G13', 'G1', 'G102'],
    affectedPassengers: 2500,
    suggestions: [
      '相关区间列车限速至160km/h运行',
      '加强线路巡检，密切关注天气变化',
      '提前准备停运和迂回方案',
    ],
    isHandled: false,
  },
  {
    id: '4',
    title: '旅客突发疾病求助',
    content: 'G102次列车3号车厢有旅客突发心脏病，需要紧急医疗救助。',
    level: 'danger',
    type: 'passenger',
    trainNo: 'G102',
    location: 'G102次列车 3号车厢',
    timestamp: '2026-06-22 10:02:15',
    affectedTrains: ['G102'],
    affectedPassengers: 1,
    suggestions: [
      '列车广播寻找医务人员',
      '联系前方南京南站，安排120急救车接站',
      '为该列车优先安排进路',
    ],
    isHandled: false,
  },
  {
    id: '5',
    title: '北京南站客流高峰预警',
    content: '当前北京南站实时客流已达3.2万人次，超过日常峰值85%，候车室趋于饱和。',
    level: 'info',
    type: 'system',
    station: '北京南站',
    location: '北京南站候车大厅',
    timestamp: '2026-06-22 09:15:00',
    affectedTrains: [],
    affectedPassengers: 32000,
    suggestions: [
      '加开人工检票通道',
      '启动应急候车区域',
      '增派工作人员维持秩序',
    ],
    isHandled: true,
  },
];

const levelConfig: Record<AlertLevel, { label: string; variant: 'error' | 'warning' | 'info'; icon: typeof AlertTriangle; color: string; bgColor: string; borderColor: string }> = {
  critical: { label: '紧急', variant: 'error', icon: AlertOctagon, color: 'text-rail-400', bgColor: 'bg-rail-500/15', borderColor: 'border-rail-500/40' },
  danger: { label: '严重', variant: 'error', icon: AlertTriangle, color: 'text-rail-400', bgColor: 'bg-rail-500/10', borderColor: 'border-rail-500/30' },
  warning: { label: '警告', variant: 'warning', icon: AlertCircle, color: 'text-amber-400', bgColor: 'bg-amber-500/10', borderColor: 'border-amber-500/30' },
  info: { label: '提示', variant: 'info', icon: Info, color: 'text-cyan-400', bgColor: 'bg-cyan-500/10', borderColor: 'border-cyan-500/30' },
};

const typeLabels: Record<AlertType, string> = {
  equipment: '设备故障',
  weather: '气象预警',
  passenger: '旅客事件',
  schedule: '调度异常',
  system: '系统告警',
};

export default function Emergency() {
  const [selectedAlert, setSelectedAlert] = useState<AlertItem | null>(mockAlerts[0]);
  const [showCommandModal, setShowCommandModal] = useState(false);
  const [commandType, setCommandType] = useState<'dispatch' | 'announce' | 'contact' | 'ticket'>('dispatch');
  const [commandText, setCommandText] = useState('');
  const [history, setHistory] = useState<HistoryRecord[]>([
    { id: 'h1', time: '10:05:23', operator: '张调度', action: '发布调度指令', detail: 'G13次列车限速至200km/h运行' },
    { id: 'h2', time: '09:58:10', operator: '李调度', action: '联系车站', detail: '通知徐州东站做好信号故障应急准备' },
    { id: 'h3', time: '09:35:42', operator: '王调度', action: '发布旅客通知', detail: '向山东段旅客发布天气预警通知' },
    { id: 'h4', time: '09:20:15', operator: '张调度', action: '生成改退票方案', detail: '准备北京南-上海虹桥区间5趟列车备选方案' },
  ]);

  const openCommandModal = (type: 'dispatch' | 'announce' | 'contact' | 'ticket') => {
    setCommandType(type);
    setCommandText('');
    setShowCommandModal(true);
  };

  const submitCommand = () => {
    if (!commandText.trim()) return;
    const typeLabels = { dispatch: '发布调度指令', announce: '发布旅客通知', contact: '联系车站/列车', ticket: '生成改退票方案' };
    const newRecord: HistoryRecord = {
      id: `h${Date.now()}`,
      time: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
      operator: '当前调度员',
      action: typeLabels[commandType],
      detail: commandText,
    };
    setHistory([newRecord, ...history]);
    setShowCommandModal(false);
    setCommandText('');
  };

  const commandModalTitle = {
    dispatch: '下达调度指令',
    announce: '发布旅客通知',
    contact: '联系车站/列车',
    ticket: '生成改退票方案',
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4 min-h-0">
      <div className="lg:w-96 flex flex-col gap-3 min-h-0">
        <Card className="p-0 flex-1 overflow-hidden flex flex-col min-h-0">
          <div className="px-4 py-3 border-b border-dark-600/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rail-400" />
              <h3 className="text-white font-semibold">活跃告警</h3>
            </div>
            <Badge variant="error" dot pulse>{mockAlerts.filter((a) => !a.isHandled).length}</Badge>
          </div>
          <div className="flex-1 overflow-auto p-3 space-y-2">
            {mockAlerts.map((alert) => {
              const config = levelConfig[alert.level];
              const isSelected = selectedAlert?.id === alert.id;
              return (
                <div
                  key={alert.id}
                  onClick={() => setSelectedAlert(alert)}
                  className={cn(
                    'p-3 rounded-lg border cursor-pointer transition-all',
                    isSelected
                      ? `${config.bgColor} ${config.borderColor}`
                      : 'bg-dark-700/30 border-dark-600/60 hover:border-dark-500'
                  )}
                >
                  <div className="flex items-start gap-2">
                    <config.icon className={cn('w-4 h-4 mt-0.5 flex-shrink-0', config.color)} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-white font-medium text-sm truncate">{alert.title}</span>
                        {alert.isHandled ? (
                          <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        ) : (
                          <Badge variant={config.variant} dot pulse className="flex-shrink-0">{config.label}</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1.5 text-xs">
                        <span className="text-dark-400">{typeLabels[alert.type]}</span>
                        <span className="text-dark-600">·</span>
                        <span className="text-dark-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {alert.timestamp.split(' ')[1]}
                        </span>
                      </div>
                      {alert.location && (
                        <div className="flex items-center gap-1 mt-1 text-xs text-dark-400">
                          <MapPin className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate">{alert.location}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="flex-1 flex flex-col gap-4 min-h-0">
        {selectedAlert && (
          <Card className="flex-shrink-0">
            <div className="flex items-start gap-4">
              {(() => {
                const config = levelConfig[selectedAlert.level];
                const Icon = config.icon;
                return (
                  <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0', config.bgColor, config.borderColor, 'border')}>
                    <Icon className={cn('w-6 h-6', config.color)} />
                  </div>
                );
              })()}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <h3 className="text-white font-bold text-lg">{selectedAlert.title}</h3>
                  <Badge variant={levelConfig[selectedAlert.level].variant} dot pulse>
                    {levelConfig[selectedAlert.level].label}
                  </Badge>
                  <Badge variant="info">{typeLabels[selectedAlert.type]}</Badge>
                  {selectedAlert.trainNo && (
                    <Badge variant="warning">{selectedAlert.trainNo}次</Badge>
                  )}
                </div>
                <p className="text-dark-200 mt-2 leading-relaxed">{selectedAlert.content}</p>
                <div className="flex items-center gap-5 mt-3 flex-wrap text-sm">
                  <div className="flex items-center gap-1.5 text-dark-400">
                    <MapPin className="w-4 h-4 text-cyan-400" />
                    <span>{selectedAlert.location}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-dark-400">
                    <Clock className="w-4 h-4 text-cyan-400" />
                    <span>{selectedAlert.timestamp}</span>
                  </div>
                  {selectedAlert.affectedTrains.length > 0 && (
                    <div className="flex items-center gap-1.5 text-dark-400">
                      <Radio className="w-4 h-4 text-cyan-400" />
                      <span>影响 {selectedAlert.affectedTrains.length} 趟列车</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-dark-400">
                    <User className="w-4 h-4 text-cyan-400" />
                    <span>影响旅客 {selectedAlert.affectedPassengers.toLocaleString()} 人</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="w-4 h-4 text-amber-400" />
                  <span className="text-white font-medium text-sm">建议处置方案</span>
                </div>
                <ul className="space-y-2">
                  {selectedAlert.suggestions.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-dark-200 text-sm bg-dark-700/30 rounded-lg p-2.5 border border-dark-600/40">
                      <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 text-xs font-medium flex items-center justify-center flex-shrink-0">
                        {i + 1}
                      </span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {selectedAlert.affectedTrains.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Radio className="w-4 h-4 text-cyan-400" />
                    <span className="text-white font-medium text-sm">影响列车</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedAlert.affectedTrains.map((t) => (
                      <span
                        key={t}
                        className="px-3 py-1.5 rounded-lg bg-rail-500/15 text-rail-400 border border-rail-500/30 text-sm font-medium"
                      >
                        {t}次
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 pt-4 border-t border-dark-600/80">
              <div className="text-white font-medium text-sm mb-3">处置操作</div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="primary"
                  onClick={() => openCommandModal('dispatch')}
                  leftIcon={<Radio className="w-4 h-4" />}
                >
                  下达调度指令
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => openCommandModal('announce')}
                  leftIcon={<Megaphone className="w-4 h-4" />}
                >
                  发布旅客通知
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => openCommandModal('contact')}
                  leftIcon={<Phone className="w-4 h-4" />}
                >
                  联系车站/列车
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => openCommandModal('ticket')}
                  leftIcon={<Ticket className="w-4 h-4" />}
                >
                  生成改退票方案
                </Button>
              </div>
            </div>
          </Card>
        )}

        <Card className="flex-1 overflow-hidden flex flex-col min-h-0">
          <div className="px-5 py-3 border-b border-dark-600/80 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <h3 className="text-white font-semibold">处置记录时间线</h3>
            </div>
            <span className="text-dark-400 text-xs">共 {history.length} 条记录</span>
          </div>
          <div className="flex-1 overflow-auto p-5">
            <div className="relative">
              <div className="absolute left-3 top-2 bottom-2 w-px bg-gradient-to-b from-cyan-500/50 via-dark-600 to-transparent" />
              <div className="space-y-5">
                {history.map((record, index) => (
                  <div key={record.id} className="relative pl-10">
                    <div className={cn(
                      'absolute left-0 top-1 w-6 h-6 rounded-full flex items-center justify-center border-2',
                      index === 0
                        ? 'bg-cyan-500/20 border-cyan-500/60'
                        : 'bg-dark-700 border-dark-500'
                    )}>
                      <div className={cn(
                        'w-2 h-2 rounded-full',
                        index === 0 ? 'bg-cyan-400 animate-pulse' : 'bg-dark-400'
                      )} />
                    </div>
                    <div className="bg-dark-700/40 rounded-lg p-3 border border-dark-600/60">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-cyan-400 font-medium text-sm">{record.action}</span>
                          <ChevronRight className="w-3 h-3 text-dark-500" />
                          <span className="text-dark-200 text-sm">{record.detail}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-dark-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {record.time}
                        </span>
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {record.operator}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {showCommandModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/80 backdrop-blur-sm p-4">
          <Card className="w-full max-w-lg">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-white font-semibold text-lg">{commandModalTitle[commandType]}</h3>
              <button
                onClick={() => setShowCommandModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-dark-700/50 flex items-center justify-center text-dark-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {commandType === 'dispatch' && (
                <div className="bg-cyan-500/10 rounded-lg p-3 border border-cyan-500/30">
                  <p className="text-cyan-300 text-xs leading-relaxed">
                    调度指令将直接下发至列车和相关车站，请确认指令内容准确无误。
                  </p>
                </div>
              )}
              {commandType === 'announce' && (
                <div className="bg-amber-500/10 rounded-lg p-3 border border-amber-500/30">
                  <p className="text-amber-300 text-xs leading-relaxed">
                    通知内容将通过站内广播和列车广播向旅客发布，请使用规范用语。
                  </p>
                </div>
              )}
              {commandType === 'contact' && (
                <div className="bg-emerald-500/10 rounded-lg p-3 border border-emerald-500/30">
                  <p className="text-emerald-300 text-xs leading-relaxed">
                    将通过铁路专用通信系统联系相关车站或列车乘务组。
                  </p>
                </div>
              )}
              {commandType === 'ticket' && (
                <div className="bg-rail-500/10 rounded-lg p-3 border border-rail-500/30">
                  <p className="text-rail-300 text-xs leading-relaxed">
                    改退票方案将同步至售票系统，旅客可通过12306或车站窗口办理。
                  </p>
                </div>
              )}

              <div>
                <label className="block text-dark-300 text-sm mb-2">
                  {commandType === 'dispatch' ? '调度指令内容' :
                    commandType === 'announce' ? '通知内容' :
                    commandType === 'contact' ? '沟通事项' : '方案说明'}
                </label>
                <textarea
                  value={commandText}
                  onChange={(e) => setCommandText(e.target.value)}
                  rows={4}
                  placeholder="请输入内容..."
                  className="w-full px-3 py-2 bg-dark-700/80 border border-dark-600 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button variant="secondary" onClick={() => setShowCommandModal(false)}>
                  取消
                </Button>
                <Button onClick={submitCommand} leftIcon={<Send className="w-4 h-4" />} disabled={!commandText.trim()}>
                  确认发送
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
