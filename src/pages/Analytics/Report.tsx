import { useState } from 'react';
import { FileBarChart, Download, Calendar, Filter, TrendingUp, Users, DollarSign, Train, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';

type ReportType = 'daily' | 'weekly' | 'monthly';
type ReportStatus = 'generated' | 'generating' | 'scheduled';

interface ReportRecord {
  id: string;
  name: string;
  type: ReportType;
  period: string;
  generateTime: string;
  size: string;
  status: ReportStatus;
  metrics: { passengers: number; revenue: number; trains: number; onTime: number };
}

const mockReports: ReportRecord[] = [
  { id: '1', name: '日运营报表', type: 'daily', period: '2026-06-21', generateTime: '2026-06-22 02:00:00', size: '2.8 MB', status: 'generated', metrics: { passengers: 185600, revenue: 8320000, trains: 175, onTime: 96.8 } },
  { id: '2', name: '周运营报表', type: 'weekly', period: '2026-W25 (6.15-6.21)', generateTime: '2026-06-22 03:00:00', size: '15.6 MB', status: 'generated', metrics: { passengers: 1124000, revenue: 50500000, trains: 1171, onTime: 97.2 } },
  { id: '3', name: '月度运营报表', type: 'monthly', period: '2026年5月', generateTime: '2026-06-01 04:00:00', size: '68.2 MB', status: 'generated', metrics: { passengers: 4856000, revenue: 218500000, trains: 5280, onTime: 96.5 } },
  { id: '4', name: '日运营报表', type: 'daily', period: '2026-06-22', generateTime: '-', size: '-', status: 'generating', metrics: { passengers: 0, revenue: 0, trains: 0, onTime: 0 } },
  { id: '5', name: '日运营报表', type: 'daily', period: '2026-06-20', generateTime: '2026-06-21 02:00:00', size: '2.6 MB', status: 'generated', metrics: { passengers: 198200, revenue: 8950000, trains: 180, onTime: 98.1 } },
  { id: '6', name: '周运营报表', type: 'weekly', period: '2026-W24 (6.08-6.14)', generateTime: '2026-06-15 03:00:00', size: '14.8 MB', status: 'generated', metrics: { passengers: 1058000, revenue: 47600000, trains: 1132, onTime: 96.8 } },
];

const typeLabels: Record<ReportType, { label: string; color: string }> = {
  daily: { label: '日报', color: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30' },
  weekly: { label: '周报', color: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
  monthly: { label: '月报', color: 'bg-rail-500/15 text-rail-400 border-rail-500/30' },
};

const statusLabels: Record<ReportStatus, { label: string; variant: 'success' | 'warning' | 'info' }> = {
  generated: { label: '已生成', variant: 'success' },
  generating: { label: '生成中', variant: 'warning' },
  scheduled: { label: '已排期', variant: 'info' },
};

export default function Report() {
  const [reports] = useState(mockReports);
  const [typeFilter, setTypeFilter] = useState<'all' | ReportType>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filteredReports = typeFilter === 'all' ? reports : reports.filter((r) => r.type === typeFilter);

  const overall = {
    totalPassengers: reports.filter((r) => r.status === 'generated').reduce((s, r) => s + r.metrics.passengers, 0),
    totalRevenue: reports.filter((r) => r.status === 'generated').reduce((s, r) => s + r.metrics.revenue, 0),
    avgOnTime: 97.1,
  };

  return (
    <div className="h-full flex flex-col gap-4 overflow-auto">
      <div className="grid grid-cols-4 gap-4 flex-shrink-0">
        <Card className="p-4 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/15 flex items-center justify-center">
            <FileBarChart className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{reports.length}</div>
            <div className="text-dark-300 text-sm">报表总数</div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/15 flex items-center justify-center">
            <Users className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{(overall.totalPassengers / 10000).toFixed(0)}万</div>
            <div className="text-dark-300 text-sm">累计发送旅客</div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-rail-500/15 flex items-center justify-center">
            <DollarSign className="w-6 h-6 text-rail-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{(overall.totalRevenue / 100000000).toFixed(2)}亿</div>
            <div className="text-dark-300 text-sm">累计票款收入</div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 flex items-center justify-center">
            <Train className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{overall.avgOnTime}%</div>
            <div className="text-dark-300 text-sm">平均准点率</div>
          </div>
        </Card>
      </div>

      <Card className="flex flex-col overflow-hidden">
        <div className="px-5 py-3 border-b border-dark-600/80 flex items-center justify-between flex-wrap gap-3 flex-shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            <FileBarChart className="w-4 h-4 text-cyan-400" />
            <span className="text-white font-semibold">运营报表</span>
            <div className="w-px h-4 bg-dark-600 mx-1" />
            {(['all', 'daily', 'weekly', 'monthly'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                  typeFilter === t ? 'bg-gradient-rail text-white' : 'text-dark-300 hover:text-white hover:bg-dark-700/50'
                }`}
              >
                {t === 'all' ? '全部' : typeLabels[t].label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-dark-800 border border-dark-600">
              <Calendar className="w-3.5 h-3.5 text-dark-400" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-transparent text-white text-xs outline-none w-24"
              />
              <span className="text-dark-400 text-xs">至</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-transparent text-white text-xs outline-none w-24"
              />
            </div>
            <Button size="sm" variant="secondary" leftIcon={<Filter className="w-3.5 h-3.5" />}>
              筛选
            </Button>
            <Button size="sm" className="bg-gradient-rail hover:shadow-glow-rail" leftIcon={<Download className="w-3.5 h-3.5" />}>
              导出报表
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>报表名称</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>统计周期</TableHead>
                <TableHead>旅客发送量</TableHead>
                <TableHead>票款收入</TableHead>
                <TableHead>开行列次</TableHead>
                <TableHead>准点率</TableHead>
                <TableHead>生成时间</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReports.map((report) => {
                const tConfig = typeLabels[report.type];
                const sConfig = statusLabels[report.status];
                return (
                  <TableRow key={report.id}>
                    <TableCell>
                      <div className="text-white font-medium">{report.name}</div>
                      <div className="text-dark-400 text-xs">{report.size}</div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${tConfig.color} border`}>
                        {tConfig.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-dark-200">{report.period}</TableCell>
                    <TableCell>
                      {report.status === 'generated' ? (
                        <div className="flex items-center gap-1">
                          <span className="text-white font-semibold">{(report.metrics.passengers / 10000).toFixed(1)}万</span>
                          <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                        </div>
                      ) : (
                        <span className="text-dark-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {report.status === 'generated' ? (
                        <span className="text-rail-400 font-semibold">{(report.metrics.revenue / 10000).toFixed(0)}万</span>
                      ) : (
                        <span className="text-dark-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {report.status === 'generated' ? (
                        <span className="text-white">{report.metrics.trains}</span>
                      ) : (
                        <span className="text-dark-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {report.status === 'generated' ? (
                        <Badge variant="success"><CheckCircle2 className="w-3 h-3 mr-1" />已生成</Badge>
                      ) : (
                        <span className="text-dark-400">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-dark-300 font-mono text-xs">{report.generateTime}</TableCell>
                    <TableCell>
                      <Badge variant={sConfig.variant} dot={report.status === 'generating'} pulse={report.status === 'generating'}>
                        {sConfig.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        {report.status === 'generated' && (
                          <>
                            <Button size="sm" variant="secondary">预览</Button>
                            <Button size="sm" variant="ghost" leftIcon={<Download className="w-3.5 h-3.5" />}>
                              下载
                            </Button>
                          </>
                        )}
                        {report.status === 'generating' && (
                          <Badge variant="warning" dot pulse>生成中...</Badge>
                        )}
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
