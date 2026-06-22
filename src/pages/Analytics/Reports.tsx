import { useState } from 'react';
import { FileText, Calendar, Download, FileSpreadsheet, FileX, ArrowLeft, ChevronDown } from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';

type ReportType = 'daily' | 'weekly' | 'monthly' | 'yearly';

interface ReportsProps {
  onBack: () => void;
}

interface ReportRow {
  id: string;
  date: string;
  passengers: number;
  revenue: number;
  trains: number;
  onTimeRate: number;
  loadFactor: number;
  complaints: number;
}

const reportTypes: { key: ReportType; label: string; icon: React.ElementType }[] = [
  { key: 'daily', label: '日报', icon: FileText },
  { key: 'weekly', label: '周报', icon: Calendar },
  { key: 'monthly', label: '月报', icon: FileText },
  { key: 'yearly', label: '年报', icon: FileX },
];

const generateReportData = (type: ReportType): ReportRow[] => {
  const data: ReportRow[] = [];
  let count = type === 'daily' ? 30 : type === 'weekly' ? 12 : type === 'monthly' ? 12 : 5;
  for (let i = 0; i < count; i++) {
    const d = new Date();
    let dateLabel = '';
    if (type === 'daily') {
      d.setDate(d.getDate() - i);
      dateLabel = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    } else if (type === 'weekly') {
      d.setDate(d.getDate() - i * 7);
      dateLabel = `第${52 - i}周`;
    } else if (type === 'monthly') {
      d.setMonth(d.getMonth() - i);
      dateLabel = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    } else {
      dateLabel = `${d.getFullYear() - i}`;
    }
    data.push({
      id: String(i + 1),
      date: dateLabel,
      passengers: Math.floor(380000 + Math.random() * 120000),
      revenue: Math.floor(2200 + Math.random() * 800),
      trains: Math.floor(280 + Math.random() * 60),
      onTimeRate: Number((95 + Math.random() * 4.5).toFixed(1)),
      loadFactor: Number((80 + Math.random() * 15).toFixed(1)),
      complaints: Math.floor(Math.random() * 15),
    });
  }
  return data;
};

export default function Reports({ onBack }: ReportsProps) {
  const [activeType, setActiveType] = useState<ReportType>('daily');
  const [reportData] = useState<ReportRow[]>(generateReportData(activeType));
  const [showExportDropdown, setShowExportDropdown] = useState(false);

  const summaryData = {
    totalPassengers: reportData.reduce((sum, r) => sum + r.passengers, 0),
    totalRevenue: reportData.reduce((sum, r) => sum + r.revenue, 0),
    avgOnTime: (reportData.reduce((sum, r) => sum + r.onTimeRate, 0) / reportData.length).toFixed(1),
    avgLoadFactor: (reportData.reduce((sum, r) => sum + r.loadFactor, 0) / reportData.length).toFixed(1),
    totalComplaints: reportData.reduce((sum, r) => sum + r.complaints, 0),
  };

  return (
    <div className="h-full flex flex-col gap-4 overflow-hidden">
      <div className="flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />} onClick={onBack}>
            返回
          </Button>
          <div className="flex gap-1 p-1 rounded-lg bg-dark-800/80 border border-dark-600">
            {reportTypes.map((type) => {
              const Icon = type.icon;
              const isActive = activeType === type.key;
              return (
                <button
                  key={type.key}
                  onClick={() => setActiveType(type.key)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-rail text-white shadow-glow-rail'
                      : 'text-dark-200 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {type.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative">
          <Button
            variant="primary"
            leftIcon={<Download className="w-4 h-4" />}
            rightIcon={<ChevronDown className="w-4 h-4" />}
            onClick={() => setShowExportDropdown(!showExportDropdown)}
          >
            导出报表
          </Button>
          {showExportDropdown && (
            <div className="absolute right-0 top-full mt-2 w-40 rounded-lg bg-dark-800 border border-dark-600 shadow-card z-50 overflow-hidden">
              <button className="w-full flex items-center gap-2 px-4 py-2.5 text-left text-sm text-dark-200 hover:bg-dark-700/50 hover:text-white transition-colors">
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                导出 Excel
              </button>
              <button className="w-full flex items-center gap-2 px-4 py-2.5 text-left text-sm text-dark-200 hover:bg-dark-700/50 hover:text-white transition-colors">
                <FileX className="w-4 h-4 text-rail-400" />
                导出 PDF
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4 flex-shrink-0">
        <div className="p-4 rounded-xl bg-gradient-card border border-dark-600 shadow-card">
          <p className="text-dark-300 text-sm mb-1">累计发送旅客</p>
          <p className="text-2xl font-bold text-white tabular-nums">
            {summaryData.totalPassengers.toLocaleString()}
          </p>
          <p className="text-dark-400 text-xs mt-1">人次</p>
        </div>
        <div className="p-4 rounded-xl bg-gradient-card border border-dark-600 shadow-card">
          <p className="text-dark-300 text-sm mb-1">累计营收</p>
          <p className="text-2xl font-bold text-emerald-400 tabular-nums">
            ¥{summaryData.totalRevenue.toLocaleString()}万
          </p>
          <p className="text-dark-400 text-xs mt-1">人民币</p>
        </div>
        <div className="p-4 rounded-xl bg-gradient-card border border-dark-600 shadow-card">
          <p className="text-dark-300 text-sm mb-1">平均正点率</p>
          <p className="text-2xl font-bold text-cyan-400 tabular-nums">
            {summaryData.avgOnTime}%
          </p>
          <p className="text-dark-400 text-xs mt-1">准点运行</p>
        </div>
        <div className="p-4 rounded-xl bg-gradient-card border border-dark-600 shadow-card">
          <p className="text-dark-300 text-sm mb-1">平均客座率</p>
          <p className="text-2xl font-bold text-amber-400 tabular-nums">
            {summaryData.avgLoadFactor}%
          </p>
          <p className="text-dark-400 text-xs mt-1">运力利用</p>
        </div>
        <div className="p-4 rounded-xl bg-gradient-card border border-dark-600 shadow-card">
          <p className="text-dark-300 text-sm mb-1">投诉总数</p>
          <p className="text-2xl font-bold text-rail-400 tabular-nums">
            {summaryData.totalComplaints}
          </p>
          <p className="text-dark-400 text-xs mt-1">件</p>
        </div>
      </div>

      <Card
        title={
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-cyan-400" />
            <span>报表预览</span>
          </div>
        }
        headerAction={
          <Badge variant="info" dot>
            共 {reportData.length} 条记录
          </Badge>
        }
        className="flex-1 flex flex-col overflow-hidden"
      >
        <div className="flex-1 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>序号</TableHead>
                <TableHead>日期/周期</TableHead>
                <TableHead className="text-right">发送旅客</TableHead>
                <TableHead className="text-right">营收(万元)</TableHead>
                <TableHead className="text-right">开行列车</TableHead>
                <TableHead className="text-right">正点率</TableHead>
                <TableHead className="text-right">客座率</TableHead>
                <TableHead className="text-right">投诉数</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reportData.map((row, index) => (
                <TableRow key={row.id}>
                  <TableCell className="text-dark-300 font-mono">{String(index + 1).padStart(2, '0')}</TableCell>
                  <TableCell className="text-white font-medium">{row.date}</TableCell>
                  <TableCell className="text-right text-white tabular-nums">
                    {row.passengers.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right text-emerald-400 tabular-nums font-medium">
                    {row.revenue.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right text-white tabular-nums">{row.trains}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={row.onTimeRate >= 97 ? 'success' : row.onTimeRate >= 95 ? 'info' : 'warning'}>
                      {row.onTimeRate}%
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 h-1.5 bg-dark-600 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            row.loadFactor >= 90 ? 'bg-emerald-500' : row.loadFactor >= 80 ? 'bg-cyan-500' : 'bg-amber-500'
                          }`}
                          style={{ width: `${row.loadFactor}%` }}
                        />
                      </div>
                      <span className="text-white text-sm tabular-nums w-12 text-right">{row.loadFactor}%</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className={`tabular-nums ${row.complaints > 8 ? 'text-rail-400' : row.complaints > 4 ? 'text-amber-400' : 'text-dark-200'}`}>
                      {row.complaints}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
