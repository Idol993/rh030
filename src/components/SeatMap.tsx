import { cn } from '@/lib/utils';

type SeatStatus = 'available' | 'sold' | 'reserved' | 'priority';
type SeatType = 'business' | 'first' | 'second';

interface SeatMapProps {
  seatType?: SeatType;
  selectedSeat?: string | null;
  onSelect?: (seatId: string | null) => void;
  carriageNo?: number;
}

const getSeatLayout = (type: SeatType) => {
  switch (type) {
    case 'business':
      return { leftCols: 1, rightCols: 1, rows: 8, labels: ['A', 'C'] };
    case 'first':
      return { leftCols: 2, rightCols: 2, rows: 12, labels: ['A', 'C', 'D', 'F'] };
    case 'second':
    default:
      return { leftCols: 2, rightCols: 3, rows: 15, labels: ['A', 'B', 'C', 'D', 'F'] };
  }
};

const generateSeatStatus = (row: number, col: string, type: SeatType): SeatStatus => {
  const seed = row * 10 + col.charCodeAt(0) + type.charCodeAt(0);
  const rand = (Math.sin(seed) * 10000) % 1;
  const r = Math.abs(rand);

  if (r < 0.15) return 'sold';
  if (r < 0.2) return 'reserved';
  if (r < 0.22) return 'priority';
  return 'available';
};

const statusStyles: Record<SeatStatus, string> = {
  available: 'bg-dark-600/60 border-dark-500 text-dark-200 hover:bg-cyan-500/30 hover:border-cyan-500/60 hover:text-cyan-300 cursor-pointer',
  sold: 'bg-dark-800 border-dark-700 text-dark-600 cursor-not-allowed line-through',
  reserved: 'bg-amber-500/15 border-amber-500/40 text-amber-400 cursor-not-allowed',
  priority: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 cursor-not-allowed',
};

export default function SeatMap({
  seatType = 'second',
  selectedSeat,
  onSelect,
  carriageNo = 1,
}: SeatMapProps) {
  const layout = getSeatLayout(seatType);
  const totalCols = layout.leftCols + layout.rightCols;

  const handleSeatClick = (seatId: string, status: SeatStatus) => {
    if (status !== 'available') return;
    if (onSelect) {
      onSelect(selectedSeat === seatId ? null : seatId);
    }
  };

  const renderSeat = (row: number, colIndex: number) => {
    const col = layout.labels[colIndex];
    const seatId = `${row}${col}`;
    const status = generateSeatStatus(row, col, seatType);
    const isSelected = selectedSeat === seatId;

    return (
      <button
        key={seatId}
        onClick={() => handleSeatClick(seatId, status)}
        disabled={status !== 'available'}
        title={`${seatId} - ${
          status === 'available' ? '可选' :
          status === 'sold' ? '已售' :
          status === 'reserved' ? '预留' : '重点旅客'
        }`}
        className={cn(
          'w-9 h-9 rounded-md border text-xs font-medium transition-all duration-200 flex items-center justify-center',
          statusStyles[status],
          isSelected && '!bg-cyan-500/40 !border-cyan-400 !text-cyan-200 !shadow-glow-cyan ring-2 ring-cyan-400/40'
        )}
      >
        {col}
      </button>
    );
  };

  return (
    <div className="bg-dark-700/40 rounded-xl border border-dark-600 p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h4 className="text-white font-semibold">车厢座位图</h4>
          <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 text-xs font-medium">
            {carriageNo}号车厢
          </span>
          <span className="text-dark-400 text-xs">
            {seatType === 'business' ? '商务座 2+1' : seatType === 'first' ? '一等座 2+2' : '二等座 3+2'}
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded bg-dark-600/60 border border-dark-500" />
            <span className="text-dark-300">可选</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded bg-cyan-500/40 border border-cyan-400" />
            <span className="text-dark-300">已选</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded bg-dark-800 border border-dark-700" />
            <span className="text-dark-300">已售</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded bg-amber-500/15 border border-amber-500/40" />
            <span className="text-dark-300">预留</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded bg-emerald-500/15 border border-emerald-500/40" />
            <span className="text-dark-300">重点旅客</span>
          </div>
        </div>
      </div>

      <div className="relative">
        <div className="h-10 bg-gradient-to-b from-rail-500/20 to-transparent rounded-t-lg border border-dark-600 border-b-0 flex items-center justify-center">
          <span className="text-rail-400 text-xs font-medium tracking-widest">← 列车运行方向</span>
        </div>

        <div className="bg-dark-800/50 rounded-b-lg border border-dark-600 border-t-0 p-4">
          <div className="space-y-2">
            {Array.from({ length: layout.rows }, (_, rowIdx) => {
              const row = rowIdx + 1;
              return (
                <div key={row} className="flex items-center gap-3">
                  <span className="w-6 text-center text-dark-400 text-xs font-mono tabular-nums">{row}</span>
                  <div className="flex gap-1.5">
                    {Array.from({ length: layout.leftCols }, (_, i) => renderSeat(row, i))}
                  </div>
                  <div className="w-6" />
                  <div className="flex gap-1.5">
                    {Array.from({ length: layout.rightCols }, (_, i) =>
                      renderSeat(row, layout.leftCols + i)
                    )}
                  </div>
                  <span className="w-6 text-center text-dark-400 text-xs font-mono tabular-nums">{row}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {selectedSeat && (
        <div className="mt-4 flex items-center justify-between pt-3 border-t border-dark-600/60">
          <span className="text-dark-300 text-sm">
            已选座位：<span className="text-cyan-400 font-semibold ml-1">{selectedSeat}</span>
          </span>
          <button
            onClick={() => onSelect?.(null)}
            className="text-rail-400 text-sm hover:text-rail-300 transition-colors"
          >
            清除选择
          </button>
        </div>
      )}
    </div>
  );
}
