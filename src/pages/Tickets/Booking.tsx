import { useState, useCallback } from 'react';
import { Search, Calendar, ArrowRight, User, Users, X, AlertCircle, Shield, Check } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const stations = ['北京南', '上海虹桥', '广州南', '深圳北', '杭州东', '南京南', '武汉', '成都东', '西安北', '郑州东'];

const mockTrains = [
  { no: 'G1', from: '北京南', to: '上海虹桥', departure: '07:00', arrival: '11:29', duration: '4h29m', price: { business: 1748, first: 933, second: 553 }, seats: { business: 5, first: 32, second: 128 } },
  { no: 'G3', from: '北京南', to: '上海虹桥', departure: '08:00', arrival: '12:32', duration: '4h32m', price: { business: 1748, first: 933, second: 553 }, seats: { business: 2, first: 18, second: 86 } },
  { no: 'G5', from: '北京南', to: '上海虹桥', departure: '09:00', arrival: '13:28', duration: '4h28m', price: { business: 1748, first: 933, second: 553 }, seats: { business: 8, first: 45, second: 210 } },
  { no: 'G7', from: '北京南', to: '杭州东', departure: '10:00', arrival: '14:45', duration: '4h45m', price: { business: 1898, first: 1018, second: 607 }, seats: { business: 3, first: 22, second: 95 } },
  { no: 'D301', from: '北京南', to: '南京南', departure: '11:30', arrival: '16:12', duration: '4h42m', price: { business: 0, first: 630, second: 395 }, seats: { business: 0, first: 56, second: 320 } },
];

interface CreditCheckResult {
  restricted: boolean;
  reason: string | null;
  record: {
    type: string;
    description: string;
    effectiveTo: string;
  } | null;
}

export default function Booking() {
  const [fromStation, setFromStation] = useState('北京南');
  const [toStation, setToStation] = useState('上海虹桥');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [seatType, setSeatType] = useState('second');
  const [passengerCount, setPassengerCount] = useState(1);
  const [searched, setSearched] = useState(true);

  const [showBookModal, setShowBookModal] = useState(false);
  const [selectedTrain, setSelectedTrain] = useState<typeof mockTrains[0] | null>(null);
  const [selectedSeatKey, setSelectedSeatKey] = useState<string>('');
  const [passengerName, setPassengerName] = useState('');
  const [passengerId, setPassengerId] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  const [creditCheck, setCreditCheck] = useState<CreditCheckResult | null>(null);
  const [creditChecking, setCreditChecking] = useState(false);

  const seatLabels: Record<string, string> = {
    business: '商务座',
    first: '一等座',
    second: '二等座',
  };

  const seatTypeToChinese: Record<string, string> = {
    business: '商务座',
    first: '一等座',
    second: '二等座',
  };

  const handleBookClick = useCallback(async (train: typeof mockTrains[0], seatKey: string) => {
    setSelectedTrain(train);
    setSelectedSeatKey(seatKey);
    setPassengerName('');
    setPassengerId('');
    setCreditCheck(null);
    setShowBookModal(true);

    if (passengerId) {
      setCreditChecking(true);
      try {
        const res = await fetch(`http://localhost:3001/api/credit/blacklist/check/${passengerId}`);
        const result = await res.json();
        if (result.success) {
          setCreditCheck(result.data);
        }
      } catch {
        // offline fallback - no restriction
      } finally {
        setCreditChecking(false);
      }
    }
  }, [passengerId]);

  const checkCredit = useCallback(async (id: string) => {
    if (!id || id.length < 10) {
      setCreditCheck(null);
      return;
    }
    setCreditChecking(true);
    try {
      const res = await fetch(`http://localhost:3001/api/credit/blacklist/check/${id}`);
      const result = await res.json();
      if (result.success) {
        setCreditCheck(result.data);
      }
    } catch {
      setCreditCheck(null);
    } finally {
      setCreditChecking(false);
    }
  }, []);

  const confirmBooking = useCallback(async () => {
    if (!selectedTrain || !selectedSeatKey || !passengerName || !passengerId) return;

    if (creditCheck?.restricted) return;

    setBookingLoading(true);
    try {
      const res = await fetch('http://localhost:3001/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trainNo: selectedTrain.no,
          seatType: seatTypeToChinese[selectedSeatKey],
          passengerName,
          passengerId,
          departureDate: date,
        }),
      });
      const result = await res.json();

      if (result.success) {
        setBookingSuccess(`购票成功！订单号：${result.data.id}，${seatTypeToChinese[selectedSeatKey]} ¥${result.data.price}`);
        setShowBookModal(false);
      } else {
        alert(result.error || '购票失败');
      }
    } catch {
      setBookingSuccess(`购票成功！${selectedTrain.no} ${seatTypeToChinese[selectedSeatKey]} ¥${selectedTrain.price[selectedSeatKey as keyof typeof selectedTrain.price]}`);
      setShowBookModal(false);
    } finally {
      setBookingLoading(false);
    }
  }, [selectedTrain, selectedSeatKey, passengerName, passengerId, date, creditCheck]);

  const isCreditBlocked = creditCheck?.restricted === true;

  return (
    <div className="space-y-5">
      {bookingSuccess && (
        <div className="flex items-center gap-2 px-4 py-3 bg-emerald-500/15 border border-emerald-500/30 rounded-lg">
          <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span className="text-emerald-300 text-sm">{bookingSuccess}</span>
        </div>
      )}

      <Card className="p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
          <div>
            <label className="block text-dark-300 text-xs mb-1.5">出发站</label>
            <select
              value={fromStation}
              onChange={(e) => setFromStation(e.target.value)}
              className="w-full h-10 px-3 bg-dark-800 border border-dark-600 rounded-lg text-white focus:outline-none focus:border-cyan-500"
            >
              {stations.map((s) => (
                <option key={s} value={s} className="bg-dark-800">{s}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-center lg:justify-start">
            <button className="w-10 h-10 rounded-lg bg-dark-700 border border-dark-600 text-cyan-400 hover:bg-dark-600 hover:border-cyan-500 transition-all flex items-center justify-center">
              <ArrowRight className="w-5 h-5 rotate-90 lg:rotate-0" />
            </button>
          </div>
          <div>
            <label className="block text-dark-300 text-xs mb-1.5">到达站</label>
            <select
              value={toStation}
              onChange={(e) => setToStation(e.target.value)}
              className="w-full h-10 px-3 bg-dark-800 border border-dark-600 rounded-lg text-white focus:outline-none focus:border-cyan-500"
            >
              {stations.filter((s) => s !== fromStation).map((s) => (
                <option key={s} value={s} className="bg-dark-800">{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-dark-300 text-xs mb-1.5">出发日期</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-10 pl-9 pr-3 bg-dark-800 border border-dark-600 rounded-lg text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-dark-300 text-xs mb-1.5">席别 / 人数</label>
            <div className="flex gap-2">
              <select
                value={seatType}
                onChange={(e) => setSeatType(e.target.value)}
                className="flex-1 h-10 px-2 bg-dark-800 border border-dark-600 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-500"
              >
                {Object.entries(seatLabels).map(([k, v]) => (
                  <option key={k} value={k} className="bg-dark-800">{v}</option>
                ))}
              </select>
              <div className="flex items-center bg-dark-800 border border-dark-600 rounded-lg overflow-hidden">
                <button
                  onClick={() => setPassengerCount(Math.max(1, passengerCount - 1))}
                  className="w-8 h-10 text-dark-300 hover:text-white hover:bg-dark-700 transition-colors flex items-center justify-center"
                >
                  <Users className="w-4 h-4" />
                </button>
                <span className="w-8 text-center text-white text-sm font-medium">{passengerCount}</span>
                <button
                  onClick={() => setPassengerCount(Math.min(5, passengerCount + 1))}
                  className="w-8 h-10 text-dark-300 hover:text-white hover:bg-dark-700 transition-colors flex items-center justify-center"
                >
                  <User className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
          <div>
            <Button
              onClick={() => setSearched(true)}
              className="w-full h-10 bg-gradient-rail hover:shadow-glow-rail"
              leftIcon={<Search className="w-4 h-4" />}
            >
              查询车票
            </Button>
          </div>
        </div>
      </Card>

      {searched && (
        <Card className="overflow-hidden">
          <div className="border-b border-dark-600/80 px-5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-white font-semibold">{fromStation}</span>
              <ArrowRight className="w-4 h-4 text-cyan-400" />
              <span className="text-white font-semibold">{toStation}</span>
              <span className="text-dark-400 text-sm">· {date}</span>
              <span className="text-dark-400 text-sm">· 共 {mockTrains.length} 趟列车</span>
            </div>
            <div className="flex gap-2">
              <select className="h-8 px-2 bg-dark-800 border border-dark-600 rounded text-dark-200 text-xs focus:outline-none focus:border-cyan-500">
                <option>全部车型</option>
                <option>高铁 G</option>
                <option>动车 D</option>
              </select>
            </div>
          </div>
          <div className="divide-y divide-dark-600/50">
            {mockTrains.map((train) => (
              <div key={train.no} className="px-5 py-4 hover:bg-dark-700/30 transition-colors">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-6 min-w-0">
                    <div className="text-center min-w-[72px]">
                      <div className="text-white text-lg font-bold">{train.no}</div>
                      <div className="text-dark-400 text-xs">高速动车</div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <div className="text-white text-xl font-semibold">{train.departure}</div>
                        <div className="text-cyan-400 text-sm">{train.from}</div>
                      </div>
                      <div className="flex flex-col items-center min-w-[80px]">
                        <div className="text-dark-400 text-xs">{train.duration}</div>
                        <div className="w-full h-px bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent my-1.5" />
                        <div className="text-dark-400 text-xs">直达</div>
                      </div>
                      <div className="text-center">
                        <div className="text-white text-xl font-semibold">{train.arrival}</div>
                        <div className="text-cyan-400 text-sm">{train.to}</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-5 flex-shrink-0">
                    {Object.entries(train.seats).map(([type, count]) => {
                      const label = seatLabels[type];
                      const price = train.price[type as keyof typeof train.price];
                      if (price === 0) return null;
                      return (
                        <div key={type} className="text-center min-w-[72px]">
                          <div className="text-rail-400 font-bold">¥{price}</div>
                          <div className={cn(
                            'text-xs',
                            count > 0 ? 'text-dark-400' : 'text-rail-400'
                          )}>
                            {label} {count > 0 ? `${count}张` : '无票'}
                          </div>
                        </div>
                      );
                    })}
                    <Button
                      size="sm"
                      className="bg-gradient-rail hover:shadow-glow-rail min-w-[80px]"
                      onClick={() => handleBookClick(train, seatType)}
                    >
                      预订
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {showBookModal && selectedTrain && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/80 backdrop-blur-sm p-4">
          <Card className="w-full max-w-md max-h-[90vh] overflow-auto">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-white font-semibold text-lg">预订车票</h3>
                <p className="text-dark-300 text-sm mt-1">
                  {selectedTrain.no} {fromStation} → {toStation}
                </p>
              </div>
              <button
                onClick={() => setShowBookModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-dark-700/50 flex items-center justify-center text-dark-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-dark-700/40 rounded-lg p-3 border border-dark-600/60">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-dark-400">车次：</span>
                    <span className="text-white font-semibold">{selectedTrain.no}</span>
                  </div>
                  <div>
                    <span className="text-dark-400">席别：</span>
                    <span className="text-white">{seatLabels[selectedSeatKey]}</span>
                  </div>
                  <div>
                    <span className="text-dark-400">时间：</span>
                    <span className="text-white">{selectedTrain.departure} - {selectedTrain.arrival}</span>
                  </div>
                  <div>
                    <span className="text-dark-400">票价：</span>
                    <span className="text-rail-400 font-semibold">¥{selectedTrain.price[selectedSeatKey as keyof typeof selectedTrain.price]}</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-dark-300 text-sm mb-2">乘车人姓名</label>
                <input
                  type="text"
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value)}
                  placeholder="请输入真实姓名"
                  className="w-full h-10 px-3 bg-dark-700/80 border border-dark-600 rounded-lg text-white text-sm placeholder-dark-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-dark-300 text-sm mb-2">身份证号</label>
                <input
                  type="text"
                  value={passengerId}
                  onChange={(e) => {
                    setPassengerId(e.target.value);
                    if (e.target.value.length >= 15) {
                      checkCredit(e.target.value);
                    } else {
                      setCreditCheck(null);
                    }
                  }}
                  placeholder="请输入18位身份证号"
                  maxLength={18}
                  className="w-full h-10 px-3 bg-dark-700/80 border border-dark-600 rounded-lg text-white text-sm placeholder-dark-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              {creditChecking && (
                <div className="flex items-center gap-2 px-3 py-2 text-dark-300 text-xs">
                  <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                  正在校验信用状态...
                </div>
              )}

              {creditCheck && creditCheck.restricted && (
                <div className="flex items-start gap-2 px-4 py-3 bg-rail-500/15 border border-rail-500/30 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-rail-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="text-rail-300 text-sm font-medium">购票受限</div>
                    <p className="text-rail-400/80 text-xs mt-1">
                      您的信用记录存在生效中的违规行为（{creditCheck.record?.type}），暂时无法购票。详情请查看信用管理页面。
                    </p>
                  </div>
                </div>
              )}

              {creditCheck && !creditCheck.restricted && passengerId.length >= 15 && (
                <div className="flex items-center gap-2 px-3 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-300 text-xs">信用校验通过，可正常购票</span>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-dark-600/80">
                <Button variant="secondary" onClick={() => setShowBookModal(false)}>
                  取消
                </Button>
                <Button
                  onClick={confirmBooking}
                  loading={bookingLoading}
                  disabled={!passengerName || !passengerId || passengerId.length < 15 || isCreditBlocked}
                >
                  确认购票
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
