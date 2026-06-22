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

interface MockTicket {
  id: string
  trainNo: string
  fromStation: string
  toStation: string
  departureTime: string
  departureDate: string
  seatType: string
  seatNo: string
  price: number
  passengerName: string
  passengerId: string
  status: string
}

interface AbnormalRecord {
  id: string
  type: string
  passengerName: string
  idCard: string
  trainNo: string
  gateNo: string
  time: string
  status: 'pending' | 'processed'
  alertTriggered: boolean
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

const mockTickets: MockTicket[] = [
  { id: 'TK001', trainNo: 'G1', fromStation: '北京南', toStation: '上海虹桥', departureTime: '07:00', departureDate: '2026-06-22', seatType: '二等座', seatNo: '08车05A', price: 553, passengerName: '张伟', passengerId: '110101199001011234', status: '已支付' },
  { id: 'TK002', trainNo: 'G6', fromStation: '武汉', toStation: '广州南', departureTime: '08:10', departureDate: '2026-06-22', seatType: '一等座', seatNo: '03车12C', price: 780, passengerName: '李娜', passengerId: '420101199505052345', status: '已支付' },
  { id: 'TK003', trainNo: 'G1', fromStation: '北京南', toStation: '上海虹桥', departureTime: '07:00', departureDate: '2026-06-20', seatType: '二等座', seatNo: '05车08D', price: 553, passengerName: '王强', passengerId: '320101198812124567', status: '已退票' },
  { id: 'TK004', trainNo: 'G7', fromStation: '北京南', toStation: '杭州东', departureTime: '10:00', departureDate: '2026-06-22', seatType: '商务座', seatNo: '01车02F', price: 1898, passengerName: '刘洋', passengerId: '330101199203036789', status: '已使用' },
]

let abnormalRecords: AbnormalRecord[] = [
  { id: 'AB001', type: '票证不一致', passengerName: '王强', idCard: '320101198812124567', trainNo: 'G1', gateNo: 'A01', time: '2026-06-22T08:15:00Z', status: 'pending', alertTriggered: false },
  { id: 'AB002', type: '冒用证件', passengerName: '孙磊', idCard: '310101199007078901', trainNo: 'G6', gateNo: 'A02', time: '2026-06-22T08:10:00Z', status: 'processed', alertTriggered: true },
]

function generateGateId(): string {
  return 'G' + String(gates.length + 1).padStart(3, '0')
}

function generateAbnormalId(): string {
  return 'AB' + String(abnormalRecords.length + 1).padStart(3, '0')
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

router.get('/abnormal/list', async (req: Request, res: Response): Promise<void> => {
  const { status } = req.query
  let result = abnormalRecords

  if (status) {
    result = result.filter((r) => r.status === status)
  }

  res.status(200).json({
    success: true,
    data: {
      total: result.length,
      pending: abnormalRecords.filter((r) => r.status === 'pending').length,
      processed: abnormalRecords.filter((r) => r.status === 'processed').length,
      records: result,
    },
  })
})

router.put('/abnormal/:id/process', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const record = abnormalRecords.find((r) => r.id === id)

  if (!record) {
    res.status(404).json({
      success: false,
      error: '异常记录不存在',
    })
    return
  }

  if (record.status === 'processed') {
    res.status(400).json({
      success: false,
      error: '该记录已处置',
    })
    return
  }

  record.status = 'processed'

  res.status(200).json({
    success: true,
    data: record,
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

interface CheckRequestBody {
  passengerName: string
  idCard: string
  ticketId: string
  trainNo: string
  faceMatchScore: number
  checkType: 'entry' | 'exit'
}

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

  const { passengerName, idCard, ticketId, trainNo, faceMatchScore, checkType }: CheckRequestBody = req.body

  if (!ticketId || ticketId.trim() === '') {
    const record: AbnormalRecord = {
      id: generateAbnormalId(),
      type: '非法闯入',
      passengerName: passengerName || '未知',
      idCard: idCard || '未知',
      trainNo: trainNo || '-',
      gateNo: gate.gateNo,
      time: new Date().toISOString(),
      status: 'pending',
      alertTriggered: true,
    }
    abnormalRecords.unshift(record)

    res.status(200).json({
      success: true,
      data: {
        result: 'block',
        reason: '非法闯入',
        abnormalRecord: record,
      },
    })
    return
  }

  const ticket = mockTickets.find((t) => t.id === ticketId)

  if (!ticket) {
    const record: AbnormalRecord = {
      id: generateAbnormalId(),
      type: '车票不存在',
      passengerName: passengerName || '未知',
      idCard: idCard || '未知',
      trainNo: trainNo || '-',
      gateNo: gate.gateNo,
      time: new Date().toISOString(),
      status: 'pending',
      alertTriggered: false,
    }
    abnormalRecords.unshift(record)

    res.status(200).json({
      success: true,
      data: {
        result: 'block',
        reason: '车票不存在',
        abnormalRecord: record,
      },
    })
    return
  }

  if (ticket.status === '已退票') {
    const record: AbnormalRecord = {
      id: generateAbnormalId(),
      type: '车票已退票',
      passengerName,
      idCard,
      trainNo: ticket.trainNo,
      gateNo: gate.gateNo,
      time: new Date().toISOString(),
      status: 'pending',
      alertTriggered: false,
    }
    abnormalRecords.unshift(record)

    res.status(200).json({
      success: true,
      data: {
        result: 'block',
        reason: '车票已退票',
        abnormalRecord: record,
      },
    })
    return
  }

  if (ticket.status === '已使用' && checkType === 'entry') {
    const record: AbnormalRecord = {
      id: generateAbnormalId(),
      type: '车票已使用',
      passengerName,
      idCard,
      trainNo: ticket.trainNo,
      gateNo: gate.gateNo,
      time: new Date().toISOString(),
      status: 'pending',
      alertTriggered: false,
    }
    abnormalRecords.unshift(record)

    res.status(200).json({
      success: true,
      data: {
        result: 'block',
        reason: '车票已使用',
        abnormalRecord: record,
      },
    })
    return
  }

  if (idCard !== ticket.passengerId) {
    const record: AbnormalRecord = {
      id: generateAbnormalId(),
      type: '票证不一致',
      passengerName,
      idCard,
      trainNo: ticket.trainNo,
      gateNo: gate.gateNo,
      time: new Date().toISOString(),
      status: 'pending',
      alertTriggered: false,
    }
    abnormalRecords.unshift(record)

    res.status(200).json({
      success: true,
      data: {
        result: 'block',
        reason: '票证不一致',
        abnormalRecord: record,
      },
    })
    return
  }

  const today = new Date().toISOString().slice(0, 10)
  if (ticket.departureDate < today) {
    const record: AbnormalRecord = {
      id: generateAbnormalId(),
      type: '车票已过期',
      passengerName,
      idCard,
      trainNo: ticket.trainNo,
      gateNo: gate.gateNo,
      time: new Date().toISOString(),
      status: 'pending',
      alertTriggered: false,
    }
    abnormalRecords.unshift(record)

    res.status(200).json({
      success: true,
      data: {
        result: 'block',
        reason: '车票已过期',
        abnormalRecord: record,
      },
    })
    return
  }

  if (trainNo !== ticket.trainNo) {
    const record: AbnormalRecord = {
      id: generateAbnormalId(),
      type: '车次不符',
      passengerName,
      idCard,
      trainNo,
      gateNo: gate.gateNo,
      time: new Date().toISOString(),
      status: 'pending',
      alertTriggered: false,
    }
    abnormalRecords.unshift(record)

    res.status(200).json({
      success: true,
      data: {
        result: 'block',
        reason: '车次不符',
        abnormalRecord: record,
      },
    })
    return
  }

  if (faceMatchScore < 60) {
    const record: AbnormalRecord = {
      id: generateAbnormalId(),
      type: '冒用证件',
      passengerName,
      idCard,
      trainNo: ticket.trainNo,
      gateNo: gate.gateNo,
      time: new Date().toISOString(),
      status: 'pending',
      alertTriggered: true,
    }
    abnormalRecords.unshift(record)

    res.status(200).json({
      success: true,
      data: {
        result: 'block',
        reason: '人证不符',
        abnormalRecord: record,
      },
    })
    return
  }

  if (checkType === 'entry') {
    ticket.status = '已使用'
  }
  gate.lastCheck = new Date().toISOString()
  gate.todayPassengers += 1

  res.status(200).json({
    success: true,
    data: {
      result: 'pass',
      message: '检票通过',
      ticket,
      gate,
    },
  })
})

export default router
