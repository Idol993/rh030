import { Router, type Request, type Response } from 'express'
import { trains, type Train, type TrainSeat } from '../data/trains.js'
import { stations } from '../data/stations.js'

const router = Router()

interface Ticket {
  id: string
  trainNo: string
  fromStation: string
  toStation: string
  departureTime: string
  arrivalTime: string
  seatType: '商务座' | '一等座' | '二等座'
  seatNo: string
  price: number
  passengerName: string
  passengerId: string
  status: '已支付' | '已退票' | '已使用'
  createdAt: string
}

let myTickets: Ticket[] = [
  {
    id: 'TK20260622001',
    trainNo: 'G1',
    fromStation: '北京南',
    toStation: '上海虹桥',
    departureTime: '07:00',
    arrivalTime: '11:28',
    seatType: '二等座',
    seatNo: '08车05A',
    price: 553,
    passengerName: '旅客',
    passengerId: '110101199001011234',
    status: '已支付',
    createdAt: '2026-06-20T10:25:00Z',
  },
  {
    id: 'TK20260622002',
    trainNo: 'G6',
    fromStation: '武汉',
    toStation: '广州南',
    departureTime: '08:10',
    arrivalTime: '12:18',
    seatType: '一等座',
    seatNo: '03车12C',
    price: 780,
    passengerName: '旅客',
    passengerId: '110101199001011234',
    status: '已使用',
    createdAt: '2026-06-15T08:00:00Z',
  },
]

function generateSeatNo(seatType: TrainSeat['type']): string {
  const carriage = Math.floor(Math.random() * 16) + 1
  const row = Math.floor(Math.random() * 15) + 1
  const seats = seatType === '商务座' ? ['A', 'F'] : seatType === '一等座' ? ['A', 'C', 'D', 'F'] : ['A', 'B', 'C', 'D', 'F']
  const seat = seats[Math.floor(Math.random() * seats.length)]
  return `${String(carriage).padStart(2, '0')}车${String(row).padStart(2, '0')}${seat}`
}

function generateTicketId(): string {
  return 'TK' + Date.now().toString() + Math.floor(Math.random() * 1000).toString().padStart(3, '0')
}

router.get('/trains/search', async (req: Request, res: Response): Promise<void> => {
  const { fromStation, toStation, date } = req.query

  if (!fromStation || !toStation) {
    res.status(400).json({
      success: false,
      error: '请输入出发站和到达站',
    })
    return
  }

  const from = stations.find((s) => s.name === fromStation)
  const to = stations.find((s) => s.name === toStation)

  if (!from || !to) {
    res.status(400).json({
      success: false,
      error: '车站不存在',
    })
    return
  }

  const filtered = trains.filter(
    (t) => t.fromStation === fromStation && t.toStation === toStation,
  )

  let results: Train[] = filtered

  if (filtered.length === 0) {
    results = trains.slice(0, 5).map((t) => ({
      ...t,
      fromStation: fromStation as string,
      toStation: toStation as string,
    }))
  }

  res.status(200).json({
    success: true,
    data: {
      date: date || '2026-06-22',
      fromStation: from,
      toStation: to,
      trains: results,
    },
  })
})

router.get('/stations', async (req: Request, res: Response): Promise<void> => {
  const { keyword } = req.query
  let result = stations

  if (keyword) {
    result = stations.filter(
      (s) =>
        s.name.includes(keyword as string) ||
        s.code.toLowerCase().includes((keyword as string).toLowerCase()),
    )
  }

  res.status(200).json({
    success: true,
    data: result,
  })
})

router.post('/book', async (req: Request, res: Response): Promise<void> => {
  const { trainNo, seatType, passengerName, passengerId } = req.body

  if (!trainNo || !seatType || !passengerName || !passengerId) {
    res.status(400).json({
      success: false,
      error: '请填写完整的购票信息',
    })
    return
  }

  const train = trains.find((t) => t.trainNo === trainNo)

  if (!train) {
    res.status(404).json({
      success: false,
      error: '车次不存在',
    })
    return
  }

  const seat = train.seats.find((s) => s.type === seatType)

  if (!seat) {
    res.status(400).json({
      success: false,
      error: '席别不存在',
    })
    return
  }

  if (seat.available <= 0) {
    res.status(400).json({
      success: false,
      error: '该席别无余票',
    })
    return
  }

  seat.available -= 1

  const ticket: Ticket = {
    id: generateTicketId(),
    trainNo,
    fromStation: train.fromStation,
    toStation: train.toStation,
    departureTime: train.departureTime,
    arrivalTime: train.arrivalTime,
    seatType,
    seatNo: generateSeatNo(seatType),
    price: seat.price,
    passengerName,
    passengerId,
    status: '已支付',
    createdAt: new Date().toISOString(),
  }

  myTickets.unshift(ticket)

  res.status(200).json({
    success: true,
    data: ticket,
  })
})

router.post('/refund/:id', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const ticket = myTickets.find((t) => t.id === id)

  if (!ticket) {
    res.status(404).json({
      success: false,
      error: '车票不存在',
    })
    return
  }

  if (ticket.status === '已退票') {
    res.status(400).json({
      success: false,
      error: '车票已退票',
    })
    return
  }

  if (ticket.status === '已使用') {
    res.status(400).json({
      success: false,
      error: '已使用车票不能退票',
    })
    return
  }

  ticket.status = '已退票'

  const train = trains.find((t) => t.trainNo === ticket.trainNo)
  if (train) {
    const seat = train.seats.find((s) => s.type === ticket.seatType)
    if (seat && seat.available < seat.capacity) {
      seat.available += 1
    }
  }

  res.status(200).json({
    success: true,
    data: {
      message: '退票成功',
      refundAmount: Math.floor(ticket.price * 0.95),
      ticket,
    },
  })
})

router.get('/my', async (req: Request, res: Response): Promise<void> => {
  const { status } = req.query
  let result = myTickets

  if (status) {
    result = myTickets.filter((t) => t.status === status)
  }

  res.status(200).json({
    success: true,
    data: {
      total: result.length,
      tickets: result,
    },
  })
})

export default router
