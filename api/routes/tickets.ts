import { Router, type Request, type Response } from 'express'
import { trains, type Train, type TrainSeat } from '../data/trains.js'
import { stations } from '../data/stations.js'

const router = Router()

interface Ticket {
  id: string
  trainNo: string
  fromStation: string
  toStation: string
  departureDate: string
  departureTime: string
  arrivalTime: string
  seatType: '商务座' | '一等座' | '二等座'
  seatNo: string
  price: number
  passengerName: string
  passengerId: string
  status: '已支付' | '已退票' | '已使用' | '已改签'
  originalTicketId?: string
  createdAt: string
}

interface CreditBlacklist {
  id: string
  passengerId: string
  passengerName: string
  type: '逃票' | '冒用' | '霸座' | '恶意退票'
  description: string
  status: 'effective' | 'appealed' | 'expired' | 'reversed'
  effectiveFrom: string
  effectiveTo: string
  createdAt: string
}

const creditBlacklist: CreditBlacklist[] = [
  { id: 'BL001', passengerId: '510101199808088888', passengerName: '周九', type: '冒用', description: '冒用他人证件乘车', status: 'effective', effectiveFrom: '2026-06-19', effectiveTo: '2026-09-19', createdAt: '2026-06-19T08:50:00Z' },
  { id: 'BL002', passengerId: '110101199001011234', passengerName: '张伟', type: '恶意退票', description: '当月累计退票8次', status: 'appealed', effectiveFrom: '2026-06-20', effectiveTo: '2026-07-20', createdAt: '2026-06-20T10:00:00Z' },
]

let myTickets: Ticket[] = [
  {
    id: 'TK20260622001',
    trainNo: 'G1',
    fromStation: '北京南',
    toStation: '上海虹桥',
    departureDate: '2026-07-10',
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
    departureDate: '2026-06-22',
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

function getRefundRate(departureDate: string): { rate: number; label: string } {
  const now = new Date()
  const departure = new Date(departureDate)
  const diffHours = (departure.getTime() - now.getTime()) / (1000 * 60 * 60)
  if (diffHours >= 360) return { rate: 0, label: '免费退票' }
  if (diffHours >= 48) return { rate: 0.05, label: '5% 手续费' }
  if (diffHours >= 24) return { rate: 0.10, label: '10% 手续费' }
  return { rate: 0.20, label: '20% 手续费' }
}

function checkCreditRestriction(passengerId: string): CreditBlacklist | null {
  const now = new Date()
  for (const record of creditBlacklist) {
    if (record.passengerId === passengerId) {
      if (record.status === 'effective') {
        return record
      }
      if (now.getTime() > new Date(record.effectiveTo).getTime()) {
        record.status = 'expired'
        continue
      }
    }
  }
  return null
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
  const { trainNo, seatType, passengerName, passengerId, departureDate } = req.body

  if (!trainNo || !seatType || !passengerName || !passengerId) {
    res.status(400).json({
      success: false,
      error: '请填写完整的购票信息',
    })
    return
  }

  const blackRecord = checkCreditRestriction(passengerId)
  if (blackRecord) {
    res.status(403).json({
      success: false,
      error: `您的信用记录存在生效中的违规行为（${blackRecord.type}），暂时限制购票，请前往信用管理查看详情或申诉`,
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
    departureDate: departureDate || new Date().toISOString().split('T')[0],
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

  if (ticket.status === '已改签') {
    res.status(400).json({
      success: false,
      error: '已改签车票不能退票',
    })
    return
  }

  if (ticket.status !== '已支付') {
    res.status(400).json({
      success: false,
      error: '当前状态不允许退票',
    })
    return
  }

  const { rate, label } = getRefundRate(ticket.departureDate)
  const fee = Math.round(ticket.price * rate * 100) / 100
  const refundAmount = Math.round((ticket.price - fee) * 100) / 100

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
      feeRate: rate,
      feeLabel: label,
      fee,
      refundAmount,
      ticket,
    },
  })
})

router.post('/change/:id', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const { newTrainNo, newDate, newSeatType } = req.body

  if (!newTrainNo || !newDate || !newSeatType) {
    res.status(400).json({
      success: false,
      error: '请填写完整的改签信息',
    })
    return
  }

  const ticket = myTickets.find((t) => t.id === id)

  if (!ticket) {
    res.status(404).json({
      success: false,
      error: '车票不存在',
    })
    return
  }

  if (ticket.status !== '已支付') {
    res.status(400).json({
      success: false,
      error: '当前车票状态不允许改签',
    })
    return
  }

  const newTrain = trains.find((t) => t.trainNo === newTrainNo)

  if (!newTrain) {
    res.status(404).json({
      success: false,
      error: '新车次不存在',
    })
    return
  }

  const newSeat = newTrain.seats.find((s) => s.type === newSeatType)

  if (!newSeat) {
    res.status(400).json({
      success: false,
      error: '新席别不存在',
    })
    return
  }

  if (newSeat.available <= 0) {
    res.status(400).json({
      success: false,
      error: '新车次该席别无余票',
    })
    return
  }

  const originalTrain = trains.find((t) => t.trainNo === ticket.trainNo)
  if (originalTrain) {
    const originalSeat = originalTrain.seats.find((s) => s.type === ticket.seatType)
    if (originalSeat) {
      originalSeat.available += 1
    }
  }

  newSeat.available -= 1

  const priceDiff = newSeat.price - ticket.price

  const originalTicketId = ticket.id
  ticket.status = '已改签'

  const changedTicket: Ticket = {
    id: generateTicketId(),
    trainNo: newTrainNo,
    fromStation: newTrain.fromStation,
    toStation: newTrain.toStation,
    departureDate: newDate,
    departureTime: newTrain.departureTime,
    arrivalTime: newTrain.arrivalTime,
    seatType: newSeatType,
    seatNo: generateSeatNo(newSeatType),
    price: newSeat.price,
    passengerName: ticket.passengerName,
    passengerId: ticket.passengerId,
    status: '已支付',
    originalTicketId,
    createdAt: new Date().toISOString(),
  }

  myTickets.unshift(changedTicket)

  res.status(200).json({
    success: true,
    data: {
      message: '改签成功',
      originalTicket: ticket,
      changedTicket,
      priceDiff,
      priceDiffLabel: priceDiff > 0 ? `需补差价 ¥${priceDiff.toFixed(2)}` : priceDiff < 0 ? `可退差价 ¥${Math.abs(priceDiff).toFixed(2)}` : '无差价',
    },
  })
})

router.get('/credit-check/:passengerId', async (req: Request, res: Response): Promise<void> => {
  const { passengerId } = req.params

  const blackRecord = checkCreditRestriction(passengerId)

  res.status(200).json({
    success: true,
    data: {
      passengerId,
      restricted: !!blackRecord,
      reason: blackRecord ? `存在生效中的违规行为（${blackRecord.type}）` : null,
      record: blackRecord || null,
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
