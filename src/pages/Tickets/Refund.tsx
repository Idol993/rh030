import { useState } from 'react';
import { RefreshCw, X, Train, User, Calendar, AlertTriangle, Check, Clock, ArrowRight } from 'lucide-react';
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

const refundRules = [
  { range: '开车前15天（不含）以上', rate: 0, label: '免费退票' },
  { range: '开车前48小时以上~15天以内', rate: 0.05, label: '5% 手续费' },
  { range: '开车前24小时以上~48小时以内', rate: 0.10, label: '10% 手续费' },
  { range: '开车前24小时以内', rate: 0.20, label: '20% 手续费' },
];

export default function Refund() {
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [showChangeModal, setShowChangeModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<RefundTicket | null>(null);
  const [refundRuleIndex, setRefundRuleIndex] = useState(1);
  const [changeDate, setChangeDate] = useState('');
  const [changeTrain, setChangeTrain] = useState('');

  const availableTrains = [
    { trainNo: 'G1236', departure: '10:00', arrival: '15:45', duration: '5小时45分' },
    { trainNo: 'G14', departure: '11:00', arrival: '16:28', duration: '5小时28分' },
    { trainNo: 'D307', departure: '16:00', arrival: '22:30', duration: '6小时30分' },
  ];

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
    setShowChangeModal(true);
  };

  const confirmRefund = () => {
    const rule = refundRules[refundRuleIndex];
    const fee = Math.round((selectedTicket?.price || 0) * rule.rate * 100) / 100;
    const refundAmount = Math.round(((selectedTicket?.price || 0) - fee) * 100) / 100;
    alert(`退票成功！\n退票手续费：¥${fee.toFixed(2)}\n退款金额：¥${refundAmount.toFixed(2)}\n退款将在1-7个工作日内原路返回。`);
    setShowRefundModal(false);
    setSelectedTicket(null);
  };

  const confirmChange = () => {
    if (!changeDate || !changeTrain) {
      alert('请选择改签日期和车次');
      return;
    }
    alert(`改签成功！\n新车次：${changeTrain}\n日期：${changeDate}\n差价将在支付时结算。`);
    setShowChangeModal(false);
    setSelectedTicket(null);
    setChangeDate('');
    setChangeTrain('');
  };

  return (
    <div className="flex flex-col gap-4">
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
            {mockTickets.map((ticket) => (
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

      {showRefundModal && selectedTicket && (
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
                  <span className="text-white font-medium text-sm">退票手续费规则</span>
                </div>
                <div className="space-y-2">
                  {refundRules.map((rule, index) => {
                    const fee = Math.round(selectedTicket.price * rule.rate * 100) / 100;
                    const refund = Math.round((selectedTicket.price - fee) * 100) / 100;
                    return (
                      <label
                        key={index}
                        className={cn(
                          'flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all',
                          refundRuleIndex === index
                            ? 'bg-cyan-500/10 border-cyan-500/40'
                            : 'bg-dark-700/30 border-dark-600 hover:border-dark-500'
                        )}
                      >
                        <input
                          type="radio"
                          name="refundRule"
                          checked={refundRuleIndex === index}
                          onChange={() => setRefundRuleIndex(index)}
                          className="mt-0.5 w-4 h-4 text-cyan-500 bg-dark-700 border-dark-600 focus:ring-cyan-500"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-dark-100 text-sm">{rule.range}</span>
                            <span className={cn(
                              'text-sm font-medium',
                              rule.rate === 0 ? 'text-emerald-400' : 'text-amber-400'
                            )}>
                              {rule.label}
                            </span>
                          </div>
                          <div className="flex items-center justify-between mt-1 text-xs">
                            <span className="text-dark-400">手续费：¥{fee.toFixed(2)}</span>
                            <span className="text-cyan-400">退款：¥{refund.toFixed(2)}</span>
                          </div>
                        </div>
                      </label>
                    );
                  })}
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
                    ¥{Math.round((selectedTicket.price - selectedTicket.price * refundRules[refundRuleIndex].rate) * 100) / 100}
                  </span>
                </div>
                <div className="flex gap-3">
                  <Button variant="secondary" onClick={() => { setShowRefundModal(false); setSelectedTicket(null); }}>
                    取消
                  </Button>
                  <Button variant="danger" onClick={confirmRefund}>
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
                onClick={() => { setShowChangeModal(false); setSelectedTicket(null); setChangeDate(''); setChangeTrain(''); }}
                className="w-8 h-8 rounded-lg hover:bg-dark-700/50 flex items-center justify-center text-dark-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-dark-300 text-sm mb-2">改签日期</label>
                <input
                  type="date"
                  value={changeDate}
                  onChange={(e) => setChangeDate(e.target.value)}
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
                          onChange={() => setChangeTrain(t.trainNo)}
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

              <div className="bg-cyan-500/10 rounded-lg p-3 border border-cyan-500/30">
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                  <p className="text-cyan-300 text-xs leading-relaxed">
                    改签只能变更日期和车次，始发站、终到站、乘车人信息不可变更。如新车次票价高于原票价，需补足差价。
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-dark-600/80">
                <Button variant="secondary" onClick={() => { setShowChangeModal(false); setSelectedTicket(null); setChangeDate(''); setChangeTrain(''); }}>
                  取消
                </Button>
                <Button onClick={confirmChange}>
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
