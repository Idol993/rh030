import { useState } from 'react';
import { Search, Calendar, ArrowRight, User, Users } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

const stations = ['北京南', '上海虹桥', '广州南', '深圳北', '杭州东', '南京南', '武汉', '成都东', '西安北', '郑州东'];

const mockTrains = [
  { no: 'G1', from: '北京南', to: '上海虹桥', departure: '07:00', arrival: '11:29', duration: '4h29m', price: { business: 1748, first: 933, second: 553 }, seats: { business: 5, first: 32, second: 128 } },
  { no: 'G3', from: '北京南', to: '上海虹桥', departure: '08:00', arrival: '12:32', duration: '4h32m', price: { business: 1748, first: 933, second: 553 }, seats: { business: 2, first: 18, second: 86 } },
  { no: 'G5', from: '北京南', to: '上海虹桥', departure: '09:00', arrival: '13:28', duration: '4h28m', price: { business: 1748, first: 933, second: 553 }, seats: { business: 8, first: 45, second: 210 } },
  { no: 'G7', from: '北京南', to: '杭州东', departure: '10:00', arrival: '14:45', duration: '4h45m', price: { business: 1898, first: 1018, second: 607 }, seats: { business: 3, first: 22, second: 95 } },
  { no: 'D301', from: '北京南', to: '南京南', departure: '11:30', arrival: '16:12', duration: '4h42m', price: { business: 0, first: 630, second: 395 }, seats: { business: 0, first: 56, second: 320 } },
];

export default function Booking() {
  const [fromStation, setFromStation] = useState('北京南');
  const [toStation, setToStation] = useState('上海虹桥');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [seatType, setSeatType] = useState('second');
  const [passengerCount, setPassengerCount] = useState(1);
  const [searched, setSearched] = useState(true);

  const seatLabels: Record<string, string> = {
    business: '商务座',
    first: '一等座',
    second: '二等座',
  };

  return (
    <div className="space-y-5">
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
                        <div className="text-dark-400 text-xs">途经 {Math.floor(Math.random() * 5) + 3} 站</div>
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
                          <div className="text-dark-400 text-xs">{label} {count}张</div>
                        </div>
                      );
                    })}
                    <Button size="sm" className="bg-gradient-rail hover:shadow-glow-rail min-w-[80px]">
                      预订
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
