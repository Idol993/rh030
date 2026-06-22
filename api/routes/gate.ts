import { Router, type Request, type Response } from 'express'

const router = Router()

interface Gate {
  id: string
  station: string
  gateNo: string
  location: string
  status: '正常' | '故障' | '维护中'
  todayPassengers: number
  currentQueue: number
  lastCheck: string
}

let gates: Gate[] = [
  { id: 'G001', station: '北京南', gateNo: 'A01', location: '北进站口一层', status: '正常', todayPassengers: 12580, currentQueue: 8, lastCheck: '2026-06-22T08:00:00Z' },
  { id: 'G002', station: '北京南', gateNo: 'A02', location: '北进站口一层', status: '正常', todayPassengers: 11980, currentQueue: 12, lastCheck: '2026-06-22T08:00:00Z' },
  { id: 'G003', station: '北京南', gateNo: 'B01', location: '南进站口一层', status: '故障', todayPassengers: 5620, currentQueue: 0, lastCheck: '2026-06-22T06:30:00Z' },
  { id: 'G004', station: '北京南', gateNo: 'B02', location: '南进站口一层', status: '正常', todayPassengers: 10230, currentQueue: 6, lastCheck: '2026-06-22T08:00:00Z' },
  { id: 'G005', station: '上海虹桥', gateNo: 'A01', location: '东进站口', status: '正常', todayPassengers: 15620, currentQueue: 15, lastCheck: '2026-06-22T08:00:00Z' },
  { id: 'G006', station: '上海虹桥', gateNo: 'A02', location: '东进站口', status: '正常', todayPassengers: 14890, currentQueue: 10, lastCheck: '2026-06-22T08:00:00Z' },
  { id: 'G007', station: '上海虹桥', gateNo: 'B01', location: '西进站口', status: '维护中', todayPassengers: 0, currentQueue: 0, lastCheck: '2026-06-22T05:00:00Z' },
  { id: 'G008', station: '广州南', gateNo: 'A01', location: '北门进站口', status: '正常', todayPassengers: 18230, currentQueue: 20, lastCheck: '2026-06-22T08:00:00Z' },
  { id: 'G009', station: '广州南', gateNo: 'A02', location: '北门进站口', status: '正常', todayPassengers: 17560, currentQueue: 18, lastCheck: '2026-06-22T08:00:00Z' },
  { id: 'G010', station: '深圳北', gateNo: 'A01', location: '东广场', status: '正常', todayPassengers: 9870, currentQueue: 7, lastCheck: '2026-06-22T08:00:00Z' },
]

function generateGateId(): string {
  return 'G' + String(gates.length + 1).padStart(3, '0')
}

router.get('/', async (req: Request, res: Response): Promise<void> => {
  const { station, status } = req.query
  let result = gates

  if (station) {
    result = result.filter((g) => g.station === station)
  }

  if (status) {
    result = result.filter((g) => g.status === status)
  }

  res.status(200).json({
    success: true,
    data: {
      total: result.length,
      normal: gates.filter((g) => g.status === '正常').length,
      fault: gates.filter((g) => g.status === '故障').length,
      maintenance: gates.filter((g) => g.status === '维护中').length,
      gates: result,
    },
  })
})

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const gate = gates.find((g) => g.id === id)

  if (!gate) {
    res.status(404).json({
      success: false,
      error: '闸机不存在',
    })
    return
  }

  res.status(200).json({
    success: true,
    data: gate,
  })
})

router.post('/', async (req: Request, res: Response): Promise<void> => {
  const { station, gateNo, location } = req.body

  if (!station || !gateNo || !location) {
    res.status(400).json({
      success: false,
      error: '请填写完整的闸机信息',
    })
    return
  }

  const newGate: Gate = {
    id: generateGateId(),
    station,
    gateNo,
    location,
    status: '正常',
    todayPassengers: 0,
    currentQueue: 0,
    lastCheck: new Date().toISOString(),
  }

  gates.push(newGate)

  res.status(201).json({
    success: true,
    data: newGate,
  })
})

router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const gateIndex = gates.findIndex((g) => g.id === id)

  if (gateIndex === -1) {
    res.status(404).json({
      success: false,
      error: '闸机不存在',
    })
    return
  }

  gates[gateIndex] = {
    ...gates[gateIndex],
    ...req.body,
    lastCheck: new Date().toISOString(),
  }

  res.status(200).json({
    success: true,
    data: gates[gateIndex],
  })
})

router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const gateIndex = gates.findIndex((g) => g.id === id)

  if (gateIndex === -1) {
    res.status(404).json({
      success: false,
      error: '闸机不存在',
    })
    return
  }

  gates.splice(gateIndex, 1)

  res.status(200).json({
    success: true,
    message: '删除成功',
  })
})

router.post('/:id/check', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const gate = gates.find((g) => g.id === id)

  if (!gate) {
    res.status(404).json({
      success: false,
      error: '闸机不存在',
    })
    return
  }

  gate.lastCheck = new Date().toISOString()
  gate.todayPassengers += 1

  res.status(200).json({
    success: true,
    data: {
      message: '检票成功',
      gate,
    },
  })
})

export default router
