## 1. 架构设计

```mermaid
graph TD
    A["前端 (React 18 + TypeScript)"] --> B["路由层 (React Router)"]
    A --> C["状态管理 (Zustand)"]
    A --> D["UI组件 (Tailwind CSS + Lucide Icons)"]
    A --> E["图表可视化 (ECharts)"]
    
    B --> F["页面层"]
    F --> F1["登录页"]
    F --> F2["指挥大屏"]
    F --> F3["票务管理"]
    F --> F4["列车调度"]
    F --> F5["进出站核验"]
    F --> F6["服务管理"]
    F --> F7["运营分析"]
    F --> F8["信用管理"]
    F --> F9["系统管理"]
    
    C --> G["全局状态"]
    G --> G1["用户认证"]
    G --> G2["权限控制"]
    G --> G3["实时数据"]
    G --> G4["告警状态"]
    
    A --> H["API层 (Fetch/Axios)"]
    H --> I["后端 (Express.js + TypeScript)"]
    
    I --> J["路由控制器"]
    I --> K["业务服务层"]
    I --> L["Mock数据层"]
    
    L --> L1["票务数据"]
    L --> L2["列车运行数据"]
    L --> L3["旅客数据"]
    L --> L4["告警数据"]
    L --> L5["运营统计数据"]
```

## 2. 技术栈说明

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite
- **样式方案**：Tailwind CSS 3.x
- **状态管理**：Zustand
- **路由管理**：React Router DOM 6.x
- **图标库**：Lucide React
- **图表可视化**：ECharts 5.x
- **后端框架**：Express.js 4.x + TypeScript
- **数据方案**：前端Mock数据 + 后端模拟API

## 3. 路由定义

| 路由 | 页面 | 角色权限 |
|------|------|----------|
| /login | 登录页 | 公开 |
| /dashboard | 指挥大屏（驾驶舱） | 调度员/铁路局领导 |
| /tickets | 票务管理 | 旅客/调度员 |
| /tickets/booking | 车票发售 | 旅客 |
| /tickets/seat | 席位分配 | 调度员 |
| /tickets/refund | 退改签管理 | 旅客/调度员 |
| /dispatch | 列车调度 | 调度员 |
| /dispatch/chart | 运行图 | 调度员 |
| /dispatch/emergency | 应急指挥 | 调度员 |
| /gate | 进出站核验 | 乘务员/调度员 |
| /service | 服务管理 | 乘务员/调度员 |
| /service/priority | 重点旅客服务 | 乘务员 |
| /service/catering | 餐饮服务 | 乘务员 |
| /analytics | 运营分析 | 调度员/铁路局领导 |
| /analytics/report | 运营报表 | 铁路局领导 |
| /credit | 信用管理 | 铁路局领导 |
| /system | 系统管理 | 管理员 |

## 4. API定义

### 4.1 认证接口

```typescript
// 登录请求
interface LoginRequest {
  username: string;
  password: string;
  role: 'passenger' | 'crew' | 'dispatcher' | 'admin';
  captcha?: string;
}

// 登录响应
interface LoginResponse {
  token: string;
  user: {
    id: string;
    username: string;
    realName: string;
    role: string;
    avatar?: string;
  };
  permissions: string[];
}
```

### 4.2 票务接口

```typescript
// 车次查询
interface TrainQuery {
  fromStation: string;
  toStation: string;
  date: string;
  highSpeedOnly?: boolean;
}

interface TrainInfo {
  trainNo: string;
  fromStation: string;
  toStation: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  price: {
    businessSeat: number;
    firstSeat: number;
    secondSeat: number;
  };
  remaining: {
    businessSeat: number;
    firstSeat: number;
    secondSeat: number;
  };
  status: 'normal' | 'delay' | 'suspended';
  delayMinutes?: number;
}

// 购票请求
interface BookingRequest {
  trainNo: string;
  passengers: {
    name: string;
    idCard: string;
    phone: string;
    seatType: 'business' | 'first' | 'second';
    seatPreference?: 'window' | 'aisle' | 'none';
    isPriority?: boolean;
  }[];
  contactPhone: string;
}
```

### 4.3 调度监控接口

```typescript
// 列车运行状态
interface TrainStatus {
  trainNo: string;
  currentStation: string;
  nextStation: string;
  lat: number;
  lng: number;
  status: 'running' | 'stopped' | 'delay' | 'emergency';
  scheduledArrival: string;
  estimatedArrival: string;
  delayMinutes: number;
  passengerCount: number;
  capacity: number;
  loadFactor: number;
}

// 告警信息
interface AlertItem {
  id: string;
  type: 'equipment' | 'weather' | 'security' | 'passenger';
  level: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  location: string;
  trainNo?: string;
  timestamp: string;
  status: 'pending' | 'processing' | 'resolved';
  handler?: string;
}

// 运营指标
interface OperationMetrics {
  totalPassengers: number;
  totalRevenue: number;
  averageLoadFactor: number;
  onTimeRate: number;
  fulfillmentRate: number;
  alertCount: number;
  alertResolvedRate: number;
  customerSatisfaction: number;
  trend: {
    passengers: number[];
    revenue: number[];
    onTimeRate: number[];
  };
}
```

### 4.4 进出站核验接口

```typescript
interface GateRecord {
  id: string;
  passengerName: string;
  idCard: string;
  trainNo: string;
  seatNo: string;
  gateNo: string;
  checkTime: string;
  type: 'entry' | 'exit';
  result: 'pass' | 'fail';
  failReason?: string;
}
```

## 5. 服务器架构

```mermaid
graph LR
    A["客户端浏览器"] --> B["Vite Dev Server / 静态资源"]
    B --> C["React SPA"]
    
    C --> D["API请求"]
    D --> E["Express Server (api/index.ts)"]
    
    E --> F["认证中间件"]
    F --> G["权限校验"]
    G --> H["路由分发"]
    
    H --> H1["authRoutes - 认证模块"]
    H --> H2["ticketRoutes - 票务模块"]
    H --> H3["dispatchRoutes - 调度模块"]
    H --> H4["gateRoutes - 核验模块"]
    H --> H5["analyticsRoutes - 分析模块"]
    H --> H6["serviceRoutes - 服务模块"]
    
    H1 --> I["业务服务层"]
    H2 --> I
    H3 --> I
    H4 --> I
    H5 --> I
    H6 --> I
    
    I --> J["Mock数据生成服务"]
    J --> K["内存数据存储"]
```

## 6. 数据模型

### 6.1 ER图

```mermaid
erDiagram
    USER ||--o{ TICKET : "拥有"
    USER ||--o{ SERVICE_REQUEST : "发起"
    TRAIN ||--o{ TICKET : "包含"
    TRAIN ||--o{ TRAIN_STATUS : "产生"
    TRAIN ||--o{ ALERT : "触发"
    STATION ||--o{ TRAIN_STATUS : "记录"
    TICKET ||--|{ GATE_RECORD : "核验"
    USER ||--o{ CREDIT_RECORD : "关联"
    ALERT ||--o{ DISPATCH_LOG : "处置"
    
    USER {
        string id PK
        string username
        string realName
        string idCard
        string phone
        string role
        string passwordHash
        string avatar
        datetime createdAt
    }
    
    TRAIN {
        string trainNo PK
        string fromStation
        string toStation
        string departureTime
        string arrivalTime
        string modelType
        int capacityBusiness
        int capacityFirst
        int capacitySecond
        string operatorUnit
    }
    
    TICKET {
        string id PK
        string userId FK
        string trainNo FK
        string passengerName
        string idCard
        string seatType
        string seatNo
        decimal price
        string status
        datetime bookingTime
    }
    
    TRAIN_STATUS {
        string id PK
        string trainNo FK
        string stationId FK
        float lat
        float lng
        string status
        int delayMinutes
        float loadFactor
        datetime timestamp
    }
    
    STATION {
        string id PK
        string name
        string code
        string province
        float lat
        float lng
        int level
    }
    
    ALERT {
        string id PK
        string type
        string level
        string title
        string description
        string trainNo FK
        string location
        string status
        datetime timestamp
    }
    
    GATE_RECORD {
        string id PK
        string ticketId FK
        string gateNo
        string checkType
        string result
        datetime checkTime
    }
    
    SERVICE_REQUEST {
        string id PK
        string userId FK
        string type
        string description
        string trainNo
        string status
        datetime createdAt
    }
    
    CREDIT_RECORD {
        string id PK
        string userId FK
        string violationType
        string description
        string penalty
        datetime effectiveFrom
        datetime effectiveTo
        string status
    }
    
    DISPATCH_LOG {
        string id PK
        string alertId FK
        string handlerId FK
        string action
        string remark
        datetime timestamp
    }
```

### 6.2 前端状态模型

```typescript
// Zustand Store 定义
interface AppState {
  // 用户认证
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<void>;
  logout: () => void;
  
  // 实时数据
  trains: TrainStatus[];
  alerts: AlertItem[];
  metrics: OperationMetrics;
  fetchRealTimeData: () => void;
  
  // 票务数据
  searchResults: TrainInfo[];
  myTickets: Ticket[];
  searchTrains: (query: TrainQuery) => Promise<void>;
  bookTicket: (data: BookingRequest) => Promise<boolean>;
  refundTicket: (ticketId: string) => Promise<boolean>;
  
  // UI状态
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
}
```

## 7. 项目目录结构

```
rh030/
├── .trae/
│   └── documents/
│       ├── PRD-高铁智慧客运与调度管理平台.md
│       └── TECH-高铁智慧客运与调度管理平台.md
├── api/                          # Express 后端
│   ├── index.ts                  # 服务入口
│   ├── routes/                   # 路由模块
│   │   ├── auth.ts
│   │   ├── tickets.ts
│   │   ├── dispatch.ts
│   │   ├── gate.ts
│   │   ├── analytics.ts
│   │   └── service.ts
│   ├── middleware/               # 中间件
│   │   ├── auth.ts
│   │   └── permission.ts
│   └── data/                     # Mock数据
│       ├── trains.ts
│       ├── stations.ts
│       ├── passengers.ts
│       └── alerts.ts
├── src/                          # React 前端
│   ├── main.tsx                  # 入口文件
│   ├── App.tsx                   # 根组件
│   ├── index.css                 # 全局样式
│   ├── router/                   # 路由配置
│   │   └── index.tsx
│   ├── store/                    # Zustand 状态管理
│   │   ├── useAuthStore.ts
│   │   ├── useTicketStore.ts
│   │   └── useDashboardStore.ts
│   ├── components/               # 通用组件
│   │   ├── Layout/               # 布局组件
│   │   │   ├── MainLayout.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   └── DashboardLayout.tsx
│   │   ├── ui/                   # UI基础组件
│   │   │   ├── Card.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Table.tsx
│   │   │   └── Modal.tsx
│   │   └── charts/               # 图表组件
│   │       ├── LineChart.tsx
│   │       ├── BarChart.tsx
│   │       ├── PieChart.tsx
│   │       └── GaugeChart.tsx
│   ├── pages/                    # 页面组件
│   │   ├── Login/
│   │   │   └── index.tsx
│   │   ├── Dashboard/
│   │   │   ├── index.tsx
│   │   │   ├── components/
│   │   │   │   ├── TrainMap.tsx
│   │   │   │   ├── MetricCards.tsx
│   │   │   │   ├── AlertPanel.tsx
│   │   │   │   ├── PassengerFlow.tsx
│   │   │   │   └── TrainList.tsx
│   │   ├── Tickets/
│   │   │   ├── index.tsx
│   │   │   ├── Booking.tsx
│   │   │   ├── SeatMap.tsx
│   │   │   └── Refund.tsx
│   │   ├── Dispatch/
│   │   │   ├── index.tsx
│   │   │   ├── TrainChart.tsx
│   │   │   └── Emergency.tsx
│   │   ├── Gate/
│   │   │   ├── index.tsx
│   │   │   └── Monitor.tsx
│   │   ├── Service/
│   │   │   ├── index.tsx
│   │   │   ├── PriorityPassenger.tsx
│   │   │   └── Catering.tsx
│   │   ├── Analytics/
│   │   │   ├── index.tsx
│   │   │   └── Reports.tsx
│   │   ├── Credit/
│   │   │   └── index.tsx
│   │   └── System/
│   │       └── index.tsx
│   ├── types/                    # TypeScript 类型定义
│   │   ├── index.ts
│   │   ├── ticket.ts
│   │   ├── train.ts
│   │   └── user.ts
│   ├── utils/                    # 工具函数
│   │   ├── request.ts
│   │   ├── format.ts
│   │   └── auth.ts
│   └── hooks/                    # 自定义Hooks
│       ├── useRealTimeData.ts
│       └── usePermission.ts
├── shared/                       # 前后端共享类型
│   └── types.ts
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
└── .gitignore
```
