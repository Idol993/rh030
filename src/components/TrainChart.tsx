import { useState, useMemo } from 'react';
import { Train, Clock, Info, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Station {
  name: string;
  distance: number;
}

interface TrainSchedule {
  trainNo: string;
  color: string;
  stops: { station: string; arrival: string | null; departure: string | null }[];
}

const stations: Station[] = [
  { name: '北京南', distance: 0 },
  { name: '廊坊', distance: 60 },
  { name: '天津南', distance: 122 },
  { name: '沧州西', distance: 219 },
  { name: '德州东', distance: 327 },
  { name: '济南西', distance: 406 },
  { name: '泰安', distance: 465 },
  { name: '曲阜东', distance: 535 },
  { name: '徐州东', distance: 692 },
  { name: '南京南', distance: 1023 },
  { name: '镇江', distance: 1088 },
  { name: '苏州北', distance: 1237 },
  { name: '上海虹桥', distance: 1318 },
];

const trainSchedules: TrainSchedule[] = [
  {
    trainNo: 'G1',
    color: '#dc2626',
    stops: [
      { station: '北京南', arrival: null, departure: '07:00' },
      { station: '济南西', arrival: '08:32', departure: '08:34' },
      { station: '徐州东', arrival: '09:47', departure: '09:49' },
      { station: '南京南', arrival: '10:49', departure: '10:51' },
      { station: '上海虹桥', arrival: '11:29', departure: null },
    ],
  },
  {
    trainNo: 'G13',
    color: '#06b6d4',
    stops: [
      { station: '北京南', arrival: null, departure: '10:00' },
      { station: '天津南', arrival: '10:31', departure: '10:33' },
      { station: '济南西', arrival: '11:32', departure: '11:34' },
      { station: '徐州东', arrival: '12:47', departure: '12:49' },
      { station: '南京南', arrival: '14:01', departure: '14:03' },
      { station: '苏州北', arrival: '14:48', departure: '14:50' },
      { station: '上海虹桥', arrival: '15:23', departure: null },
    ],
  },
  {
    trainNo: 'D301',
    color: '#10b981',
    stops: [
      { station: '北京南', arrival: null, departure: '12:30' },
      { station: '沧州西', arrival: '13:22', departure: '13:24' },
      { station: '德州东', arrival: '13:56', departure: '13:58' },
      { station: '济南西', arrival: '14:24', departure: '14:27' },
      { station: '泰安', arrival: '14:45', departure: '14:47' },
      { station: '曲阜东', arrival: '15:10', departure: '15:12' },
      { station: '徐州东', arrival: '16:02', departure: '16:04' },
      { station: '南京南', arrival: '17:40', departure: '17:42' },
      { station: '镇江', arrival: '18:00', departure: '18:02' },
      { station: '苏州北', arrival: '18:48', departure: '18:50' },
      { station: '上海虹桥', arrival: '19:20', departure: null },
    ],
  },
  {
    trainNo: 'G102',
    color: '#f59e0b',
    stops: [
      { station: '上海虹桥', arrival: null, departure: '06:39' },
      { station: '苏州北', arrival: '07:02', departure: '07:04' },
      { station: '南京南', arrival: '07:51', departure: '07:53' },
      { station: '徐州东', arrival: '09:07', departure: '09:09' },
      { station: '济南西', arrival: '10:22', departure: '10:24' },
      { station: '北京南', arrival: '11:58', departure: null },
    ],
  },
  {
    trainNo: 'G21',
    color: '#8b5cf6',
    stops: [
      { station: '北京南', arrival: null, departure: '18:00' },
      { station: '济南西', arrival: '19:32', departure: '19:34' },
      { station: '徐州东', arrival: '20:47', departure: '20:49' },
      { station: '南京南', arrival: '21:49', departure: '21:51' },
      { station: '上海虹桥', arrival: '22:29', departure: null },
    ],
  },
];

const timeToMinutes = (time: string | null): number => {
  if (!time) return -1;
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

const START_TIME = 6 * 60;
const END_TIME = 24 * 60;
const TIME_RANGE = END_TIME - START_TIME;

export default function TrainChart() {
  const [hoveredTrain, setHoveredTrain] = useState<string | null>(null);
  const [selectedTrain, setSelectedTrain] = useState<string | null>(null);

  const chartWidth = 1000;
  const chartHeight = stations.length * 44 + 60;
  const timeAxisHeight = 30;
  const stationAxisWidth = 90;

  const timeTicks = useMemo(() => {
    const ticks = [];
    for (let t = START_TIME; t <= END_TIME; t += 60) {
      ticks.push(t);
    }
    return ticks;
  }, []);

  const timeToX = (minutes: number) => {
    return stationAxisWidth + ((minutes - START_TIME) / TIME_RANGE) * (chartWidth - stationAxisWidth);
  };

  const stationToY = (stationName: string) => {
    const idx = stations.findIndex((s) => s.name === stationName);
    return timeAxisHeight + idx * 44 + 22;
  };

  const renderTrainLine = (train: TrainSchedule) => {
    const points: { x: number; y: number; time: string; station: string }[] = [];

    train.stops.forEach((stop) => {
      if (stop.arrival) {
        points.push({
          x: timeToX(timeToMinutes(stop.arrival)),
          y: stationToY(stop.station),
          time: stop.arrival,
          station: stop.station,
        });
      }
      if (stop.departure) {
        points.push({
          x: timeToX(timeToMinutes(stop.departure)),
          y: stationToY(stop.station),
          time: stop.departure,
          station: stop.station,
        });
      }
    });

    const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const isHighlighted = hoveredTrain === train.trainNo || selectedTrain === train.trainNo;
    const isDimmed = (hoveredTrain || selectedTrain) && !isHighlighted;

    return (
      <g
        key={train.trainNo}
        onMouseEnter={() => setHoveredTrain(train.trainNo)}
        onMouseLeave={() => setHoveredTrain(null)}
        onClick={() => setSelectedTrain(selectedTrain === train.trainNo ? null : train.trainNo)}
        className="cursor-pointer"
        style={{ opacity: isDimmed ? 0.2 : 1, transition: 'opacity 0.2s' }}
      >
        <path
          d={pathD}
          fill="none"
          stroke={train.color}
          strokeWidth={isHighlighted ? 3.5 : 2}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: isHighlighted ? `drop-shadow(0 0 6px ${train.color})` : 'none', transition: 'all 0.2s' }}
        />
        {train.stops.filter((s) => s.arrival || s.departure).map((stop, i) => {
          const time = stop.departure || stop.arrival!;
          const x = timeToX(timeToMinutes(time));
          const y = stationToY(stop.station);
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={isHighlighted ? 5 : 3.5}
              fill={train.color}
              stroke="#04131f"
              strokeWidth={2}
            />
          );
        })}
        {isHighlighted && points.length > 0 && (
          <g>
            <rect
              x={points[points.length - 1].x + 8}
              y={points[points.length - 1].y - 12}
              width="52"
              height="24"
              rx="4"
              fill={train.color}
              fillOpacity="0.9"
            />
            <text
              x={points[points.length - 1].x + 34}
              y={points[points.length - 1].y + 4}
              textAnchor="middle"
              fill="white"
              fontSize="11"
              fontWeight="600"
            >
              {train.trainNo}
            </text>
          </g>
        )}
      </g>
    );
  };

  const selectedTrainData = trainSchedules.find((t) => t.trainNo === selectedTrain);

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-cyan-700 flex items-center justify-center shadow-glow-cyan">
            <Clock className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold">京沪高铁列车运行图</h3>
            <p className="text-dark-400 text-xs">2026年06月22日 · 实时运行数据</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {trainSchedules.map((train) => (
            <div
              key={train.trainNo}
              onClick={() => setSelectedTrain(selectedTrain === train.trainNo ? null : train.trainNo)}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer transition-all',
                selectedTrain === train.trainNo
                  ? 'bg-dark-700/80 border border-dark-500'
                  : 'hover:bg-dark-700/50'
              )}
            >
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: train.color }} />
              <span className="text-dark-100 text-sm font-medium">{train.trainNo}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-card border border-dark-600 rounded-xl p-4 overflow-auto">
        <svg
          width={chartWidth}
          height={chartHeight}
          className="min-w-full"
        >
          <defs>
            <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.1" />
              <stop offset="50%" stopColor="#06b6d4" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.1" />
            </linearGradient>
          </defs>

          {timeTicks.map((t, i) => {
            const x = timeToX(t);
            const hours = Math.floor(t / 60);
            const mins = t % 60;
            return (
              <g key={i}>
                <line
                  x1={x}
                  y1={timeAxisHeight}
                  x2={x}
                  y2={chartHeight - 10}
                  stroke="#0a2540"
                  strokeWidth={1}
                  strokeDasharray={i % 2 === 0 ? '0' : '4 4'}
                />
                <text
                  x={x}
                  y={timeAxisHeight - 8}
                  textAnchor="middle"
                  fill="#4d79b7"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {`${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`}
                </text>
              </g>
            );
          })}

          {stations.map((station, i) => {
            const y = timeAxisHeight + i * 44 + 22;
            return (
              <g key={station.name}>
                <line
                  x1={stationAxisWidth}
                  y1={y}
                  x2={chartWidth}
                  y2={y}
                  stroke="#0a2540"
                  strokeWidth={1}
                />
                <rect
                  x={0}
                  y={y - 16}
                  width={stationAxisWidth - 10}
                  height={32}
                  rx="4"
                  fill="rgba(10, 37, 64, 0.6)"
                />
                <text
                  x={stationAxisWidth - 16}
                  y={y + 4}
                  textAnchor="end"
                  fill="#b3c6e0"
                  fontSize="12"
                  fontWeight="500"
                >
                  {station.name}
                </text>
              </g>
            );
          })}

          {trainSchedules.map(renderTrainLine)}
        </svg>
      </div>

      {selectedTrainData && (
        <div className="bg-gradient-card border border-dark-600 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: selectedTrainData.color + '30', border: `1px solid ${selectedTrainData.color}60` }}>
                <Train className="w-5 h-5" style={{ color: selectedTrainData.color }} />
              </div>
              <div>
                <h4 className="text-white font-bold text-lg">{selectedTrainData.trainNo}次列车</h4>
                <p className="text-dark-400 text-xs">
                  {selectedTrainData.stops[0].station} → {selectedTrainData.stops[selectedTrainData.stops.length - 1].station}
                </p>
              </div>
            </div>
            <button
              onClick={() => setSelectedTrain(null)}
              className="text-dark-400 hover:text-white text-sm"
            >
              关闭详情
            </button>
          </div>

          <div className="overflow-auto rounded-lg border border-dark-600">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-dark-700/80">
                  <th className="h-9 px-3 text-left font-medium text-cyan-400 border-b border-dark-600">站序</th>
                  <th className="h-9 px-3 text-left font-medium text-cyan-400 border-b border-dark-600">车站</th>
                  <th className="h-9 px-3 text-left font-medium text-cyan-400 border-b border-dark-600">到达时间</th>
                  <th className="h-9 px-3 text-left font-medium text-cyan-400 border-b border-dark-600">发车时间</th>
                  <th className="h-9 px-3 text-left font-medium text-cyan-400 border-b border-dark-600">停留</th>
                  <th className="h-9 px-3 text-left font-medium text-cyan-400 border-b border-dark-600">里程</th>
                </tr>
              </thead>
              <tbody>
                {selectedTrainData.stops.map((stop, i) => {
                  const station = stations.find((s) => s.name === stop.station)!;
                  const arrivalMins = stop.arrival ? timeToMinutes(stop.arrival) : null;
                  const departureMins = stop.departure ? timeToMinutes(stop.departure) : null;
                  const stay = arrivalMins !== null && departureMins !== null ? departureMins - arrivalMins : 0;
                  return (
                    <tr key={i} className="border-b border-dark-600/60 hover:bg-dark-700/30 transition-colors">
                      <td className="p-3 text-dark-400 font-mono">{(i + 1).toString().padStart(2, '0')}</td>
                      <td className="p-3 text-white font-medium">
                        <div className="flex items-center gap-1.5">
                          {i === 0 && <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-400">始发</span>}
                          {i === selectedTrainData.stops.length - 1 && <span className="text-[10px] px-1.5 py-0.5 rounded bg-rail-500/20 text-rail-400">终到</span>}
                          {stop.station}
                        </div>
                      </td>
                      <td className="p-3 text-dark-100 font-mono tabular-nums">
                        {stop.arrival || <span className="text-dark-500">--:--</span>}
                      </td>
                      <td className="p-3 text-dark-100 font-mono tabular-nums">
                        {stop.departure || <span className="text-dark-500">--:--</span>}
                      </td>
                      <td className="p-3 text-dark-300">
                        {stay > 0 ? `${stay}分` : i === 0 || i === selectedTrainData.stops.length - 1 ? '--' : '通过'}
                      </td>
                      <td className="p-3 text-dark-300 font-mono tabular-nums">{station.distance} km</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!selectedTrainData && (
        <div className="bg-dark-700/30 border border-dark-600/60 rounded-lg p-3 flex items-center gap-2">
          <Info className="w-4 h-4 text-cyan-400 flex-shrink-0" />
          <span className="text-dark-300 text-sm">
            点击列车线条或图例查看详细时刻表 · 当前显示
            <span className="text-cyan-400 font-medium mx-1">{trainSchedules.length}</span>
            趟列车运行轨迹
            <ChevronRight className="w-3.5 h-3.5 inline text-dark-400" />
          </span>
        </div>
      )}
    </div>
  );
}
