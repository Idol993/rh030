// 用户相关类型
export interface User {
  id: string;
  username: string;
  realName: string;
  email: string;
  phone: string;
  role: 'admin' | 'dispatcher' | 'crew' | 'passenger';
  avatar?: string;
  department: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface LoginRequest {
  username: string;
  password: string;
  role?: 'admin' | 'dispatcher' | 'crew' | 'passenger';
  captcha?: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  expiresIn: number;
}

// 列车相关类型
export type TrainStatus = 'running' | 'arrived' | 'delayed' | 'boarding' | 'cancelled' | 'maintenance';

export interface TrainInfo {
  id: string;
  trainNumber: string;
  trainType: 'G' | 'D' | 'C' | 'Z' | 'T' | 'K';
  departureStation: string;
  arrivalStation: string;
  departureTime: string;
  arrivalTime: string;
  actualDepartureTime?: string;
  actualArrivalTime?: string;
  status: TrainStatus;
  delayMinutes?: number;
  currentSpeed?: number;
  nextStation?: string;
  platform?: string;
  seatCount: number;
  occupiedSeats: number;
  route: string[];
}

export interface TrainQuery {
  trainNumber?: string;
  departureStation?: string;
  arrivalStation?: string;
  date?: string;
  status?: TrainStatus;
  page?: number;
  pageSize?: number;
}

// 车票相关类型
export interface PassengerInfo {
  id: string;
  name: string;
  idType: 'id_card' | 'passport' | 'hk_macau' | 'taiwan';
  idNumber: string;
  phone: string;
  seatType: 'business' | 'first' | 'second' | 'standing';
  seatNumber: string;
  insurance?: boolean;
}

export interface Ticket {
  id: string;
  orderId: string;
  trainNumber: string;
  departureStation: string;
  arrivalStation: string;
  departureTime: string;
  arrivalTime: string;
  passenger: PassengerInfo;
  price: number;
  status: 'booked' | 'paid' | 'refunded' | 'changed' | 'used';
  seatType: 'business' | 'first' | 'second' | 'standing';
  seatNumber: string;
  createdAt: string;
  paidAt?: string;
}

export interface BookingRequest {
  trainNumber: string;
  departureStation: string;
  arrivalStation: string;
  departureDate: string;
  passengers: PassengerInfo[];
  seatType: 'business' | 'first' | 'second' | 'standing';
  contactPhone: string;
  contactEmail?: string;
}

// 告警相关类型
export type AlertLevel = 'info' | 'warning' | 'danger' | 'critical';

export interface AlertItem {
  id: string;
  title: string;
  content: string;
  level: AlertLevel;
  type: 'train' | 'station' | 'system' | 'equipment';
  trainNumber?: string;
  stationId?: string;
  timestamp: string;
  isRead: boolean;
  isHandled: boolean;
  handledBy?: string;
  handledAt?: string;
}

// 运营指标类型
export interface OperationMetrics {
  totalPassengers: number;
  totalTrains: number;
  onTimeRate: number;
  totalRevenue: number;
  todayPassengers: number;
  todayTrains: number;
  ticketSalesVolume: number;
  avgLoadFactor: number;
  peakHourPassengers: number;
  complaints: number;
  customerSatisfaction: number;
  trainUtilization: number;
}

// 检票记录类型
export type GateStatus = 'success' | 'failed' | 'pending';

export interface GateRecord {
  id: string;
  ticketId: string;
  passengerName: string;
  trainNumber: string;
  gateNumber: string;
  stationId: string;
  status: GateStatus;
  timestamp: string;
  failureReason?: string;
  operatorId?: string;
}

// 服务请求类型
export type ServiceType = 'luggage' | 'medical' | 'lost_found' | 'special_assistance' | 'complaint' | 'inquiry';
export type ServiceStatus = 'pending' | 'processing' | 'completed' | 'cancelled';

export interface ServiceRequest {
  id: string;
  type: ServiceType;
  title: string;
  description: string;
  passengerName?: string;
  passengerPhone?: string;
  trainNumber?: string;
  stationId?: string;
  status: ServiceStatus;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: string;
  updatedAt: string;
  assignee?: string;
  resolution?: string;
  resolvedAt?: string;
}

// 信用记录类型
export type CreditAction = 'violation' | 'refund' | 'late_boarding' | 'ticket_not_used';

export interface CreditRecord {
  id: string;
  userId: string;
  action: CreditAction;
  description: string;
  scoreChange: number;
  currentScore: number;
  trainNumber?: string;
  orderId?: string;
  createdAt: string;
  isAppealed: boolean;
  appealResult?: string;
}

// 车站类型
export interface Station {
  id: string;
  code: string;
  name: string;
  pinyin: string;
  province: string;
  city: string;
  level: 1 | 2 | 3 | 4 | 5;
  platformCount: number;
  trackCount: number;
  longitude: number;
  latitude: number;
  openingDate: string;
  isHighSpeed: boolean;
  status: 'active' | 'maintenance' | 'closed';
  dailyPassengers: number;
  contactPhone?: string;
  address?: string;
}

// 分页响应类型
export interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

// 通用 API 响应类型
export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
  timestamp: number;
}
