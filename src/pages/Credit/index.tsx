import { useState } from 'react';
import { Shield, User, TrendingUp, TrendingDown, Award, AlertTriangle, FileText, Search, CheckCircle, XCircle, Filter } from 'lucide-react';
import Card from '@/components/ui/Card';
import StatCard from '@/components/ui/StatCard';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { cn } from '@/lib/utils';

type CreditAction = 'violation' | 'refund' | 'late_boarding' | 'ticket_not_used' | 'positive';

interface CreditRecord {
  id: string;
  userId: string;
  userName: string;
  action: CreditAction;
  description: string;
  scoreChange: number;
  currentScore: number;
  trainNo?: string;
  time: string;
  status: 'effective' | 'appealed' | 'reversed';
}

const actionConfig: Record<CreditAction, { label: string; color: string; icon: React.ElementType }> = {
  violation: { label: '违规行为', color: 'text-rail-400 bg-rail-500/15', icon: XCircle },
  refund: { label: '频繁退票', color: 'text-amber-400 bg-amber-500/15', icon: AlertTriangle },
  late_boarding: { label: '晚到乘车', color: 'text-amber-400 bg-amber-500/15', icon: AlertTriangle },
  ticket_not_used: { label: '车票未使用', color: 'text-amber-400 bg-amber-500/15', icon: FileText },
  positive: { label: '良好行为', color: 'text-emerald-400 bg-emerald-500/15', icon: CheckCircle },
};

const mockRecords: CreditRecord[] = [
  { id: '1', userId: 'U10086', userName: '张三', action: 'positive', description: '主动帮助老年旅客搬运行李', scoreChange: 5, currentScore: 95, time: '2026-06-22 10:30', status: 'effective' },
  { id: '2', userId: 'U10098', userName: '李四', action: 'violation', description: '在禁烟车厢吸烟，经劝阻后改正', scoreChange: -20, currentScore: 72, trainNo: 'G1234', time: '2026-06-22 09:15', status: 'effective' },
  { id: '3', userId: 'U10123', userName: '王五', action: 'refund', description: '本月累计退票8次，超出正常范围', scoreChange: -5, currentScore: 82, trainNo: 'G3456', time: '2026-06-21 18:45', status: 'appealed' },
  { id: '4', userId: 'U10156', userName: '赵六', action: 'late_boarding', description: '列车发车前2分钟到达闸机', scoreChange: -3, currentScore: 88, trainNo: 'D305', time: '2026-06-21 14:28', status: 'effective' },
  { id: '5', userId: 'U10201', userName: '钱七', action: 'ticket_not_used', description: '已购车票未使用且未退票', scoreChange: -2, currentScore: 78, trainNo: 'G101', time: '2026-06-20 11:00', status: 'effective' },
  { id: '6', userId: 'U10086', userName: '张三', action: 'positive', description: '拾金不昧，上交捡到的贵重物品', scoreChange: 10, currentScore: 90, time: '2026-06-19 16:20', status: 'effective' },
  { id: '7', userId: 'U10345', userName: '孙八', action: 'violation', description: '冒用他人证件乘车', scoreChange: -50, currentScore: 35, trainNo: 'G7890', time: '2026-06-19 08:50', status: 'effective' },
  { id: '8', userId: 'U10412', userName: '周九', action: 'refund', description: '本月累计退票5次', scoreChange: -3, currentScore: 85, time: '2026-06-18 20:15', status: 'reversed' },
];

const mockTopUsers = [
  { rank: 1, name: '张三', score: 95, actions: 12, change: 5 },
  { rank: 2, name: '李明', score: 94, actions: 10, change: 3 },
  { rank: 3, name: '王丽', score: 92, actions: 8, change: 2 },
  { rank: 4, name: '刘华', score: 90, actions: 7, change: 5 },
  { rank: 5, name: '陈静', score: 89, actions: 6, change: 1 },
];

export default function Credit() {
  const [records] = useState(mockRecords);
  const [actionFilter, setActionFilter] = useState<'all' | CreditAction>('all');
  const [searchText, setSearchText] = useState('');

  const filteredRecords = records.filter((r) => {
    if (actionFilter !== 'all' && r.action !== actionFilter) return false;
    if (searchText && !r.userName.includes(searchText) && !r.userId.includes(searchText)) return false;
    return true;
  });

  const stats = {
    totalUsers: 12580,
    avgScore: 82.5,
    excellentCount: 3568,
    violationCount: 42,
  };

  return (
    <div className="h-full flex flex-col gap-4 overflow-auto">
      <div className="grid grid-cols-4 gap-4 flex-shrink-0">
        <StatCard
          icon={<User className="w-6 h-6" />}
          value={stats.totalUsers.toLocaleString()}
          label="信用评估用户"
          trend="up"
          trendValue="5.2%"
          iconColor="text-cyan-400"
        />
        <StatCard
          icon={<Shield className="w-6 h-6" />}
          value={`${stats.avgScore}`}
          label="平均信用分"
          trend="up"
          trendValue="0.8"
          iconColor="text-emerald-400"
        />
        <StatCard
          icon={<Award className="w-6 h-6" />}
          value={stats.excellentCount.toLocaleString()}
          label="优秀信用用户"
          trend="up"
          trendValue="12.3%"
          iconColor="text-amber-400"
        />
        <StatCard
          icon={<AlertTriangle className="w-6 h-6" />}
          value={stats.violationCount}
          label="本月违规记录"
          trend="down"
          trendValue="8件"
          iconColor="text-rail-400"
        />
      </div>

      <div className="grid grid-cols-5 gap-4 flex-1 min-h-0">
        <Card className="col-span-3 flex flex-col overflow-hidden">
          <div className="px-5 py-3 border-b border-dark-600/80 flex items-center justify-between flex-wrap gap-3 flex-shrink-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Shield className="w-4 h-4 text-cyan-400" />
              <span className="text-white font-semibold">信用记录</span>
              <div className="w-px h-4 bg-dark-600 mx-1" />
              {(['all', 'positive', 'violation', 'refund', 'late_boarding'] as const).map((a) => (
                <button
                  key={a}
                  onClick={() => setActionFilter(a)}
                  className={cn(
                    'px-3 py-1 rounded text-xs font-medium transition-all',
                    actionFilter === a ? 'bg-gradient-rail text-white' : 'text-dark-300 hover:text-white hover:bg-dark-700/50'
                  )}
                >
                  {a === 'all' ? '全部' : actionConfig[a].label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-dark-400" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="搜索用户ID/姓名"
                  className="h-8 pl-9 pr-3 bg-dark-800 border border-dark-600 rounded-lg text-white text-xs placeholder-dark-400 focus:outline-none focus:border-cyan-500 w-40"
                />
              </div>
              <Button size="sm" variant="secondary" leftIcon={<Filter className="w-3.5 h-3.5" />}>
                筛选
              </Button>
            </div>
          </div>
          <div className="flex-1 overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>用户信息</TableHead>
                  <TableHead>行为类型</TableHead>
                  <TableHead>描述</TableHead>
                  <TableHead>关联车次</TableHead>
                  <TableHead>分数变化</TableHead>
                  <TableHead>当前信用分</TableHead>
                  <TableHead>时间</TableHead>
                  <TableHead>状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map((record) => {
                  const aConfig = actionConfig[record.action];
                  const AIcon = aConfig.icon;
                  return (
                    <TableRow key={record.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-dark-700 flex items-center justify-center">
                            <User className="w-4 h-4 text-cyan-400" />
                          </div>
                          <div>
                            <div className="text-white text-sm">{record.userName}</div>
                            <div className="text-dark-400 text-xs font-mono">{record.userId}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn(aConfig.color, 'border')}>
                          <AIcon className="w-3 h-3 mr-1" />
                          {aConfig.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-dark-200 text-xs max-w-[160px] truncate" title={record.description}>
                        {record.description}
                      </TableCell>
                      <TableCell className={record.trainNo ? 'text-white font-semibold' : 'text-dark-400'}>
                        {record.trainNo || '-'}
                      </TableCell>
                      <TableCell>
                        <span className={cn(
                          'font-bold font-mono',
                          record.scoreChange > 0 ? 'text-emerald-400' : 'text-rail-400'
                        )}>
                          {record.scoreChange > 0 ? '+' : ''}{record.scoreChange}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={cn(
                            'font-bold text-lg',
                            record.currentScore >= 90 ? 'text-emerald-400' :
                            record.currentScore >= 75 ? 'text-cyan-400' :
                            record.currentScore >= 60 ? 'text-amber-400' : 'text-rail-400'
                          )}>
                            {record.currentScore}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-dark-300 text-xs font-mono">{record.time}</TableCell>
                      <TableCell>
                        {record.status === 'effective' && <Badge variant="success">已生效</Badge>}
                        {record.status === 'appealed' && <Badge variant="warning" dot pulse>申诉中</Badge>}
                        {record.status === 'reversed' && <Badge variant="info">已撤销</Badge>}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>

        <Card className="col-span-2 flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-dark-600/80 flex items-center gap-2 flex-shrink-0">
            <Award className="w-4 h-4 text-amber-400" />
            <span className="text-white font-semibold">信用排行榜</span>
            <Badge variant="warning" className="ml-auto">本月</Badge>
          </div>
          <div className="flex-1 overflow-auto p-4 space-y-3">
            {mockTopUsers.map((u) => {
              const scoreColor = u.score >= 90 ? 'text-emerald-400' : u.score >= 75 ? 'text-cyan-400' : 'text-amber-400';
              return (
                <div
                  key={u.rank}
                  className={cn(
                    'p-3 rounded-xl border transition-all hover:scale-[1.01]',
                    u.rank <= 3
                      ? 'bg-gradient-to-r from-amber-500/10 via-dark-700/40 to-dark-700/40 border-amber-500/30 hover:border-amber-500/50'
                      : 'bg-dark-700/40 border-dark-600/50 hover:border-cyan-500/30'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold',
                      u.rank === 1 ? 'bg-amber-500/20 text-amber-400' :
                      u.rank === 2 ? 'bg-silver-400/20 text-silver-300' :
                      u.rank === 3 ? 'bg-amber-700/20 text-amber-600' :
                      'bg-dark-600 text-dark-300'
                    )}>
                      {u.rank}
                    </div>
                    <div className="flex-1">
                      <div className="text-white font-medium">{u.name}</div>
                      <div className="text-dark-400 text-xs">累计良好行为 {u.actions} 次</div>
                    </div>
                    <div className="text-right">
                      <div className={cn('text-xl font-bold', scoreColor)}>{u.score}</div>
                      <div className="flex items-center gap-0.5 justify-end text-[10px]">
                        <TrendingUp className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400">+{u.change}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-4 py-3 border-t border-dark-600/80">
            <div className="text-dark-400 text-xs mb-2">信用分说明</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm bg-emerald-400" />
                <span className="text-dark-300">≥90 优秀</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm bg-cyan-400" />
                <span className="text-dark-300">75-89 良好</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm bg-amber-400" />
                <span className="text-dark-300">60-74 一般</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm bg-rail-400" />
                <span className="text-dark-300">{'<'}60 较差</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
