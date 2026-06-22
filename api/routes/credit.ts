import { Router, type Request, type Response } from 'express'

const router = Router()

interface CreditRecord {
  id: string
  userId: string
  userName: string
  type: '购票' | '退票' | '改签' | '违约' | '奖励' | '惩罚'
  change: number
  balance: number
  description: string
  createdAt: string
}

interface UserCredit {
  userId: string
  userName: string
  phone: string
  level: '普通' | '银卡' | '金卡' | '钻石'
  score: number
  totalOrders: number
  cancelRate: number
  lastActive: string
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

let userCredits: UserCredit[] = [
  { userId: 'U001', userName: '张三', phone: '13800000001', level: '金卡', score: 850, totalOrders: 58, cancelRate: 2.1, lastActive: '2026-06-22T10:30:00Z' },
  { userId: 'U002', userName: '李四', phone: '13800000002', level: '钻石', score: 960, totalOrders: 186, cancelRate: 0.8, lastActive: '2026-06-22T09:15:00Z' },
  { userId: 'U003', userName: '王五', phone: '13800000003', level: '银卡', score: 680, totalOrders: 24, cancelRate: 5.2, lastActive: '2026-06-21T18:45:00Z' },
  { userId: 'U004', userName: '赵六', phone: '13800000004', level: '普通', score: 420, totalOrders: 8, cancelRate: 12.5, lastActive: '2026-06-20T14:20:00Z' },
  { userId: 'U005', userName: '孙七', phone: '13800000005', level: '金卡', score: 820, totalOrders: 72, cancelRate: 3.5, lastActive: '2026-06-22T08:00:00Z' },
]

let creditRecords: CreditRecord[] = [
  { id: 'CR001', userId: 'U001', userName: '张三', type: '购票', change: 10, balance: 850, description: 'G1次列车购票，获得信用积分', createdAt: '2026-06-22T10:30:00Z' },
  { id: 'CR002', userId: 'U001', userName: '张三', type: '改签', change: -5, balance: 840, description: 'G1次列车改签，扣除信用积分', createdAt: '2026-06-22T09:45:00Z' },
  { id: 'CR003', userId: 'U002', userName: '李四', type: '购票', change: 15, balance: 960, description: 'G7次列车购票，获得信用积分', createdAt: '2026-06-22T09:15:00Z' },
  { id: 'CR004', userId: 'U002', userName: '李四', type: '奖励', change: 50, balance: 945, description: '季度优秀旅客奖励', createdAt: '2026-06-21T00:00:00Z' },
  { id: 'CR005', userId: 'U003', userName: '王五', type: '退票', change: -10, balance: 680, description: 'G6次列车退票，扣除信用积分', createdAt: '2026-06-21T18:45:00Z' },
  { id: 'CR006', userId: 'U004', userName: '赵六', type: '违约', change: -50, balance: 420, description: '未乘车未退票，扣除信用积分', createdAt: '2026-06-20T14:20:00Z' },
  { id: 'CR007', userId: 'U005', userName: '孙七', type: '购票', change: 10, balance: 820, description: 'G12次列车购票，获得信用积分', createdAt: '2026-06-22T08:00:00Z' },
]

let blacklist: CreditBlacklist[] = [
  { id: 'BL001', passengerId: '510101199808088888', passengerName: '周九', type: '冒用', description: '冒用他人证件乘车', status: 'effective', effectiveFrom: '2026-06-19', effectiveTo: '2026-09-19', createdAt: '2026-06-19T08:50:00Z' },
  { id: 'BL002', passengerId: '110101199001011234', passengerName: '张伟', type: '恶意退票', description: '当月累计退票8次', status: 'appealed', effectiveFrom: '2026-06-20', effectiveTo: '2026-07-20', createdAt: '2026-06-20T10:00:00Z' },
]

function generateCreditId(): string {
  return 'CR' + Date.now().toString().slice(-6) + Math.floor(Math.random() * 1000).toString().padStart(3, '0')
}

function generateBlacklistId(): string {
  return 'BL' + Date.now().toString().slice(-6) + Math.floor(Math.random() * 1000).toString().padStart(3, '0')
}

router.get('/users', async (req: Request, res: Response): Promise<void> => {
  const { level, keyword } = req.query
  let result = userCredits

  if (level) {
    result = result.filter((u) => u.level === level)
  }

  if (keyword) {
    result = result.filter(
      (u) => u.userName.includes(keyword as string) || u.phone.includes(keyword as string),
    )
  }

  res.status(200).json({
    success: true,
    data: {
      total: result.length,
      avgScore: Math.floor(result.reduce((sum, u) => sum + u.score, 0) / (result.length || 1)),
      users: result,
    },
  })
})

router.get('/users/:userId', async (req: Request, res: Response): Promise<void> => {
  const { userId } = req.params
  const user = userCredits.find((u) => u.userId === userId)

  if (!user) {
    res.status(404).json({
      success: false,
      error: '用户不存在',
    })
    return
  }

  const userRecords = creditRecords.filter((r) => r.userId === userId)

  res.status(200).json({
    success: true,
    data: {
      user,
      records: userRecords,
    },
  })
})

router.put('/users/:userId', async (req: Request, res: Response): Promise<void> => {
  const { userId } = req.params
  const userIndex = userCredits.findIndex((u) => u.userId === userId)

  if (userIndex === -1) {
    res.status(404).json({
      success: false,
      error: '用户不存在',
    })
    return
  }

  userCredits[userIndex] = {
    ...userCredits[userIndex],
    ...req.body,
  }

  res.status(200).json({
    success: true,
    data: userCredits[userIndex],
  })
})

router.get('/records', async (req: Request, res: Response): Promise<void> => {
  const { type, userId } = req.query
  let result = creditRecords

  if (type) {
    result = result.filter((r) => r.type === type)
  }

  if (userId) {
    result = result.filter((r) => r.userId === userId)
  }

  res.status(200).json({
    success: true,
    data: {
      total: result.length,
      records: result,
    },
  })
})

router.post('/records', async (req: Request, res: Response): Promise<void> => {
  const { userId, type, change, description } = req.body

  if (!userId || !type || change === undefined) {
    res.status(400).json({
      success: false,
      error: '请填写完整的积分记录信息',
    })
    return
  }

  const user = userCredits.find((u) => u.userId === userId)
  if (!user) {
    res.status(404).json({
      success: false,
      error: '用户不存在',
    })
    return
  }

  user.score = Math.max(0, Math.min(1000, user.score + change))

  const record: CreditRecord = {
    id: generateCreditId(),
    userId,
    userName: user.userName,
    type,
    change,
    balance: user.score,
    description: description || '',
    createdAt: new Date().toISOString(),
  }

  creditRecords.unshift(record)

  res.status(201).json({
    success: true,
    data: {
      record,
      user,
    },
  })
})

router.get('/stats', async (req: Request, res: Response): Promise<void> => {
  const levelCounts = {
    普通: userCredits.filter((u) => u.level === '普通').length,
    银卡: userCredits.filter((u) => u.level === '银卡').length,
    金卡: userCredits.filter((u) => u.level === '金卡').length,
    钻石: userCredits.filter((u) => u.level === '钻石').length,
  }

  res.status(200).json({
    success: true,
    data: {
      totalUsers: userCredits.length,
      avgScore: Math.floor(userCredits.reduce((sum, u) => sum + u.score, 0) / userCredits.length),
      levelCounts,
      todayChanges: creditRecords.filter(
        (r) => new Date(r.createdAt).toDateString() === new Date().toDateString(),
      ).length,
    },
  })
})

router.get('/blacklist', async (_req: Request, res: Response): Promise<void> => {
  res.status(200).json({
    success: true,
    data: {
      total: blacklist.length,
      records: blacklist,
    },
  })
})

router.post('/blacklist', async (req: Request, res: Response): Promise<void> => {
  const { passengerId, passengerName, type, description, effectiveFrom, effectiveTo } = req.body

  if (!passengerId || !passengerName || !type || !effectiveFrom || !effectiveTo) {
    res.status(400).json({
      success: false,
      error: '请填写完整的失信记录信息',
    })
    return
  }

  const record: CreditBlacklist = {
    id: generateBlacklistId(),
    passengerId,
    passengerName,
    type,
    description: description || '',
    status: 'effective',
    effectiveFrom,
    effectiveTo,
    createdAt: new Date().toISOString(),
  }

  blacklist.unshift(record)

  res.status(201).json({
    success: true,
    data: record,
  })
})

router.put('/blacklist/:id/appeal', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const record = blacklist.find((r) => r.id === id)

  if (!record) {
    res.status(404).json({
      success: false,
      error: '失信记录不存在',
    })
    return
  }

  if (record.status !== 'effective') {
    res.status(400).json({
      success: false,
      error: '当前状态不允许申诉',
    })
    return
  }

  record.status = 'appealed'

  res.status(200).json({
    success: true,
    data: record,
  })
})

router.put('/blacklist/:id/approve-appeal', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const record = blacklist.find((r) => r.id === id)

  if (!record) {
    res.status(404).json({
      success: false,
      error: '失信记录不存在',
    })
    return
  }

  if (record.status !== 'appealed') {
    res.status(400).json({
      success: false,
      error: '当前状态不允许审核通过',
    })
    return
  }

  record.status = 'reversed'

  res.status(200).json({
    success: true,
    data: record,
  })
})

router.put('/blacklist/:id/reject-appeal', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const record = blacklist.find((r) => r.id === id)

  if (!record) {
    res.status(404).json({
      success: false,
      error: '失信记录不存在',
    })
    return
  }

  if (record.status !== 'appealed') {
    res.status(400).json({
      success: false,
      error: '当前状态不允许驳回',
    })
    return
  }

  record.status = 'effective'

  res.status(200).json({
    success: true,
    data: record,
  })
})

router.get('/blacklist/check/:passengerId', async (req: Request, res: Response): Promise<void> => {
  const { passengerId } = req.params
  const now = new Date()

  for (const record of blacklist) {
    if (record.passengerId === passengerId) {
      if (record.status === 'effective' && now.getTime() > new Date(record.effectiveTo).getTime()) {
        record.status = 'expired'
      }
    }
  }

  const activeRecords = blacklist.filter(
    (r) => r.passengerId === passengerId && r.status === 'effective',
  )

  res.status(200).json({
    success: true,
    data: {
      passengerId,
      restricted: activeRecords.length > 0,
      records: activeRecords,
      reason: activeRecords.length > 0
        ? `存在生效中的违规行为（${activeRecords.map((r) => r.type).join('、')}）`
        : null,
    },
  })
})

export default router
