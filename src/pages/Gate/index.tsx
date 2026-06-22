import { useState, useEffect, useCallback } from 'react';
import { Users, CheckCircle, XCircle, TrendingUp, QrCode, Activity, AlertTriangle, Clock, Shield, ScanFace, Siren } from 'lucide-react';
import Card from '@/components/ui/Card';
import StatCard from '@/components/ui/StatCard';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';

const API_BASE = 'http://localhost:3001/api/gates';

interface GateRecord {
  id: string;
  name: string;
  trainNo: string;
  gateNo: string;
  result: 'pass' | 'block';
  time: string;
  reason?: string;
}

interface GateItem {
  id: string;
  gateNo: string;
  station: string;
  location: string;
  status: '正常' | '故障' | '维护中';
  todayPassengers: number;
  currentQueue: number;
  lastCheck: string;
}

interface AbnormalRecord {
  id: string;
  type: string;
  passengerName: string;
  idCard: string;
  trainNo: string;
  gateNo: string;
  time: string;
  status: 'pending' | 'processed';
  alertTriggered: boolean;
}

interface CheckResult {
  result: 'pass' | 'block';
  message?: string;
  reason?: string;
  ticket?: {
    id: string;
    trainNo: string;
    fromStation: string;
    toStation: string;
    departureTime: string;
    seatType: string;
    seatNo: string;
    passengerName: string;
    status: string;
  };
  gate?: GateItem;
  abnormalRecord?: AbnormalRecord;
}

interface VerifyForm {
  passengerName: string;
  idCard: string;
  ticketId: string;
  trainNo: string;
  faceMatchScore: number;
  checkType: 'entry' | 'exit';
  gateId: string;
}

const maskName = (name: string) => {
  if (name.length <= 1) return name;
  return name[0] + '*'.repeat(name.length - 1);
};

const mockGateRecords: GateRecord[] = [
  { id: '1', name: '张伟', trainNo: 'G1', gateNo: 'A01', result: 'pass', time: '14:32:15' },
  { id: '2', name: '李娜', trainNo: 'G6', gateNo: 'A02', result: 'pass', time: '14:32:12' },
  { id: '3', name: '王强', trainNo: 'G1', gateNo: 'B01', result: 'block', time: '14:32:08', reason: '车票已退票' },
  { id: '4', name: '刘洋', trainNo: 'G7', gateNo: 'A03', result: 'block', time: '14:32:05', reason: '车票已使用' },
  { id: '5', name: '陈明', trainNo: 'G7890', gateNo: 'B02', result: 'pass', time: '14:32:01' },
  { id: '6', name: '赵静', trainNo: 'D2345', gateNo: 'A01', result: 'pass', time: '14:31:58' },
  { id: '7', name: '孙磊', trainNo: 'G6789', gateNo: 'A04', result: 'block', time: '14:31:55', reason: '人证不符' },
  { id: '8', name: '周芳', trainNo: 'G1122', gateNo: 'B03', result: 'pass', time: '14:31:50' },
];

const simulateNames = ['张伟', '李娜', '王强', '刘洋', '陈明', '赵静', '孙磊', '周芳'];
const simulateTicketIds = ['TK001', 'TK002', 'TK003', 'TK004', '', 'TK999'];
const simulateTrainNos = ['G1', 'G6', 'G7', 'G1234'];

const statusConfig = {
  normal: { label: '正常', variant: 'success' as const, dot: true, pulse: true },
  offline: { label: '离线', variant: 'error' as const, dot: true, pulse: false },
  maintenance: { label: '维护中', variant: 'warning' as const, dot: true, pulse: false },
};

export default function Gate() {
  const [records, setRecords] = useState<GateRecord[]>(mockGateRecords);
  const [abnormalRecords, setAbnormalRecords] = useState<AbnormalRecord[]>([]);
  const [gates, setGates] = useState<GateItem[]>([]);
  const [checkResult, setCheckResult] = useState<CheckResult | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [checking, setChecking] = useState(false);
  const [alertFlash, setAlertFlash] = useState(false);

  const [form, setForm] = useState<VerifyForm>({
    passengerName: '',
    idCard: '',
    ticketId: '',
    trainNo: '',
    faceMatchScore: 85,
    checkType: 'entry',
    gateId: '',
  });

  const totalVerify = 5234;
  const passCount = 5128;
  const blockCount = 106;
  const passRate = ((passCount / totalVerify) * 100).toFixed(1);

  const fetchGates = useCallback(async () => {
    try {
      const res = await fetch(API_BASE);
      const json = await res.json();
      if (json.success) {
        setGates(json.data.gates.filter((g: GateItem) => g.status === '正常'));
      }
    } catch {}
  }, []);

  const fetchAbnormalRecords = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/abnormal/list`);
      const json = await res.json();
      if (json.success) {
        setAbnormalRecords(json.data.records);
      }
    } catch {}
  }, []);

  useEffect(() => {
    fetchGates();
    fetchAbnormalRecords();
  }, [fetchGates, fetchAbnormalRecords]);

  useEffect(() => {
    const timer = setInterval(async () => {
      const name = simulateNames[Math.floor(Math.random() * simulateNames.length)];
      const ticketId = simulateTicketIds[Math.floor(Math.random() * simulateTicketIds.length)];
      const trainNo = simulateTrainNos[Math.floor(Math.random() * simulateTrainNos.length)];
      const onlineGates = gates.length > 0 ? gates : [];
      const gate = onlineGates[Math.floor(Math.random() * onlineGates.length)];

      if (!gate) return;

      let result: 'pass' | 'block' = 'pass';
      let reason: string | undefined;

      if (!ticketId) {
        result = 'block';
        reason = '非法闯入';
      } else if (ticketId === 'TK003') {
        result = 'block';
        reason = '车票已退票';
      } else if (ticketId === 'TK004') {
        result = 'block';
        reason = '车票已使用';
      } else if (ticketId === 'TK999') {
        result = 'block';
        reason = '车票不存在';
      } else if (Math.random() < 0.05) {
        result = 'block';
        reason = '人证不符';
      }

      const newRecord: GateRecord = {
        id: Date.now().toString(),
        name,
        trainNo,
        gateNo: gate.gateNo,
        result,
        time: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
        reason,
      };
      setRecords((prev) => [newRecord, ...prev.slice(0, 19)]);

      if (result === 'block') {
        fetchAbnormalRecords();
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [gates, fetchAbnormalRecords]);

  useEffect(() => {
    if (!checkResult?.abnormalRecord?.alertTriggered) return;
    setAlertFlash(true);
    const timer = setTimeout(() => setAlertFlash(false), 5000);
    return () => clearTimeout(timer);
  }, [checkResult]);

  const handleCheck = async () => {
    if (!form.gateId) return;
    setChecking(true);
    try {
      const res = await fetch(`${API_BASE}/${form.gateId}/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passengerName: form.passengerName,
          idCard: form.idCard,
          ticketId: form.ticketId,
          trainNo: form.trainNo,
          faceMatchScore: form.faceMatchScore,
          checkType: form.checkType,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setCheckResult(json.data);
        setShowResult(true);

        const gate = gates.find((g) => g.id === form.gateId);
        const newRecord: GateRecord = {
          id: Date.now().toString(),
          name: form.passengerName || '未知',
          trainNo: json.data.ticket?.trainNo || form.trainNo || '-',
          gateNo: gate?.gateNo || '-',
          result: json.data.result,
          time: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
          reason: json.data.reason,
        };
        setRecords((prev) => [newRecord, ...prev.slice(0, 19)]);
        fetchAbnormalRecords();
      }
    } catch {
      setCheckResult({ result: 'block', reason: '网络请求失败' });
      setShowResult(true);
    } finally {
      setChecking(false);
    }
  };

  const handleProcessAbnormal = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/abnormal/${id}/process`, { method: 'PUT' });
      const json = await res.json();
      if (json.success) {
        fetchAbnormalRecords();
      }
    } catch {}
  };

  return (
    <div className="h-full flex flex-col gap-4 overflow-hidden">
      {alertFlash && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-rail-500/20 border border-rail-500/50 animate-pulse">
          <Siren className="w-5 h-5 text-rail-400" />
          <span className="text-rail-300 font-bold">声光报警已触发</span>
        </div>
      )}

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

      <Card
        title={
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-cyan-400" />
            <span>手动核验</span>
          </div>
        }
        className="flex-shrink-0"
      >
        <div className="grid grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="text-dark-300 text-xs">旅客姓名</label>
            <input
              type="text"
              value={form.passengerName}
              onChange={(e) => setForm((f) => ({ ...f, passengerName: e.target.value }))}
              placeholder="输入姓名"
              className="w-full h-9 px-3 rounded-lg bg-dark-700 border border-dark-600 text-white text-sm placeholder:text-dark-400 focus:outline-none focus:border-cyan-500/60 transition-colors"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-dark-300 text-xs">身份证号</label>
            <input
              type="text"
              value={form.idCard}
              onChange={(e) => setForm((f) => ({ ...f, idCard: e.target.value }))}
              placeholder="输入身份证号"
              className="w-full h-9 px-3 rounded-lg bg-dark-700 border border-dark-600 text-white text-sm placeholder:text-dark-400 focus:outline-none focus:border-cyan-500/60 transition-colors"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-dark-300 text-xs">票号</label>
            <input
              type="text"
              value={form.ticketId}
              onChange={(e) => setForm((f) => ({ ...f, ticketId: e.target.value }))}
              placeholder="如 TK001"
              className="w-full h-9 px-3 rounded-lg bg-dark-700 border border-dark-600 text-white text-sm placeholder:text-dark-400 focus:outline-none focus:border-cyan-500/60 transition-colors"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-dark-300 text-xs">车次</label>
            <input
              type="text"
              value={form.trainNo}
              onChange={(e) => setForm((f) => ({ ...f, trainNo: e.target.value }))}
              placeholder="如 G1"
              className="w-full h-9 px-3 rounded-lg bg-dark-700 border border-dark-600 text-white text-sm placeholder:text-dark-400 focus:outline-none focus:border-cyan-500/60 transition-colors"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-dark-300 text-xs">
              人脸比对分数：<span className="text-cyan-400 font-mono">{form.faceMatchScore}</span>
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={form.faceMatchScore}
              onChange={(e) => setForm((f) => ({ ...f, faceMatchScore: Number(e.target.value) }))}
              className="w-full h-9 accent-cyan-500"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-dark-300 text-xs">进站/出站</label>
            <div className="flex gap-2 h-9">
              <button
                onClick={() => setForm((f) => ({ ...f, checkType: 'entry' }))}
                className={`flex-1 rounded-lg text-sm font-medium transition-colors ${
                  form.checkType === 'entry'
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50'
                    : 'bg-dark-700 text-dark-300 border border-dark-600 hover:border-dark-500'
                }`}
              >
                进站
              </button>
              <button
                onClick={() => setForm((f) => ({ ...f, checkType: 'exit' }))}
                className={`flex-1 rounded-lg text-sm font-medium transition-colors ${
                  form.checkType === 'exit'
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50'
                    : 'bg-dark-700 text-dark-300 border border-dark-600 hover:border-dark-500'
                }`}
              >
                出站
              </button>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-dark-300 text-xs">选择闸机</label>
            <select
              value={form.gateId}
              onChange={(e) => setForm((f) => ({ ...f, gateId: e.target.value }))}
              className="w-full h-9 px-3 rounded-lg bg-dark-700 border border-dark-600 text-white text-sm focus:outline-none focus:border-cyan-500/60 transition-colors appearance-none"
            >
              <option value="">请选择闸机</option>
              {gates.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.gateNo} - {g.station} {g.location}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5 flex items-end">
            <Button
              variant="primary"
              className="w-full"
              onClick={handleCheck}
              loading={checking}
              disabled={!form.gateId}
              leftIcon={<ScanFace className="w-4 h-4" />}
            >
              执行核验
            </Button>
          </div>
        </div>
      </Card>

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
                    {record.result === 'pass' ? '通过' : record.reason || '拦截'}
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
              {gates.length} 台在线
            </Badge>
          }
          className="flex flex-col overflow-hidden"
        >
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-2 gap-3">
              {gates.map((gate) => (
                <div
                  key={gate.id}
                  className="p-4 rounded-xl border transition-all duration-300 hover:scale-[1.02] bg-gradient-to-br from-dark-700/60 to-dark-800/60 border-cyan-500/30 hover:border-cyan-500/60 hover:shadow-glow-cyan"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-white font-bold text-lg">{gate.gateNo}</span>
                    <Badge variant="success" dot pulse>
                      正常
                    </Badge>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-dark-300">今日核验</span>
                      <span className="text-white font-medium">{gate.todayPassengers}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-dark-300">车站</span>
                      <span className="text-cyan-400 text-xs">{gate.station}</span>
                    </div>
                  </div>
                </div>
              ))}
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
                      <Badge variant={record.type === '非法闯入' ? 'error' : record.alertTriggered ? 'error' : 'warning'}>
                        {record.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-white">{maskName(record.passengerName)}</TableCell>
                    <TableCell className="text-dark-200 text-xs">
                      {record.trainNo} / {record.gateNo}
                    </TableCell>
                    <TableCell className="text-dark-300 font-mono text-xs">
                      {new Date(record.time).toLocaleTimeString('zh-CN', { hour12: false })}
                    </TableCell>
                    <TableCell>
                      <Badge variant={record.status === 'pending' ? 'warning' : 'success'} dot pulse={record.status === 'pending'}>
                        {record.status === 'pending' ? '待处置' : '已处置'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {record.status === 'pending' && (
                        <Button size="sm" variant="secondary" onClick={() => handleProcessAbnormal(record.id)}>
                          处置
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>

      {showResult && checkResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowResult(false)}>
          <div
            className="relative w-full max-w-md rounded-2xl border p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: checkResult.result === 'pass'
                ? 'linear-gradient(135deg, rgba(6,78,59,0.9), rgba(17,24,39,0.95))'
                : 'linear-gradient(135deg, rgba(127,29,29,0.9), rgba(17,24,39,0.95))',
              borderColor: checkResult.result === 'pass' ? 'rgba(16,185,129,0.5)' : 'rgba(239,68,68,0.5)',
            }}
          >
            {checkResult.abnormalRecord?.alertTriggered && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-1.5 rounded-full bg-rail-500/30 border border-rail-500/60 animate-pulse">
                <Siren className="w-4 h-4 text-rail-400" />
                <span className="text-rail-300 text-sm font-bold">声光报警已触发</span>
              </div>
            )}

            <div className="text-center mb-4">
              <div className={`w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center ${
                checkResult.result === 'pass' ? 'bg-emerald-500/20' : 'bg-rail-500/20'
              }`}>
                {checkResult.result === 'pass'
                  ? <CheckCircle className="w-8 h-8 text-emerald-400" />
                  : <XCircle className="w-8 h-8 text-rail-400" />
                }
              </div>
              <h3 className={`text-xl font-bold ${
                checkResult.result === 'pass' ? 'text-emerald-400' : 'text-rail-400'
              }`}>
                {checkResult.result === 'pass' ? '检票通过' : '核验拦截'}
              </h3>
            </div>

            {checkResult.result === 'pass' && checkResult.ticket && (
              <div className="space-y-2 bg-dark-800/60 rounded-xl p-4 border border-dark-600/50">
                <div className="flex justify-between text-sm">
                  <span className="text-dark-300">旅客姓名</span>
                  <span className="text-white">{checkResult.ticket.passengerName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-dark-300">车次</span>
                  <span className="text-cyan-400 font-medium">{checkResult.ticket.trainNo}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-dark-300">区间</span>
                  <span className="text-white">{checkResult.ticket.fromStation} → {checkResult.ticket.toStation}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-dark-300">座位</span>
                  <span className="text-white">{checkResult.ticket.seatType} {checkResult.ticket.seatNo}</span>
                </div>
              </div>
            )}

            {checkResult.result === 'block' && (
              <div className="space-y-2 bg-dark-800/60 rounded-xl p-4 border border-rail-500/30">
                <div className="flex justify-between text-sm">
                  <span className="text-dark-300">拦截原因</span>
                  <span className="text-rail-400 font-medium">{checkResult.reason}</span>
                </div>
                {checkResult.abnormalRecord && (
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-300">异常类型</span>
                    <span className="text-amber-400">{checkResult.abnormalRecord.type}</span>
                  </div>
                )}
                {checkResult.abnormalRecord?.alertTriggered && (
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-300">报警状态</span>
                    <span className="text-rail-400 animate-pulse">已触发声光报警</span>
                  </div>
                )}
              </div>
            )}

            <div className="mt-4 flex justify-center">
              <Button variant="secondary" onClick={() => setShowResult(false)}>
                关闭
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
