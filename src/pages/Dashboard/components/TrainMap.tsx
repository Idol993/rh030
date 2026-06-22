import { useState, useEffect } from 'react';
import { X, MapPin, Train, Clock, AlertTriangle, Ban } from 'lucide-react';
import Card from '@/components/ui/Card';
import { stations } from '@/data/stations';

type TrainStatus = 'running' | 'delayed' | 'fault' | 'stopped';

interface MapTrain {
  id: string;
  trainNumber: string;
  lat: number;
  lng: number;
  status: TrainStatus;
  speed: number;
  currentStation: string;
  nextStation: string;
  delayMinutes?: number;
}

const statusConfig: Record<TrainStatus, { color: string; label: string; icon: typeof Train }> = {
  running: { color: '#10b981', label: '正常运行', icon: Train },
  delayed: { color: '#f59e0b', label: '晚点', icon: Clock },
  fault: { color: '#ef4444', label: '故障', icon: AlertTriangle },
  stopped: { color: '#a855f7', label: '停运', icon: Ban },
};

const generateMockTrains = (): MapTrain[] => {
  const statuses: TrainStatus[] = ['running', 'running', 'running', 'running', 'delayed', 'fault', 'stopped'];
  const trains: MapTrain[] = [];

  for (let i = 0; i < 50; i++) {
    const fromStation = stations[Math.floor(Math.random() * stations.length)];
    const toStation = stations[Math.floor(Math.random() * stations.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const progress = Math.random();

    trains.push({
      id: `train-${i + 1}`,
      trainNumber: `${['G', 'D', 'C'][Math.floor(Math.random() * 3)]}${Math.floor(Math.random() * 9000) + 1000}`,
      lat: fromStation.lat + (toStation.lat - fromStation.lat) * progress,
      lng: fromStation.lng + (toStation.lng - fromStation.lng) * progress,
      status,
      speed: status === 'running' ? Math.floor(Math.random() * 100) + 250 : 0,
      currentStation: fromStation.name,
      nextStation: toStation.name,
      delayMinutes: status === 'delayed' ? Math.floor(Math.random() * 45) + 5 : undefined,
    });
  }

  return trains;
};

const lngToX = (lng: number, width: number) => {
  const minLng = 73;
  const maxLng = 135;
  return ((lng - minLng) / (maxLng - minLng)) * width;
};

const latToY = (lat: number, height: number) => {
  const minLat = 18;
  const maxLat = 54;
  return height - ((lat - minLat) / (maxLat - minLat)) * height;
};

export default function TrainMap() {
  const [trains, setTrains] = useState<MapTrain[]>([]);
  const [selectedTrain, setSelectedTrain] = useState<MapTrain | null>(null);

  useEffect(() => {
    setTrains(generateMockTrains());
    const timer = setInterval(() => {
      setTrains(generateMockTrains());
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const stats = {
    running: trains.filter((t) => t.status === 'running').length,
    delayed: trains.filter((t) => t.status === 'delayed').length,
    fault: trains.filter((t) => t.status === 'fault').length,
    stopped: trains.filter((t) => t.status === 'stopped').length,
  };

  return (
    <Card
      title={
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-cyan-400" />
          <span>全国铁路运行态势</span>
        </div>
      }
      headerAction={
        <div className="flex items-center gap-4">
          {(Object.keys(statusConfig) as TrainStatus[]).map((status) => (
            <div key={status} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: statusConfig[status].color }} />
              <span className="text-dark-300 text-xs">{statusConfig[status].label}</span>
              <span className="text-white text-xs font-mono font-bold">{stats[status]}</span>
            </div>
          ))}
        </div>
      }
      className="h-full"
    >
      <div className="relative h-full min-h-[300px]">
        <svg viewBox="0 0 800 500" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <defs>
            <radialGradient id="mapBg" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0a2540" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#04131f" stopOpacity="0.3" />
            </radialGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            {Object.entries(statusConfig).map(([status, config]) => (
              <radialGradient key={status} id={`pulse-${status}`}>
                <stop offset="0%" stopColor={config.color} stopOpacity="0.8" />
                <stop offset="100%" stopColor={config.color} stopOpacity="0" />
              </radialGradient>
            ))}
          </defs>

          <rect x="0" y="0" width="800" height="500" fill="url(#mapBg)" rx="8" />

          <g stroke="#1e3a5f" strokeWidth="0.5" fill="none" opacity="0.3">
            {Array.from({ length: 10 }).map((_, i) => (
              <line key={`h-${i}`} x1="0" y1={(i + 1) * 50} x2="800" y2={(i + 1) * 50} />
            ))}
            {Array.from({ length: 16 }).map((_, i) => (
              <line key={`v-${i}`} x1={(i + 1) * 50} y1="0" x2={(i + 1) * 50} y2="500" />
            ))}
          </g>

          <path
            d="M120,180 L180,140 L280,120 L380,100 L480,110 L580,140 L680,180 L720,240 L700,320 L620,380 L520,420 L400,430 L280,400 L180,350 L100,280 Z"
            fill="rgba(6, 182, 212, 0.08)"
            stroke="#06b6d4"
            strokeWidth="1.5"
            opacity="0.6"
          />
          <path
            d="M150,200 L200,170 L300,150 L400,135 L500,145 L600,175 L670,220 L680,290 L600,350 L500,380 L380,390 L260,360 L170,310 L130,250 Z"
            fill="rgba(6, 182, 212, 0.04)"
            stroke="#06b6d4"
            strokeWidth="0.8"
            opacity="0.4"
            strokeDasharray="4 4"
          />

          <g stroke="#06b6d4" strokeWidth="0.6" fill="none" opacity="0.25">
            {stations.slice(0, 20).map((station, i) => {
              const nextStation = stations[(i + 3) % stations.length];
              return (
                <line
                  key={`route-${i}`}
                  x1={lngToX(station.lng, 800)}
                  y1={latToY(station.lat, 500)}
                  x2={lngToX(nextStation.lng, 800)}
                  y2={latToY(nextStation.lat, 500)}
                  strokeDasharray="3 3"
                />
              );
            })}
          </g>

          {stations.map((station) => {
            const x = lngToX(station.lng, 800);
            const y = latToY(station.lat, 500);
            const isMajor = station.level === '特等站';
            return (
              <g key={station.code}>
                <circle
                  cx={x}
                  cy={y}
                  r={isMajor ? 5 : 3}
                  fill="#06b6d4"
                  opacity="0.9"
                  filter="url(#glow)"
                />
                <circle cx={x} cy={y} r={isMajor ? 9 : 6} fill="#06b6d4" opacity="0.15" />
                {isMajor && (
                  <text
                    x={x + 8}
                    y={y + 4}
                    fill="#9BB3D1"
                    fontSize="10"
                    fontFamily="sans-serif"
                  >
                    {station.name}
                  </text>
                )}
              </g>
            );
          })}

          {trains.map((train) => {
            const x = lngToX(train.lng, 800);
            const y = latToY(train.lat, 500);
            const color = statusConfig[train.status].color;
            return (
              <g
                key={train.id}
                className="cursor-pointer"
                onClick={() => setSelectedTrain(train)}
              >
                <circle cx={x} cy={y} r="14" fill={`url(#pulse-${train.status})`}>
                  <animate
                    attributeName="r"
                    values="8;20;8"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="0.8;0;0.8"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </circle>
                <circle cx={x} cy={y} r="5" fill={color} filter="url(#glow)" />
                <circle cx={x} cy={y} r="2" fill="#ffffff" />
              </g>
            );
          })}
        </svg>

        {selectedTrain && (
          <div className="absolute top-4 right-4 w-72 bg-dark-800/95 border border-cyan-500/40 rounded-xl p-4 shadow-glow-cyan backdrop-blur-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${statusConfig[selectedTrain.status].color}20` }}
                >
                  {(() => {
                    const Icon = statusConfig[selectedTrain.status].icon;
                    return (
                      <Icon
                        className="w-4 h-4"
                        style={{ color: statusConfig[selectedTrain.status].color }}
                      />
                    );
                  })()}
                </div>
                <div>
                  <div className="text-white font-bold text-lg">{selectedTrain.trainNumber}</div>
                  <div
                    className="text-xs"
                    style={{ color: statusConfig[selectedTrain.status].color }}
                  >
                    {statusConfig[selectedTrain.status].label}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedTrain(null)}
                className="p-1 rounded hover:bg-dark-600 transition-colors"
              >
                <X className="w-4 h-4 text-dark-300" />
              </button>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-dark-300">当前位置</span>
                <span className="text-white">{selectedTrain.currentStation}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-300">下一站</span>
                <span className="text-cyan-400">{selectedTrain.nextStation}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-300">运行速度</span>
                <span className="text-white font-mono">{selectedTrain.speed} km/h</span>
              </div>
              {selectedTrain.delayMinutes && (
                <div className="flex justify-between">
                  <span className="text-dark-300">晚点时间</span>
                  <span className="text-amber-400 font-mono">{selectedTrain.delayMinutes} 分钟</span>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-dark-600 flex gap-2">
              <button className="flex-1 px-3 py-1.5 bg-cyan-500/20 text-cyan-400 rounded-lg text-sm hover:bg-cyan-500/30 transition-colors border border-cyan-500/30">
                查看详情
              </button>
              <button className="flex-1 px-3 py-1.5 bg-rail-500/20 text-rail-400 rounded-lg text-sm hover:bg-rail-500/30 transition-colors border border-rail-500/30">
                调度指挥
              </button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
