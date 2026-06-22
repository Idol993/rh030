import { Router, type Request, type Response } from 'express'

const router = Router()

router.get('/overview', async (req: Request, res: Response): Promise<void> => {
  res.status(200).json({
    success: true,
    data: {
      totalPassengers: 125680,
      totalRevenue: 62840000,
      totalTrains: 1248,
      onTimeRate: 94.5,
      avgLoadRate: 72.3,
      passengerYoY: 15.8,
      revenueYoY: 12.3,
    },
  })
})

router.get('/passengers', async (req: Request, res: Response): Promise<void> => {
  const { period = '7d' } = req.query

  const generateDailyData = (days: number) => {
    const data = []
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      data.push({
        date: `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
        passengers: 90000 + Math.floor(Math.random() * 80000),
        revenue: 35000000 + Math.floor(Math.random() * 35000000),
      })
    }
    return data
  }

  const days = period === '7d' ? 7 : period === '30d' ? 30 : 90

  res.status(200).json({
    success: true,
    data: generateDailyData(days),
  })
})

router.get('/stations', async (req: Request, res: Response): Promise<void> => {
  res.status(200).json({
    success: true,
    data: [
      { rank: 1, station: '北京南', passengers: 28560, avgLoadRate: 85.2 },
      { rank: 2, station: '上海虹桥', passengers: 26890, avgLoadRate: 82.5 },
      { rank: 3, station: '广州南', passengers: 32150, avgLoadRate: 88.3 },
      { rank: 4, station: '深圳北', passengers: 18920, avgLoadRate: 76.8 },
      { rank: 5, station: '杭州东', passengers: 15680, avgLoadRate: 72.1 },
      { rank: 6, station: '南京南', passengers: 14230, avgLoadRate: 68.9 },
      { rank: 7, station: '武汉', passengers: 12560, avgLoadRate: 65.4 },
      { rank: 8, station: '成都东', passengers: 11890, avgLoadRate: 63.2 },
      { rank: 9, station: '西安北', passengers: 10450, avgLoadRate: 60.8 },
      { rank: 10, station: '郑州东', passengers: 9820, avgLoadRate: 58.5 },
    ],
  })
})

router.get('/routes', async (req: Request, res: Response): Promise<void> => {
  res.status(200).json({
    success: true,
    data: [
      { rank: 1, from: '北京南', to: '上海虹桥', passengers: 45680, trains: 128, revenue: 25480000 },
      { rank: 2, from: '广州南', to: '深圳北', passengers: 38920, trains: 156, revenue: 8960000 },
      { rank: 3, from: '杭州东', to: '上海虹桥', passengers: 32150, trains: 98, revenue: 8520000 },
      { rank: 4, from: '北京南', to: '天津西', passengers: 28760, trains: 142, revenue: 4980000 },
      { rank: 5, from: '成都东', to: '重庆北', passengers: 25430, trains: 88, revenue: 3920000 },
      { rank: 6, from: '武汉', to: '广州南', passengers: 22180, trains: 62, revenue: 10280000 },
      { rank: 7, from: '长沙南', to: '广州南', passengers: 19850, trains: 76, revenue: 5940000 },
      { rank: 8, from: '西安北', to: '郑州东', passengers: 18620, trains: 58, revenue: 3070000 },
    ],
  })
})

router.get('/seats', async (req: Request, res: Response): Promise<void> => {
  res.status(200).json({
    success: true,
    data: {
      business: { total: 125000, sold: 98500, rate: 78.8 },
      first: { total: 680000, sold: 489600, rate: 72.0 },
      second: { total: 8560000, sold: 6124800, rate: 71.5 },
    },
  })
})

router.get('/hours', async (req: Request, res: Response): Promise<void> => {
  const hours = []
  for (let i = 6; i <= 22; i++) {
    hours.push({
      hour: `${String(i).padStart(2, '0')}:00`,
      passengers: 3000 + Math.floor(Math.random() * 12000),
    })
  }

  res.status(200).json({
    success: true,
    data: hours,
  })
})

export default router
