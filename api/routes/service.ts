import { Router, type Request, type Response } from 'express'

const router = Router()

interface ServiceItem {
  id: string
  title: string
  description: string
  category: '餐饮' | '行李' | '服务' | '医疗' | '其他'
  status: '已启用' | '已停用'
  price?: number
  createdAt: string
}

let services: ServiceItem[] = [
  { id: 'S001', title: '列车订餐服务', description: '提供多种套餐选择，乘务员送餐到座位', category: '餐饮', status: '已启用', price: 0, createdAt: '2026-01-15T00:00:00Z' },
  { id: 'S002', title: 'VIP贵宾休息室', description: '安静舒适的候车环境，提供茶点、WiFi', category: '服务', status: '已启用', price: 88, createdAt: '2026-01-15T00:00:00Z' },
  { id: 'S003', title: '行李寄存', description: '车站行李临时寄存服务，按小时计费', category: '行李', status: '已启用', price: 20, createdAt: '2026-02-01T00:00:00Z' },
  { id: 'S004', title: '行李搬运', description: '工作人员协助搬运行李', category: '行李', status: '已启用', price: 30, createdAt: '2026-02-01T00:00:00Z' },
  { id: 'S005', title: '重点旅客服务', description: '为老人、孕妇、残疾人提供优先服务', category: '服务', status: '已启用', price: 0, createdAt: '2026-01-20T00:00:00Z' },
  { id: 'S006', title: '医疗急救服务', description: '提供基础医疗急救服务', category: '医疗', status: '已启用', price: 0, createdAt: '2026-01-20T00:00:00Z' },
  { id: 'S007', title: '商务座专属餐饮', description: '商务座旅客免费餐饮服务', category: '餐饮', status: '已启用', price: 0, createdAt: '2026-03-01T00:00:00Z' },
  { id: 'S008', title: '接送站服务', description: '专人接送旅客进出站', category: '服务', status: '已停用', price: 50, createdAt: '2026-02-15T00:00:00Z' },
]

function generateServiceId(): string {
  return 'S' + String(services.length + 1).padStart(3, '0')
}

router.get('/', async (req: Request, res: Response): Promise<void> => {
  const { category, status } = req.query
  let result = services

  if (category) {
    result = result.filter((s) => s.category === category)
  }

  if (status) {
    result = result.filter((s) => s.status === status)
  }

  res.status(200).json({
    success: true,
    data: {
      total: result.length,
      services: result,
    },
  })
})

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const service = services.find((s) => s.id === id)

  if (!service) {
    res.status(404).json({
      success: false,
      error: '服务不存在',
    })
    return
  }

  res.status(200).json({
    success: true,
    data: service,
  })
})

router.post('/', async (req: Request, res: Response): Promise<void> => {
  const { title, description, category, price } = req.body

  if (!title || !description || !category) {
    res.status(400).json({
      success: false,
      error: '请填写完整的服务信息',
    })
    return
  }

  const newService: ServiceItem = {
    id: generateServiceId(),
    title,
    description,
    category,
    status: '已启用',
    price: price || 0,
    createdAt: new Date().toISOString(),
  }

  services.push(newService)

  res.status(201).json({
    success: true,
    data: newService,
  })
})

router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const serviceIndex = services.findIndex((s) => s.id === id)

  if (serviceIndex === -1) {
    res.status(404).json({
      success: false,
      error: '服务不存在',
    })
    return
  }

  services[serviceIndex] = {
    ...services[serviceIndex],
    ...req.body,
  }

  res.status(200).json({
    success: true,
    data: services[serviceIndex],
  })
})

router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const serviceIndex = services.findIndex((s) => s.id === id)

  if (serviceIndex === -1) {
    res.status(404).json({
      success: false,
      error: '服务不存在',
    })
    return
  }

  services.splice(serviceIndex, 1)

  res.status(200).json({
    success: true,
    message: '删除成功',
  })
})

router.get('/:id/orders', async (req: Request, res: Response): Promise<void> => {
  res.status(200).json({
    success: true,
    data: [
      { id: 'ORD001', serviceId: req.params.id, passenger: '张三', phone: '13800000001', status: '已完成', amount: 88, createdAt: '2026-06-22T09:00:00Z' },
      { id: 'ORD002', serviceId: req.params.id, passenger: '李四', phone: '13800000002', status: '进行中', amount: 20, createdAt: '2026-06-22T10:30:00Z' },
      { id: 'ORD003', serviceId: req.params.id, passenger: '王五', phone: '13800000003', status: '已完成', amount: 30, createdAt: '2026-06-22T11:15:00Z' },
    ],
  })
})

export default router
