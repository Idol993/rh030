import { useState } from 'react';
import { Heart, AlertCircle, Clock, CheckCircle, UserPlus, Phone, User, Search } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { cn } from '@/lib/utils';

type PriorityType = 'wheelchair' | 'elderly' | 'pregnant' | 'baby' | 'medical' | 'other';
type PriorityStatus = 'pending' | 'assigned' | 'in_progress' | 'completed';

interface PriorityPassengerRecord {
  id: string;
  name: string;
  phone: string;
  trainNo: string;
  seat: string;
  type: PriorityType;
  description: string;
  applyTime: string;
  status: PriorityStatus;
  assignee?: string;
}

const typeConfig: Record<PriorityType, { label: string; icon: React.ElementType; color: string }> = {
  wheelchair: { label: '轮椅服务', icon: User, color: 'text-cyan-400 bg-cyan-500/15' },
  elderly: { label: '重点老人', icon: UserPlus, color: 'text-amber-400 bg-amber-500/15' },
  pregnant: { label: '孕妇服务', icon: Heart, color: 'text-pink-400 bg-pink-500/15' },
  baby: { label: '母婴服务', icon: Heart, color: 'text-emerald-400 bg-emerald-500/15' },
  medical: { label: '医疗协助', icon: AlertCircle, color: 'text-rail-400 bg-rail-500/15' },
  other: { label: '其他协助', icon: UserPlus, color: 'text-silver-400 bg-silver-500/15' },
};

const statusConfig: Record<PriorityStatus, { label: string; variant: 'warning' | 'info' | 'success' }> = {
  pending: { label: '待分配', variant: 'warning' },
  assigned: { label: '已分配', variant: 'info' },
  in_progress: { label: '服务中', variant: 'info' },
  completed: { label: '已完成', variant: 'success' },
};

const mockRecords: PriorityPassengerRecord[] = [
  { id: '1', name: '王奶奶', phone: '138****5678', trainNo: 'G1234', seat: '05车08A', type: 'elderly', description: '85岁老人独自乘车，需要接送站', applyTime: '2026-06-22 09:15', status: 'in_progress', assignee: '乘务员小李' },
  { id: '2', name: '张女士', phone: '139****2345', trainNo: 'D305', seat: '03车12C', type: 'pregnant', description: '怀孕7个月，需要协助上下车和安排靠卫生间座位', applyTime: '2026-06-22 10:30', status: 'pending' },
  { id: '3', name: '刘先生', phone: '136****8901', trainNo: 'G101', seat: '08车03F', type: 'wheelchair', description: '腿部受伤，轮椅乘客，需要升降平台协助', applyTime: '2026-06-22 08:45', status: 'assigned', assignee: '乘务员小王' },
  { id: '4', name: '陈女士', phone: '137****3456', trainNo: 'G7890', seat: '02车05B', type: 'baby', description: '携带3个月婴儿，需要母婴室和热水协助', applyTime: '2026-06-22 11:20', status: 'completed', assignee: '乘务员小张' },
  { id: '5', name: '赵先生', phone: '135****6789', trainNo: 'D2345', seat: '06车15D', type: 'medical', description: '糖尿病患者，需要冷藏药品存放', applyTime: '2026-06-22 07:50', status: 'completed', assignee: '乘务员小李' },
];

export default function PriorityPassenger() {
  const [records] = useState(mockRecords);
  const [typeFilter, setTypeFilter] = useState<'all' | PriorityType>('all');

  const filteredRecords = typeFilter === 'all' ? records : records.filter((r) => r.type === typeFilter);

  const stats = {
    total: records.length,
    pending: records.filter((r) => r.status === 'pending').length,
    inProgress: records.filter((r) => r.status === 'in_progress' || r.status === 'assigned').length,
    completed: records.filter((r) => r.status === 'completed').length,
  };

  return (
    <div className="h-full flex flex-col gap-4">
      <div className="grid grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/15 flex items-center justify-center">
            <Heart className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{stats.total}</div>
            <div className="text-dark-300 text-sm">今日申请总数</div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 flex items-center justify-center">
            <Clock className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{stats.pending}</div>
            <div className="text-dark-300 text-sm">待分配</div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/15 flex items-center justify-center">
            <UserPlus className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{stats.inProgress}</div>
            <div className="text-dark-300 text-sm">服务中</div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-rail-500/15 flex items-center justify-center">
            <CheckCircle className="w-6 h-6 text-rail-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{stats.completed}</div>
            <div className="text-dark-300 text-sm">已完成</div>
          </div>
        </Card>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden">
        <div className="px-5 py-3 border-b border-dark-600/80 flex items-center justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setTypeFilter('all')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                typeFilter === 'all' ? 'bg-gradient-rail text-white shadow-glow-rail' : 'text-dark-200 hover:bg-dark-700/50 hover:text-white'
              )}
            >
              全部
            </button>
            {Object.entries(typeConfig).map(([key, config]) => {
              const Icon = config.icon;
              return (
                <button
                  key={key}
                  onClick={() => setTypeFilter(key as PriorityType)}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                    typeFilter === key ? 'bg-gradient-rail text-white shadow-glow-rail' : 'text-dark-200 hover:bg-dark-700/50 hover:text-white'
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {config.label}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
              <input
                type="text"
                placeholder="搜索旅客姓名/车次"
                className="h-9 pl-9 pr-4 bg-dark-800 border border-dark-600 rounded-lg text-white text-sm placeholder-dark-400 focus:outline-none focus:border-cyan-500 w-48"
              />
            </div>
            <Button size="sm" className="bg-gradient-rail hover:shadow-glow-rail" leftIcon={<Heart className="w-4 h-4" />}>
              新增申请
            </Button>
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>服务类型</TableHead>
                <TableHead>旅客信息</TableHead>
                <TableHead>车次/座位</TableHead>
                <TableHead>服务需求</TableHead>
                <TableHead>申请时间</TableHead>
                <TableHead>负责人员</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.map((record) => {
                const tConfig = typeConfig[record.type];
                const sConfig = statusConfig[record.status];
                const TIcon = tConfig.icon;
                return (
                  <TableRow key={record.id}>
                    <TableCell>
                      <Badge className={tConfig.color}>
                        <TIcon className="w-3 h-3 mr-1" />
                        {tConfig.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-white font-medium">{record.name}</div>
                      <div className="flex items-center gap-1 text-dark-400 text-xs">
                        <Phone className="w-3 h-3" />
                        {record.phone}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-white font-semibold">{record.trainNo}</div>
                      <div className="text-dark-400 text-xs">{record.seat}</div>
                    </TableCell>
                    <TableCell className="text-dark-300 text-sm max-w-[180px] truncate" title={record.description}>
                      {record.description}
                    </TableCell>
                    <TableCell className="text-dark-300 text-xs font-mono">{record.applyTime}</TableCell>
                    <TableCell className="text-cyan-400 text-sm">{record.assignee || '-'}</TableCell>
                    <TableCell>
                      <Badge variant={sConfig.variant} dot={record.status === 'pending' || record.status === 'in_progress'} pulse={record.status === 'in_progress'}>
                        {sConfig.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        {record.status === 'pending' && (
                          <Button size="sm" variant="secondary">分配</Button>
                        )}
                        <Button size="sm" variant="ghost">详情</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
