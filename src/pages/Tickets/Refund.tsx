import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, X, Train, User, Calendar, AlertTriangle, Check, Clock, ArrowRight, AlertCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { cn } from '@/lib/utils';

interface RefundTicket {
  id: string;
  orderId: string;
  trainNo: string;
  from: string;
  to: string;
  date: string;
  departure: string;
  arrival: string;
  passenger: string;
  idNumber: string;
  seatType: string;
  seatNo: string;
  price: number;
  bookedAt: string;
  status: '待出行' | '已出行' | '已退票' | '已改签';
  canRefund: boolean;
  canChange: boolean;
}

interface TrainOption {
  trainNo: string;
  from: string;
  to: string;
  departure: string;
  arrival: string;
  duration: string;
  seats: { type: string; price: number; available: number }[];
}

const mockTickets: RefundTicket[] = [
  {
    id: '1',
    orderId: 'ORD202606220001',
    trainNo: 'G1234',
    from: '北京南',
    to: '上海虹桥',
    date: '2026-06-25',
    departure: '08:00',
    arrival: '13:28',
    passenger: '张三',
    idNumber: '110101********1234',
    seatType: '二等座',
    seatNo: '03车05A',
    price: 553,
    bookedAt: '2026-06-18 14:23:45',
    status: '待出行',
    canRefund: true,
    canChange: true,
  },
  {
    id: '2',
    orderId: 'ORD202606220002',
    trainNo: 'D305',
    from: '北京南',
    to: '南京南',
    date: '2026-06-25',
    departure: '14:30',
    arrival: '19:12',
    passenger: '李四',
    idNumber: '320101********5678',
    seatType: '一等座',
    seatNo: '01车02C',
    price: 748,
    bookedAt: '2026-06-19 09:15:22',
    status: '待出行',
    canRefund: true,
    canChange: true,
  },
  {
    id: '3',
    orderId: 'ORD202606220003',
    trainNo: 'G101',
    from: '上海虹桥',
    to: '杭州东',
    date: '2026-06-20',
    departure: '09:15',
    arrival: '10:25',
    passenger: '王五',
    idNumber: '330101********9012',
    seatType: '商务座',
    seatNo: '08车01A',
    price: 231,
    bookedAt: '2026-06-15 16:42:11',
    status: '已出行',
    canRefund: false,
    canChange: false,
  },
  {
    id: '4',
    orderId: 'ORD202606220004',
    trainNo: 'C2008',
    from: '天津',
    to: '北京南',
    date: '2026-06-28',
    departure: '10:30',
    arrival: '11:05',
    passenger: '赵六',
    idNumber: '120101********3456',
    seatType: '二等座',
    seatNo: '05车08D',
    price: 54.5,
    bookedAt: '2026-06-20 11:08:33',
    status: '待出行',
    canRefund: true,
    canChange: true,
  },
];

const getRefundRule = (departureDate: string, departureTime?: string) => {
  const now = new Date();
  const timeStr = departureTime || '00:00';
  const departure = new Date(`${departureDate}T${timeStr}:00`);
  const diffHours = (departure.getTime() - now.getTime()) / (1000 * 60 * 60);
  if (diffHours >= 360) return { rate: 0, label: '免费退票', range: '开车前15天（不含）以上' };
  if (diffHours >= 48) return { rate: 0.05, label: '5% 手续费', range: '开车前48小时以上~15天以内' };
  if (diffHours >= 24) return { rate: 0.10, label: '10% 手续费', range: '开车前24小时以上~48小时以内' };
  return { rate: 0.20, label: '20% 手续费', range: '开车前24小时以内' };
};

const availableTrains: TrainOption[] = [
  { trainNo: 'G1236', from: '北京南', to: '上海虹桥', departure: '10:00', arrival: '15:45', duration: '5小时45分', seats: [{ type: '商务座', price: 1748, available: 3 }, { type: '一等座', price: 933, available: 15 }, { type: '二等座', price: 553, available: 86 }] },
  { trainNo: 'G14', from: '北京南', to: '上海虹桥', departure: '11:00', arrival: '16:28', duration: '5小时28分', seats: [{ type: '商务座', price: 1748, available: 1 }, { type: '一等座', price: 933, available: 8 }, { type: '二等座', price: 553, available: 0 }] },
  { trainNo: 'D307', from: '北京南', to: '上海虹桥', departure: '16:00', arrival: '22:30', duration: '6小时30分', seats: [{ type: '一等座', price: 933, available: 22 }, { type: '二等座', price: 553, available: 120 }] },
];

export default function Refund() {
  const [tickets, setTickets] = useState<RefundTicket[]>(mockTickets);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [showChangeModal, setShowChangeModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<RefundTicket | null>(null);
  const [changeDate, setChangeDate] = useState('');
  const [changeTrain, setChangeTrain] = useState('');
  const [changeSeatType, setChangeSeatType] = useState('');
  const [refundLoading, setRefundLoading] = useState(false);
  const [changeLoading, setChangeLoading] = useState(false);
  const [refundSuccess, setRefundSuccess] = useState<string | null>(null);
  const [changeSuccess, setChangeSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (refundSuccess) {
      const timer = setTimeout(() => setRefundSuccess(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [refundSuccess]);

  useEffect(() => {
    if (changeSuccess) {
      const timer = setTimeout(() => setChangeSuccess(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [changeSuccess]);

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      '待出行': 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30',
      '已出行': 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
      '已退票': 'bg-rail-500/15 text-rail-400 border border-rail-500/30',
      '已改签': 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
    };
    return styles[status] || 'bg-dark-600/50 text-dark-200 border border-dark-600';
  };

  const handleRefund = (ticket: RefundTicket) => {
    setSelectedTicket(ticket);
    setShowRefundModal(true);
  };

  const handleChange = (ticket: RefundTicket) => {
    setSelectedTicket(ticket);
    setChangeDate('');
    setChangeTrain('');
    setChangeSeatType('');
    setShowChangeModal(true);
  };

  const confirmRefund = useCallback(async () => {
    if (!selectedTicket) return;
    setRefundLoading(true);

    try {
      const res = await fetch(`http://localhost:3001/api/refund/${selectedTicket.id}`, { method: 'POST' });
      const result = await res.json();

      if (result.success) {
        setTickets((prev) =>
          prev.map((t) =>
            t.id === selectedTicket.id
              ? { ...t, status: '已退票' as const, canRefund: false, canChange: false }
              : t,
          ),
        );
        setRefundSuccess(`退票成功！手续费 ¥${result.data.fee.toFixed(2)}，退款 ¥${result.data.refundAmount.toFixed(2)}`);
        setShowRefundModal(false);
        setSelectedTicket(null);
      } else {
        alert(result.error || '退票失败');
      }
    } catch {
      const rule = getRefundRule(selectedTicket.date, selectedTicket.departure);
      const fee = Math.round(selectedTicket.price * rule.rate * 100) / 100;
      const refundAmount = Math.round((selectedTicket.price - fee) * 100) / 100;
      setTickets((prev) =>
        prev.map((t) =>
          t.id === selectedTicket.id
            ? { ...t, status: '已退票' as const, canRefund: false, canChange: false }
            : t,
        ),
      );
      setRefundSuccess(`退票成功！手续费 ¥${fee.toFixed(2)}，退款 ¥${refundAmount.toFixed(2)}`);
      setShowRefundModal(false);
      setSelectedTicket(null);
    } finally {
      setRefundLoading(false);
    }
  }, [selectedTicket]);

  const selectedChangeTrain = availableTrains.find((t) => t.trainNo === changeTrain);

  const confirmChange = useCallback(async () => {
    if (!selectedTicket || !changeDate || !changeTrain || !changeSeatType) {
      alert('请选择改签日期、车次和席别');
      return;
    }
    setChangeLoading(true);

    try {
      const res = await fetch(`http://localhost:3001/api/change/${selectedTicket.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newTrainNo: changeTrain, newDate: changeDate, newSeatType: changeSeatType }),
      });
      const result = await res.json();

      if (result.success) {
        setTickets((prev) => {
          const updated = prev.map((t) =>
            t.id === selectedTicket.id
              ? { ...t, status: '已改签' as const, canRefund: false, canChange: false }
              : t,
          );
          const newTicket = result.data.changedTicket;
          const changedTicket: RefundTicket = {
            id: newTicket.id,
            orderId: `ORD${Date.now()}`,
            trainNo: newTicket.trainNo,
            from: newTicket.fromStation,
            to: newTicket.toStation,
            date: newTicket.departureDate,
            departure: newTicket.departureTime,
            arrival: newTicket.arrivalTime,
            passenger: selectedTicket.passenger,
            idNumber: selectedTicket.idNumber,
            seatType: newTicket.seatType,
            seatNo: newTicket.seatNo,
            price: newTicket.price,
            bookedAt: new Date().toLocaleString(),
            status: '待出行',
            canRefund: true,
            canChange: true,
          };
          return [changedTicket, ...updated];
        });
        setChangeSuccess(`改签成功！${result.data.priceDiffLabel}`);
        setShowChangeModal(false);
        setSelectedTicket(null);
        setChangeDate('');
        setChangeTrain('');
        setChangeSeatType('');
      } else {
        alert(result.error || '改签失败');
      }
    } catch {
      const newTrainData = availableTrains.find((t) => t.trainNo === changeTrain);
      const newSeatData = newTrainData?.seats.find((s) => s.type === changeSeatType);
      if (!newTrainData || !newSeatData) {
        alert('车次或席别信息不存在');
        setChangeLoading(false);
        return;
      }

      const priceDiff = newSeatData.price - selectedTicket.price;
      const diffLabel = priceDiff > 0 ? `需补差价 ¥${priceDiff.toFixed(2)}` : priceDiff < 0 ? `可退差价 ¥${Math.abs(priceDiff).toFixed(2)}` : '无差价';

      setTickets((prev) => {
        const updated = prev.map((t) =>
          t.id === selectedTicket.id
            ? { ...t, status: '已改签' as const, canRefund: false, canChange: false }
            : t,
        );
        const changedTicket: RefundTicket = {
          id: `TK${Date.now()}`,
          orderId: `ORD${Date.now()}`,
          trainNo: changeTrain,
          from: newTrainData.from,
          to: newTrainData.to,
          date: changeDate,
          departure: newTrainData.departure,
          arrival: newTrainData.arrival,
          passenger: selectedTicket.passenger,
          idNumber: selectedTicket.idNumber,
          seatType: changeSeatType,
          seatNo: `0${Math.floor(Math.random() * 16) + 1}车${String(Math.floor(Math.random() * 15) + 1).padStart(2, '0')}A`,
          price: newSeatData.price,
          bookedAt: new Date().toLocaleString(),
          status: '待出行',
          canRefund: true,
          canChange: true,
        };
        return [changedTicket, ...updated];
      });
      setChangeSuccess(`改签成功！${diffLabel}`);
      setShowChangeModal(false);
      setSelectedTicket(null);
      setChangeDate('');
      setChangeTrain('');
      setChangeSeatType('');
    } finally {
      setChangeLoading(false);
    }
  }, [selectedTicket, changeDate, changeTrain, changeSeatType]);

  const refundRule = selectedTicket ? getRefundRule(selectedTicket.date, selectedTicket.departure) : null;
  const refundFee = selectedTicket && refundRule ? Math.round(selectedTicket.price * refundRule.rate * 100) / 100 : 0;
  const refundAmount = selectedTicket ? Math.round((selectedTicket.price - refundFee) * 100) / 100 : 0;

  const newPrice = selectedChangeTrain?.seats.find((s) => s.type === changeSeatType)?.price ?? 0;
  const priceDiff = selectedTicket ? newPrice - selectedTicket.price : 0;

  return (
    <div className="flex flex-col gap-4">
      {refundSuccess && (
        <div className="flex items-center gap-2 px-4 py-3 bg-emerald-500/15 border border-emerald-500/30 rounded-lg">
          <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span className="text-emerald-300 text-sm">{refundSuccess}</span>
        </div>
      )}
      {changeSuccess && (
        <div className="flex items-center gap-2 px-4 py-3 bg-emerald-500/15 border border-emerald-500/30 rounded-lg">
          <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span className="text-emerald-300 text-sm">{changeSuccess}</span>
        </div>
      )}

      <div className="overflow-auto rounded-lg border border-dark-600">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-dark-700/80">
              <th className="h-11 px-4 text-left font-medium text-cyan-400 border-b border-dark-600">订单信息</th>
              <th className="h-11 px-4 text-left font-medium text-cyan-400 border-b border-dark-600">车次/行程</th>
              <th className="h-11 px-4 text-left font-medium text-cyan-400 border-b border-dark-600">乘车人</th>
              <th className="h-11 px-4 text-left font-medium text-cyan-400 border-b border-dark-600">席别/座位</th>
              <th className="h-11 px-4 text-left font-medium text-cyan-400 border-b border-dark-600">票价</th>
              <th className="h-11 px-4 text-left font-medium text-cyan-400 border-b border-dark-600">购票时间</th>
              <th className="h-11 px-4 text-left font-medium text-cyan-400 border-b border-dark-600">状态</th>
              <th className="h-11 px-4 text-left font-medium text-cyan-400 border-b border-dark-600">操作</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket.id} className="border-b border-dark-600/60 hover:bg-dark-700/30 transition-colors">
                <td className="p-4">
                  <div className="text-white font-medium">{ticket.orderId}</div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <span className="text-rail-400 font-bold">{ticket.trainNo}</span>
                    <Train className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                  <div className="flex items-center gap-1.5 mt-1 text-dark-100 text-xs">
                    <span>{ticket.from}</span>
                    <ArrowRight className="w-3 h-3 text-dark-400" />
                    <span>{ticket.to}</span>
                  </div>
                  <div className="text-dark-400 text-xs mt-0.5">
                    {ticket.date} {ticket.departure} - {ticket.arrival}
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-1.5 text-dark-100">
                    <User className="w-3.5 h-3.5 text-cyan-400" />
                    {ticket.passenger}
                  </div>
                  <div className="text-dark-400 text-xs mt-0.5">{ticket.idNumber}</div>
                </td>
                <td className="p-4">
                  <div className="text-dark-100">{ticket.seatType}</div>
                  <div className="text-dark-400 text-xs mt-0.5">{ticket.seatNo}</div>
                </td>
                <td className="p-4">
                  <span className="text-rail-400 font-bold">¥{ticket.price}</span>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-1.5 text-dark-100 text-xs">
                    <Calendar className="w-3 h-3 text-cyan-400" />
                    {ticket.bookedAt}
                  </div>
                </td>
                <td className="p-4">
                  <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', getStatusBadge(ticket.status))}>
                    {ticket.status}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleRefund(ticket)}
                      disabled={!ticket.canRefund}
                      className={cn(
                        'h-8 px-3 rounded-lg text-xs font-medium transition-all flex items-center gap-1',
                        ticket.canRefund
                          ? 'bg-rail-500/20 text-rail-400 border border-rail-500/40 hover:bg-rail-500/30 hover:border-rail-500/60'
                          : 'bg-dark-700/50 text-dark-500 border border-dark-600 cursor-not-allowed'
                      )}
                    >
                      <RefreshCw className="w-3 h-3" />
                      退票
                    </button>
                    <button
                      onClick={() => handleChange(ticket)}
                      disabled={!ticket.canChange}
                      className={cn(
                        'h-8 px-3 rounded-lg text-xs font-medium transition-all flex items-center gap-1',
                        ticket.canChange
                          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 hover:bg-cyan-500/30 hover:border-cyan-500/60'
                          : 'bg-dark-700/50 text-dark-500 border border-dark-600 cursor-not-allowed'
                      )}
                    >
                      <ArrowRight className="w-3 h-3" />
                      改签
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showRefundModal && selectedTicket && refundRule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/80 backdrop-blur-sm p-4">
          <Card className="w-full max-w-lg max-h-[90vh] overflow-auto">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-white font-semibold text-lg">申请退票</h3>
                <p className="text-dark-300 text-sm mt-1">
                  {selectedTicket.trainNo} {selectedTicket.from} → {selectedTicket.to}
                </p>
              </div>
              <button
                onClick={() => { setShowRefundModal(false); setSelectedTicket(null); }}
                className="w-8 h-8 rounded-lg hover:bg-dark-700/50 flex items-center justify-center text-dark-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-dark-700/40 rounded-lg p-4 border border-dark-600/60">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-dark-400">乘车人：</span>
                    <span className="text-white">{selectedTicket.passenger}</span>
                  </div>
                  <div>
                    <span className="text-dark-400">席别：</span>
                    <span className="text-white">{selectedTicket.seatType}</span>
                  </div>
                  <div>
                    <span className="text-dark-400">座位号：</span>
                    <span className="text-white">{selectedTicket.seatNo}</span>
                  </div>
                  <div>
                    <span className="text-dark-400">原票价：</span>
                    <span className="text-rail-400 font-semibold">¥{selectedTicket.price}</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span className="text-white font-medium text-sm">退票手续费（自动计算）</span>
                </div>
                <div className="p-3 rounded-lg border bg-cyan-500/10 border-cyan-500/40">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-dark-100 text-sm">{refundRule.range}</span>
                    <span className={cn(
                      'text-sm font-medium',
                      refundRule.rate === 0 ? 'text-emerald-400' : 'text-amber-400'
                    )}>
                      {refundRule.label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-dark-400">手续费：¥{refundFee.toFixed(2)}</span>
                    <span className="text-cyan-400">退款：¥{refundAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="bg-amber-500/10 rounded-lg p-3 border border-amber-500/30">
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                  <p className="text-amber-300 text-xs leading-relaxed">
                    退款将在1-7个工作日内原路返回至您的支付账户。节假日顺延。
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-dark-600/80">
                <div>
                  <span className="text-dark-300 text-sm">预计退款：</span>
                  <span className="text-emerald-400 font-bold text-xl ml-1">
                    ¥{refundAmount.toFixed(2)}
                  </span>
                </div>
                <div className="flex gap-3">
                  <Button variant="secondary" onClick={() => { setShowRefundModal(false); setSelectedTicket(null); }}>
                    取消
                  </Button>
                  <Button variant="danger" onClick={confirmRefund} loading={refundLoading}>
                    确认退票
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {showChangeModal && selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/80 backdrop-blur-sm p-4">
          <Card className="w-full max-w-lg max-h-[90vh] overflow-auto">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-white font-semibold text-lg">申请改签</h3>
                <p className="text-dark-300 text-sm mt-1">
                  原车次：{selectedTicket.trainNo} {selectedTicket.date}
                </p>
              </div>
              <button
                onClick={() => { setShowChangeModal(false); setSelectedTicket(null); setChangeDate(''); setChangeTrain(''); setChangeSeatType(''); }}
                className="w-8 h-8 rounded-lg hover:bg-dark-700/50 flex items-center justify-center text-dark-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-dark-700/40 rounded-lg p-3 border border-dark-600/60">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-dark-400">原票价：</span>
                    <span className="text-rail-400 font-semibold">¥{selectedTicket.price}</span>
                  </div>
                  <div>
                    <span className="text-dark-400">原席别：</span>
                    <span className="text-white">{selectedTicket.seatType}</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-dark-300 text-sm mb-2">改签日期</label>
                <input
                  type="date"
                  value={changeDate}
                  onChange={(e) => { setChangeDate(e.target.value); setChangeTrain(''); setChangeSeatType(''); }}
                  min={selectedTicket.date}
                  className="w-full h-10 px-3 bg-dark-700/80 border border-dark-600 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              {changeDate && (
                <div>
                  <label className="block text-dark-300 text-sm mb-2">选择车次</label>
                  <div className="space-y-2">
                    {availableTrains.map((t) => (
                      <label
                        key={t.trainNo}
                        className={cn(
                          'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all',
                          changeTrain === t.trainNo
                            ? 'bg-cyan-500/10 border-cyan-500/40'
                            : 'bg-dark-700/30 border-dark-600 hover:border-dark-500'
                        )}
                      >
                        <input
                          type="radio"
                          name="changeTrain"
                          checked={changeTrain === t.trainNo}
                          onChange={() => { setChangeTrain(t.trainNo); setChangeSeatType(''); }}
                          className="w-4 h-4 text-cyan-500 bg-dark-700 border-dark-600 focus:ring-cyan-500"
                        />
                        <div className="flex-1 flex items-center justify-between">
                          <div>
                            <span className="text-white font-semibold">{t.trainNo}</span>
                            <span className="text-dark-400 text-xs ml-2">{t.duration}</span>
                          </div>
                          <div className="text-dark-100 text-sm">
                            {t.departure} - {t.arrival}
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {changeTrain && selectedChangeTrain && (
                <div>
                  <label className="block text-dark-300 text-sm mb-2">选择席别</label>
                  <div className="space-y-2">
                    {selectedChangeTrain.seats.map((seat) => {
                      const noSeat = seat.available <= 0;
                      return (
                        <label
                          key={seat.type}
                          className={cn(
                            'flex items-center gap-3 p-3 rounded-lg border transition-all',
                            noSeat
                              ? 'bg-dark-800/50 border-dark-700 cursor-not-allowed opacity-60'
                              : changeSeatType === seat.type
                                ? 'bg-cyan-500/10 border-cyan-500/40 cursor-pointer'
                                : 'bg-dark-700/30 border-dark-600 hover:border-dark-500 cursor-pointer'
                          )}
                        >
                          <input
                            type="radio"
                            name="changeSeatType"
                            checked={changeSeatType === seat.type}
                            onChange={() => setChangeSeatType(seat.type)}
                            disabled={noSeat}
                            className="w-4 h-4 text-cyan-500 bg-dark-700 border-dark-600 focus:ring-cyan-500"
                          />
                          <div className="flex-1 flex items-center justify-between">
                            <span className="text-white text-sm">{seat.type}</span>
                            <div className="flex items-center gap-3">
                              <span className="text-rail-400 font-semibold text-sm">¥{seat.price}</span>
                              {noSeat ? (
                                <span className="text-rail-400 text-xs font-medium px-2 py-0.5 rounded bg-rail-500/15 border border-rail-500/30">无票</span>
                              ) : (
                                <span className="text-emerald-400 text-xs">余{seat.available}张</span>
                              )}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {changeSeatType && newPrice > 0 && (
                <div className="bg-dark-700/40 rounded-lg p-3 border border-dark-600/60">
                  <div className="grid grid-cols-3 gap-3 text-sm text-center">
                    <div>
                      <div className="text-dark-400 text-xs mb-1">原票价</div>
                      <div className="text-dark-100 font-semibold">¥{selectedTicket.price}</div>
                    </div>
                    <div>
                      <div className="text-dark-400 text-xs mb-1">新票价</div>
                      <div className="text-white font-semibold">¥{newPrice}</div>
                    </div>
                    <div>
                      <div className="text-dark-400 text-xs mb-1">差额</div>
                      <div className={cn(
                        'font-semibold',
                        priceDiff > 0 ? 'text-amber-400' : priceDiff < 0 ? 'text-emerald-400' : 'text-dark-100'
                      )}>
                        {priceDiff > 0 ? `+¥${priceDiff.toFixed(2)}` : priceDiff < 0 ? `-¥${Math.abs(priceDiff).toFixed(2)}` : '无差价'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-cyan-500/10 rounded-lg p-3 border border-cyan-500/30">
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                  <p className="text-cyan-300 text-xs leading-relaxed">
                    改签只能变更日期、车次和席别，始发站、终到站、乘车人信息不可变更。如新车次票价高于原票价，需补足差价。
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-dark-600/80">
                <Button variant="secondary" onClick={() => { setShowChangeModal(false); setSelectedTicket(null); setChangeDate(''); setChangeTrain(''); setChangeSeatType(''); }}>
                  取消
                </Button>
                <Button onClick={confirmChange} loading={changeLoading} disabled={!changeDate || !changeTrain || !changeSeatType}>
                  确认改签
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
