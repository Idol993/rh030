import { useState, useEffect } from 'react';
import { Users, CheckCircle, XCircle, TrendingUp, QrCode, Activity, AlertTriangle, Clock } from 'lucide-react';
import Card from '@/components/ui/Card';
import StatCard from '@/components/ui/StatCard';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';

interface GateRecord {
  id: string;
  name: string;
  trainNo: string;
  gateNo: string;
  result: 'pass' | 'block';
  time: string;
}

interface GateStatus {
  id: string;
  gateNo: string;
  status: 'normal' | 'offline' | 'maintenance';
  todayCount: number;
  lastVerifyTime: string;
}

interface AbnormalRecord {
  id: string;
  type: string;
  name: string;
  trainNo: string;
  gateNo: string;
  time: string;
  status: 'pending' | 'processed';
}

const maskName = (name: string) => {
  if (name.length <= 1) return name;
  return name[0] + '*'.repeat(name.length - 1);
};

const mockGateRecords: GateRecord[] = [
  { id: '1', name: '张伟', trainNo: 'G1234', gateNo: 'A-01', result: 'pass', time: '14:32:15' },
  { id: '2', name: '李娜', trainNo: 'G5678', gateNo: 'A-02', result: 'pass', time: '14:32:12' },
  { id: '3', name: '王强', trainNo: 'D9012', gateNo: 'B-01', result: 'block', time: '14:32:08' },
  { id: '4', name: '刘洋', trainNo: 'G3456', gateNo: 'A-03', result: 'pass', time: '14:32:05' },
  { id: '5', name: '陈明', trainNo: 'G7890', gateNo: 'B-02', result: 'pass', time: '14:32:01' },
  { id: '6', name: '赵静', trainNo: 'D2345', gateNo: 'A-01', result: 'pass', time: '14:31:58' },
  { id: '7', name: '孙磊', trainNo: 'G6789', gateNo: 'A-04', result: 'block', time: '14:31:55' },
  { id: '8', name: '周芳', trainNo: 'G1122', gateNo: 'B-03', result: 'pass', time: '14:31:50' },
];

const mockGateStatuses: GateStatus[] = [
  { id: '1', gateNo: 'A-01', status: 'normal', todayCount: 856, lastVerifyTime: '14:32:15' },
  { id: '2', gateNo: 'A-02', status: 'normal', todayCount: 782, lastVerifyTime: '14:32:12' },
  { id: '3', gateNo: 'A-03', status: 'normal', todayCount: 691, lastVerifyTime: '14:32:05' },
  { id: '4', gateNo: 'A-04', status: 'maintenance', todayCount: 312, lastVerifyTime: '10:15:30' },
  { id: '5', gateNo: 'B-01', status: 'normal', todayCount: 745, lastVerifyTime: '14:32:08' },
  { id: '6', gateNo: 'B-02', status: 'normal', todayCount: 678, lastVerifyTime: '14:32:01' },
  { id: '7', gateNo: 'B-03', status: 'offline', todayCount: 523, lastVerifyTime: '12:45:20' },
  { id: '8', gateNo: 'B-04', status: 'normal', todayCount: 634, lastVerifyTime: '14:31:48' },
];

const mockAbnormalRecords: AbnormalRecord[] = [
  { id: '1', type: '票证不一致', name: '王强', trainNo: 'D9012', gateNo: 'B-01', time: '14:32:08', status: 'pending' },
  { id: '2', type: '冒用证件', name: '孙磊', trainNo: 'G6789', gateNo: 'A-04', time: '14:31:55', status: 'processed' },
  { id: '3', type: '车票过期', name: '吴昊', trainNo: 'G2233', gateNo: 'A-02', time: '14:28:42', status: 'processed' },
  { id: '4', type: '非法闯入', name: '郑宇', trainNo: '-', gateNo: 'B-03', time: '14:15:30', status: 'pending' },
  { id: '5', type: '票证不一致', name: '冯雪', trainNo: 'D4455', gateNo: 'A-01', time: '13:58:20', status: 'processed' },
];

const statusConfig = {
  normal: { label: '正常', variant: 'success' as const, dot: true, pulse: true },
  offline: { label: '离线', variant: 'error' as const, dot: true, pulse: false },
  maintenance: { label: '维护中', variant: 'warning' as const, dot: true, pulse: false },
};

export default function Gate() {
  const [records, setRecords] = useState<GateRecord[]>(mockGateRecords);
  const [gateStatuses] = useState<GateStatus[]>(mockGateStatuses);
  const [abnormalRecords] = useState<AbnormalRecord[]>(mockAbnormalRecords);

  const totalVerify = 5234;
  const passCount = 5128;
  const blockCount = 106;
  const passRate = ((passCount / totalVerify) * 100).toFixed(1);

  useEffect(() => {
    const timer = setInterval(() => {
      const newRecord: GateRecord = {
        id: Date.now().toString(),
        name: ['张伟', '李娜', '王强', '刘洋', '陈明', '赵静'][Math.floor(Math.random() * 6)],
        trainNo: `G${Math.floor(1000 + Math.random() * 9000)}`,
        gateNo: ['A-01', 'A-02', 'B-01', 'B-02'][Math.floor(Math.random() * 4)],
        result: Math.random() > 0.08 ? 'pass' : 'block',
        time: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
      };
      setRecords((prev) => [newRecord, ...prev.slice(0, 9)]);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="h-full flex flex-col gap-4 overflow-hidden">
      <div className="grid grid-cols-4 gap-4 flex-shrink-0">
        <StatCard
          icon={<Users className="w-6 h-6" />}
          value={totalVerify.toLocaleString()}
          label="今日核验人数"
          trend="up"
          trendValue="8.2%"
          iconColor="text-cyan-400"
        />
        <StatCard
          icon={<CheckCircle className="w-6 h-6" />}
          value={passCount.toLocaleString()}
          label="通过人数"
          trend="up"
          trendValue="7.5%"
          iconColor="text-emerald-400"
        />
        <StatCard
          icon={<XCircle className="w-6 h-6" />}
          value={blockCount}
          label="拦截人数"
          trend="down"
          trendValue="12.3%"
          iconColor="text-rail-400"
        />
        <StatCard
          icon={<TrendingUp className="w-6 h-6" />}
          value={`${passRate}%`}
          label="通过率"
          trend="up"
          trendValue="0.3%"
          iconColor="text-amber-400"
        />
      </div>

      <div className="grid grid-cols-3 gap-4 flex-1 overflow-hidden">
        <Card
          title={
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              <span>实时核验监控</span>
            </div>
          }
          className="flex flex-col overflow-hidden"
        >
          <div className="flex-1 overflow-y-auto space-y-2 -mx-2">
            {records.map((record) => (
              <div
                key={record.id}
                className="flex items-center justify-between px-3 py-2 rounded-lg bg-dark-700/40 border border-dark-600/50 hover:bg-dark-700/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      record.result === 'pass'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-rail-500/20 text-rail-400'
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">{maskName(record.name)}</p>
                    <p className="text-dark-300 text-xs">{record.trainNo} · {record.gateNo}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={record.result === 'pass' ? 'success' : 'error'} dot pulse={record.result === 'block'}>
                    {record.result === 'pass' ? '通过' : '拦截'}
                  </Badge>
                  <span className="text-dark-300 text-xs font-mono">{record.time}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card
          title={
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-cyan-400" />
              <span>闸机状态网格</span>
            </div>
          }
          headerAction={
            <Badge variant="success" dot pulse>
              {gateStatuses.filter((g) => g.status === 'normal').length} 台在线
            </Badge>
          }
          className="flex flex-col overflow-hidden"
        >
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-2 gap-3">
              {gateStatuses.map((gate) => {
                const config = statusConfig[gate.status];
                return (
                  <div
                    key={gate.id}
                    className={`p-4 rounded-xl border transition-all duration-300 hover:scale-[1.02] ${
                      gate.status === 'normal'
                        ? 'bg-gradient-to-br from-dark-700/60 to-dark-800/60 border-cyan-500/30 hover:border-cyan-500/60 hover:shadow-glow-cyan'
                        : gate.status === 'maintenance'
                        ? 'bg-gradient-to-br from-amber-500/10 to-dark-800/60 border-amber-500/30'
                        : 'bg-gradient-to-br from-rail-500/10 to-dark-800/60 border-rail-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-white font-bold text-lg">{gate.gateNo}</span>
                      <Badge variant={config.variant} dot={config.dot} pulse={config.pulse}>
                        {config.label}
                      </Badge>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-dark-300">今日核验</span>
                        <span className="text-white font-medium">{gate.todayCount}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-dark-300">最近核验</span>
                        <span className="text-cyan-400 font-mono text-xs">{gate.lastVerifyTime}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        <Card
          title={
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <span>异常记录</span>
            </div>
          }
          headerAction={
            <Badge variant="warning" dot pulse>
              {abnormalRecords.filter((r) => r.status === 'pending').length} 待处理
            </Badge>
          }
          className="flex flex-col overflow-hidden"
        >
          <div className="flex-1 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>类型</TableHead>
                  <TableHead>旅客</TableHead>
                  <TableHead>车次/闸机</TableHead>
                  <TableHead>时间</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {abnormalRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>
                      <Badge variant={record.type === '非法闯入' ? 'error' : 'warning'}>
                        {record.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-white">{maskName(record.name)}</TableCell>
                    <TableCell className="text-dark-200 text-xs">
                      {record.trainNo} / {record.gateNo}
                    </TableCell>
                    <TableCell className="text-dark-300 font-mono text-xs">{record.time}</TableCell>
                    <TableCell>
                      <Badge variant={record.status === 'pending' ? 'warning' : 'success'} dot pulse={record.status === 'pending'}>
                        {record.status === 'pending' ? '待处置' : '已处置'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {record.status === 'pending' && (
                        <Button size="sm" variant="secondary">处置</Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}
