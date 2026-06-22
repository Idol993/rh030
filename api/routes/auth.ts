import { Router, type Request, type Response } from 'express'

const router = Router()

type Role = 'admin' | 'dispatcher' | 'crew' | 'passenger'

interface User {
  username: string
  password: string
  role: Role
  name: string
  phone: string
  avatar: string
}

const users: User[] = [
  {
    username: 'admin',
    password: 'admin123',
    role: 'admin',
    name: '系统管理员',
    phone: '13800000001',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
  },
  {
    username: 'dispatcher',
    password: 'disp123',
    role: 'dispatcher',
    name: '调度员',
    phone: '13800000002',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=dispatcher',
  },
  {
    username: 'crew',
    password: 'crew123',
    role: 'crew',
    name: '乘务员',
    phone: '13800000003',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=crew',
  },
  {
    username: 'passenger',
    password: 'pass123',
    role: 'passenger',
    name: '旅客',
    phone: '13800000004',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=passenger',
  },
]

function generateToken(): string {
  return 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
    Buffer.from(JSON.stringify({
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24,
      iat: Math.floor(Date.now() / 1000),
    })).toString('base64') +
    '.mock-signature-' + Math.random().toString(36).slice(2, 10)
}

router.post('/register', async (req: Request, res: Response): Promise<void> => {
  res.status(501).json({
    success: false,
    error: 'Registration not implemented',
  })
})

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const { username, password, role } = req.body

  if (!username || !password) {
    res.status(400).json({
      success: false,
      error: '用户名和密码不能为空',
    })
    return
  }

  const user = users.find(
    (u) => u.username === username && u.password === password,
  )

  if (!user) {
    res.status(401).json({
      success: false,
      error: '用户名或密码错误',
    })
    return
  }

  if (role && user.role !== role) {
    res.status(403).json({
      success: false,
      error: '角色不匹配，请选择正确的角色',
    })
    return
  }

  const token = generateToken()

  res.status(200).json({
    success: true,
    data: {
      token,
      user: {
        username: user.username,
        role: user.role,
        name: user.name,
        phone: user.phone,
        avatar: user.avatar,
      },
    },
  })
})

router.post('/logout', async (req: Request, res: Response): Promise<void> => {
  res.status(200).json({
    success: true,
    message: '退出登录成功',
  })
})

export default router
