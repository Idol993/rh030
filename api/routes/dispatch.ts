import { Router, type Request, type Response } from 'express'
import { trains } from '../data/trains.js'
import { stations } from '../data/stations.js'
import { alerts } from '../data/alerts.js'

const router = Router()

interface LiveTrain {
  trainNo: string
  fromStation: string
  toStation: string
  status: '运行中' | '停靠中' | '待发车' | '已到达'
  lat: number
  lng: number
  speed: number
  loadRate: number
  delayMinutes: number
  currentStation: string
  nextStation: string
  departureTime: string
  arrivalTime: string
  lastUpdate: string
}

function generateLiveTrains(): LiveTrain[] {
  return trains.map((train) => {
    const from = stations.find((s) => s.name === train.fromStation)
    const to = stations.find((s) => s.name === train.toStation)

    const lat = from
      ? from.lat + (to ? (to.lat - from.lat) * Math.random() : 0)
      : 30 + Math.random() * 10
    const lng = from
      ? from.lng + (to ? (to.lng - from.lng) * Math.random() : 0)
      : 110 + Math.random() * 15

    const statusPool: LiveTrain['status'][] = ['运行中', '运行中', '运行中', '停靠中', '待发车', '已到达']
    const status = statusPool[Math.floor(Math.random() * statusPool.length)]

    return {
      trainNo: train.trainNo,
      fromStation: train.fromStation,
      toStation: train.toStation,
      status,
      lat,
      lng,
      speed: status === '运行中' ? 200 + Math.floor(Math.random() * 150) : 0,
      loadRate: 0.5 + Math.random() * 0.45,
      delayMinutes: Math.random() > 0.7 ? Math.floor(Math.random() * 30) : 0,
      currentStation: train.fromStation,
      nextStation: train.toStation,
      departureTime: train.departureTime,
      arrivalTime: train.arrivalTime,
      lastUpdate: new Date().toISOString(),
    }
  })
}

router.get('/trains', async (req: Request, res: Response): Promise<void> => {
  const { status, trainNo } = req.query
  let liveTrains = generateLiveTrains()

  if (status) {
    liveTrains = liveTrains.filter((t) => t.status === status)
  }

  if (trainNo) {
    liveTrains = liveTrains.filter((t) => t.trainNo.includes(trainNo as string))
  }

  const stats = {
    total: liveTrains.length,
    running: liveTrains.filter((t) => t.status === '运行中').length,
    stopped: liveTrains.filter((t) => t.status === '停靠中').length,
    waiting: liveTrains.filter((t) => t.status === '待发车').length,
    delayed: liveTrains.filter((t) => t.delayMinutes > 0).length,
    avgSpeed: Math.floor(
      liveTrains
        .filter((t) => t.status === '运行中')
        .reduce((sum, t) => sum + t.speed, 0) /
        (liveTrains.filter((t) => t.status === '运行中').length || 1),
    ),
    avgLoadRate: Number(
      (liveTrains.reduce((sum, t) => sum + t.loadRate, 0) / liveTrains.length).toFixed(3),
    ),
  }

  res.status(200).json({
    success: true,
    data: {
      stats,
      trains: liveTrains,
    },
  })
})

router.get('/trains/:trainNo', async (req: Request, res: Response): Promise<void> => {
  const { trainNo } = req.params
  const liveTrains = generateLiveTrains()
  const train = liveTrains.find((t) => t.trainNo === trainNo)

  if (!train) {
    res.status(404).json({
      success: false,
      error: '列车不存在',
    })
    return
  }

  res.status(200).json({
    success: true,
    data: train,
  })
})

router.get('/alerts', async (req: Request, res: Response): Promise<void> => {
  const { level, status, type } = req.query
  let result = [...alerts]

  if (level) {
    result = result.filter((a) => a.level === level)
  }

  if (status) {
    result = result.filter((a) => a.status === status)
  }

  if (type) {
    result = result.filter((a) => a.type === type)
  }

  const stats = {
    total: alerts.length,
    critical: alerts.filter((a) => a.level === 'critical').length,
    warning: alerts.filter((a) => a.level === 'warning').length,
    info: alerts.filter((a) => a.level === 'info').length,
    pending: alerts.filter((a) => a.status === '待处理').length,
    processing: alerts.filter((a) => a.status === '处理中').length,
    resolved: alerts.filter((a) => a.status === '已解决').length,
  }

  res.status(200).json({
    success: true,
    data: {
      stats,
      alerts: result,
    },
  })
})

router.post('/alerts/:id/ack', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const alert = alerts.find((a) => a.id === id)

  if (!alert) {
    res.status(404).json({
      success: false,
      error: '告警不存在',
    })
    return
  }

  alert.status = '处理中'

  res.status(200).json({
    success: true,
    data: alert,
  })
})

router.post('/alerts/:id/resolve', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const alert = alerts.find((a) => a.id === id)

  if (!alert) {
    res.status(404).json({
      success: false,
      error: '告警不存在',
    })
    return
  }

  alert.status = '已解决'

  res.status(200).json({
    success: true,
    data: alert,
  })
})

router.get('/metrics', async (req: Request, res: Response): Promise<void> => {
  const liveTrains = generateLiveTrains()
  const todayPassengers = 125680 + Math.floor(Math.random() * 50000)
  const todayRevenue = todayPassengers * (350 + Math.floor(Math.random() * 150))

  res.status(200).json({
    success: true,
    data: {
      overview: {
        totalTrains: liveTrains.length,
        runningTrains: liveTrains.filter((t) => t.status === '运行中').length,
        todayPassengers,
        todayRevenue,
        onTimeRate: Number(
          (
            (liveTrains.filter((t) => t.delayMinutes <= 5).length / liveTrains.length) *
            100
          ).toFixed(1),
        ),
        avgSpeed: Math.floor(
          liveTrains
            .filter((t) => t.status === '运行中')
            .reduce((sum, t) => sum + t.speed, 0) /
            (liveTrains.filter((t) => t.status === '运行中').length || 1),
        ),
        avgLoadRate: Number(
          (
            liveTrains.reduce((sum, t) => sum + t.loadRate, 0) / liveTrains.length *
            100
          ).toFixed(1),
        ),
      },
      passengerTrend: [
        { date: '06-16', passengers: 98520 },
        { date: '06-17', passengers: 102340 },
        { date: '06-18', passengers: 115680 },
        { date: '06-19', passengers: 145230 },
        { date: '06-20', passengers: 168450 },
        { date: '06-21', passengers: 132560 },
        { date: '06-22', passengers: todayPassengers },
      ],
      revenueTrend: [
        { date: '06-16', revenue: 38520000 },
        { date: '06-17', revenue: 41230000 },
        { date: '06-18', revenue: 45680000 },
        { date: '06-19', revenue: 58230000 },
        { date: '06-20', revenue: 67450000 },
        { date: '06-21', revenue: 52560000 },
        { date: '06-22', revenue: todayRevenue },
      ],
      hotRoutes: [
        { from: '北京南', to: '上海虹桥', passengers: 45680, trains: 128 },
        { from: '广州南', to: '深圳北', passengers: 38920, trains: 156 },
        { from: '杭州东', to: '上海虹桥', passengers: 32150, trains: 98 },
        { from: '北京南', to: '天津西', passengers: 28760, trains: 142 },
        { from: '成都东', to: '重庆北', passengers: 25430, trains: 88 },
      ],
      byProvince: [
        { province: '北京', passengers: 85620 },
        { province: '上海', passengers: 92340 },
        { province: '广东', passengers: 128560 },
        { province: '浙江', passengers: 78230 },
        { province: '江苏', passengers: 65120 },
        { province: '四川', passengers: 52340 },
        { province: '湖北', passengers: 48920 },
        { province: '山东', passengers: 56780 },
      ],
    },
  })
})

export default router
