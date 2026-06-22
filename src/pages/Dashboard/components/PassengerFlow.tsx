import { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { TrendingUp } from 'lucide-react';
import Card from '@/components/ui/Card';
import { useDashboardStore } from '@/store/useDashboardStore';

const generateHourlyData = (base: number, variance: number, peakHours: number[]) => {
  return Array.from({ length: 24 }, (_, i) => {
    const hourFactor = peakHours.includes(i) ? 1.5 + Math.random() * 0.3 : 0.4 + Math.random() * 0.4;
    return Math.round(base * hourFactor + (Math.random() - 0.5) * variance);
  });
};

export default function PassengerFlow() {
  const { metrics } = useDashboardStore();

  const option = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, '0')}:00`);
    const peakHours = [7, 8, 9, 17, 18, 19];

    const todayData = generateHourlyData(metrics.todayPassengers / 24, 2000, peakHours);
    const yesterdayData = generateHourlyData(metrics.todayPassengers / 24 * 0.95, 2500, peakHours);
    const lastWeekData = generateHourlyData(metrics.todayPassengers / 24 * 0.88, 3000, peakHours);

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(4, 19, 31, 0.95)',
        borderColor: 'rgba(6, 182, 212, 0.3)',
        borderWidth: 1,
        textStyle: {
          color: '#e6ecf5',
          fontSize: 12,
        },
        axisPointer: {
          type: 'line',
          lineStyle: {
            color: 'rgba(6, 182, 212, 0.3)',
            type: 'dashed',
          },
        },
      },
      legend: {
        show: true,
        top: 0,
        right: 0,
        itemWidth: 12,
        itemHeight: 6,
        itemGap: 16,
        textStyle: {
          color: '#9BB3D1',
          fontSize: 11,
        },
        data: ['今日', '昨日', '上周同期'],
      },
      grid: {
        left: 40,
        right: 20,
        top: 35,
        bottom: 25,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: hours,
        axisLine: {
          lineStyle: {
            color: 'rgba(30, 58, 95, 0.5)',
          },
        },
        axisLabel: {
          color: '#8B95A7',
          fontSize: 10,
          interval: 2,
        },
        axisTick: {
          show: false,
        },
      },
      yAxis: {
        type: 'value',
        axisLine: {
          show: false,
        },
        axisLabel: {
          color: '#8B95A7',
          fontSize: 10,
          formatter: (value: number) => {
            if (value >= 10000) {
              return `${(value / 10000).toFixed(1)}万`;
            }
            return value.toString();
          },
        },
        splitLine: {
          lineStyle: {
            color: 'rgba(30, 58, 95, 0.3)',
            type: 'dashed',
          },
        },
      },
      series: [
        {
          name: '今日',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          showSymbol: false,
          data: todayData,
          lineStyle: {
            color: '#06b6d4',
            width: 2.5,
            shadowColor: 'rgba(6, 182, 212, 0.5)',
            shadowBlur: 10,
          },
          itemStyle: {
            color: '#06b6d4',
            borderColor: '#fff',
            borderWidth: 2,
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(6, 182, 212, 0.35)' },
                { offset: 1, color: 'rgba(6, 182, 212, 0)' },
              ],
            },
          },
          emphasis: {
            focus: 'series',
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(6, 182, 212, 0.8)',
            },
          },
        },
        {
          name: '昨日',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 4,
          showSymbol: false,
          data: yesterdayData,
          lineStyle: {
            color: '#f59e0b',
            width: 1.5,
            type: 'dashed',
          },
          itemStyle: {
            color: '#f59e0b',
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(245, 158, 11, 0.15)' },
                { offset: 1, color: 'rgba(245, 158, 11, 0)' },
              ],
            },
          },
        },
        {
          name: '上周同期',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 4,
          showSymbol: false,
          data: lastWeekData,
          lineStyle: {
            color: '#8B95A7',
            width: 1.5,
            type: 'dotted',
          },
          itemStyle: {
            color: '#8B95A7',
          },
        },
      ],
    };
  }, [metrics.todayPassengers]);

  return (
    <Card
      title={
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-cyan-400" />
          <span>24小时客流趋势</span>
        </div>
      }
      headerAction={
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-dark-300">峰值</span>
            <span className="text-cyan-400 font-mono font-bold">
              {metrics.peakHourPassengers.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-dark-300">今日累计</span>
            <span className="text-rail-400 font-mono font-bold">
              {metrics.todayPassengers.toLocaleString()}
            </span>
          </div>
        </div>
      }
      className="h-full flex flex-col"
    >
      <div className="flex-1 min-h-0">
        <ReactECharts
          option={option}
          style={{ height: '100%', width: '100%' }}
          opts={{ renderer: 'canvas' }}
        />
      </div>
    </Card>
  );
}
