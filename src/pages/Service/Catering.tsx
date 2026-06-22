import { useState } from 'react';
import { Utensils, Coffee, Package, Clock, CheckCircle, Search, TrendingUp, DollarSign } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { cn } from '@/lib/utils';

type OrderStatus = 'pending' | 'preparing' | 'delivering' | 'completed' | 'cancelled';

interface CateringOrder {
  id: string;
  orderNo: string;
  passenger: string;
  seat: string;
  trainNo: string;
  items: { name: string; qty: number; price: number }[];
  total: number;
  orderTime: string;
  status: OrderStatus;
  note?: string;
}

const statusConfig: Record<OrderStatus, { label: string; variant: 'warning' | 'info' | 'success' | 'error'; color: string }> = {
  pending: { label: '待接单', variant: 'warning', color: 'border-amber-500/30 bg-amber-500/10' },
  preparing: { label: '制作中', variant: 'info', color: 'border-cyan-500/30 bg-cyan-500/10' },
  delivering: { label: '配送中', variant: 'info', color: 'border-blue-500/30 bg-blue-500/10' },
  completed: { label: '已送达', variant: 'success', color: 'border-emerald-500/30 bg-emerald-500/10' },
  cancelled: { label: '已取消', variant: 'error', color: 'border-rail-500/30 bg-rail-500/10' },
};

const menuItems = [
  { category: '热食', items: [
    { name: '红烧牛肉饭', price: 45, sold: 128 },
    { name: '宫保鸡丁饭', price: 40, sold: 95 },
    { name: '鱼香肉丝饭', price: 38, sold: 86 },
    { name: '香菇滑鸡饭', price: 42, sold: 102 },
  ]},
  { category: '饮品', items: [
    { name: '矿泉水', price: 5, sold: 456 },
    { name: '可乐', price: 8, sold: 234 },
    { name: '热茶', price: 10, sold: 156 },
    { name: '咖啡', price: 18, sold: 89 },
  ]},
  { category: '零食', items: [
    { name: '方便面', price: 12, sold: 178 },
    { name: '饼干', price: 8, sold: 145 },
    { name: '水果拼盘', price: 25, sold: 67 },
    { name: '坚果', price: 15, sold: 98 },
  ]},
];

const mockOrders: CateringOrder[] = [
  { id: '1', orderNo: 'CT20260622001', passenger: '张先生', seat: '03车05A', trainNo: 'G1234', items: [{ name: '红烧牛肉饭', qty: 1, price: 45 }, { name: '矿泉水', qty: 2, price: 5 }], total: 55, orderTime: '11:30', status: 'completed' },
  { id: '2', orderNo: 'CT20260622002', passenger: '李女士', seat: '05车12C', trainNo: 'D305', items: [{ name: '香菇滑鸡饭', qty: 1, price: 42 }, { name: '热茶', qty: 1, price: 10 }], total: 52, orderTime: '11:45', status: 'delivering', note: '少辣' },
  { id: '3', orderNo: 'CT20260622003', passenger: '王先生', seat: '08车03F', trainNo: 'G101', items: [{ name: '宫保鸡丁饭', qty: 2, price: 40 }, { name: '咖啡', qty: 2, price: 18 }], total: 116, orderTime: '12:00', status: 'preparing' },
  { id: '4', orderNo: 'CT20260622004', passenger: '赵女士', seat: '02车08B', trainNo: 'G7890', items: [{ name: '水果拼盘', qty: 1, price: 25 }, { name: '矿泉水', qty: 1, price: 5 }], total: 30, orderTime: '12:10', status: 'pending' },
  { id: '5', orderNo: 'CT20260622005', passenger: '刘先生', seat: '06车15D', trainNo: 'D2345', items: [{ name: '鱼香肉丝饭', qty: 1, price: 38 }], total: 38, orderTime: '11:20', status: 'completed' },
  { id: '6', orderNo: 'CT20260622006', passenger: '陈先生', seat: '04车07E', trainNo: 'G1122', items: [{ name: '方便面', qty: 2, price: 12 }, { name: '可乐', qty: 2, price: 8 }], total: 40, orderTime: '10:50', status: 'cancelled' },
];

export default function Catering() {
  const [orders] = useState(mockOrders);
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');

  const filteredOrders = statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter);

  const stats = {
    total: orders.length,
    revenue: orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0),
    pending: orders.filter((o) => o.status === 'pending').length,
    inProgress: orders.filter((o) => o.status === 'preparing' || o.status === 'delivering').length,
  };

  return (
    <div className="h-full flex flex-col gap-4">
      <div className="grid grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/15 flex items-center justify-center">
            <Utensils className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{stats.total}</div>
            <div className="text-dark-300 text-sm">今日订单数</div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/15 flex items-center justify-center">
            <DollarSign className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">¥{stats.revenue}</div>
            <div className="text-dark-300 text-sm">今日营收</div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 flex items-center justify-center">
            <Clock className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{stats.pending}</div>
            <div className="text-dark-300 text-sm">待接单</div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-rail-500/15 flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-rail-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{stats.inProgress}</div>
            <div className="text-dark-300 text-sm">处理中</div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-4 flex-1 min-h-0">
        <Card className="flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-dark-600/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Coffee className="w-4 h-4 text-cyan-400" />
              <span className="text-white font-semibold">热销商品</span>
            </div>
            <Badge variant="success" dot pulse>实时</Badge>
          </div>
          <div className="flex-1 overflow-auto p-4 space-y-4">
            {menuItems.map((category) => (
              <div key={category.category}>
                <div className="text-dark-300 text-xs font-medium mb-2 flex items-center gap-1">
                  <Package className="w-3 h-3" />
                  {category.category}
                </div>
                <div className="space-y-1.5">
                  {category.items.slice(0, 3).map((item) => (
                    <div key={item.name} className="flex items-center justify-between px-3 py-2 rounded-lg bg-dark-700/40 hover:bg-dark-700/60 transition-colors">
                      <div>
                        <div className="text-white text-sm">{item.name}</div>
                        <div className="text-dark-400 text-xs">已售 {item.sold} 份</div>
                      </div>
                      <div className="text-rail-400 font-semibold text-sm">¥{item.price}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="col-span-2 flex flex-col overflow-hidden">
          <div className="px-5 py-3 border-b border-dark-600/80 flex items-center justify-between">
            <div className="flex items-center gap-2 flex-wrap">
              {(['all', 'pending', 'preparing', 'delivering', 'completed', 'cancelled'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                    statusFilter === status ? 'bg-gradient-rail text-white shadow-glow-rail' : 'text-dark-200 hover:bg-dark-700/50 hover:text-white'
                  )}
                >
                  {status === 'all' ? '全部' : statusConfig[status].label}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
              <input
                type="text"
                placeholder="搜索订单号/旅客"
                className="h-9 pl-9 pr-4 bg-dark-800 border border-dark-600 rounded-lg text-white text-sm placeholder-dark-400 focus:outline-none focus:border-cyan-500 w-48"
              />
            </div>
          </div>
          <div className="flex-1 overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>订单号</TableHead>
                  <TableHead>旅客/座位</TableHead>
                  <TableHead>车次</TableHead>
                  <TableHead>商品明细</TableHead>
                  <TableHead>金额</TableHead>
                  <TableHead>下单时间</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => {
                  const config = statusConfig[order.status];
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="text-cyan-400 font-mono text-xs">{order.orderNo}</TableCell>
                      <TableCell>
                        <div className="text-white font-medium">{order.passenger}</div>
                        <div className="text-dark-400 text-xs">{order.seat}</div>
                      </TableCell>
                      <TableCell className="text-white font-semibold">{order.trainNo}</TableCell>
                      <TableCell>
                        <div className="text-dark-200 text-xs">
                          {order.items.map((i) => `${i.name}×${i.qty}`).join('、')}
                        </div>
                        {order.note && <div className="text-amber-400 text-xs mt-0.5">备注: {order.note}</div>}
                      </TableCell>
                      <TableCell className="text-rail-400 font-semibold">¥{order.total}</TableCell>
                      <TableCell className="text-dark-300 font-mono text-xs">{order.orderTime}</TableCell>
                      <TableCell>
                        <Badge variant={config.variant} dot={order.status === 'pending' || order.status === 'preparing'} pulse={order.status === 'preparing'}>
                          {config.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          {order.status === 'pending' && (
                            <Button size="sm" variant="secondary" leftIcon={<CheckCircle className="w-3 h-3" />}>接单</Button>
                          )}
                          {order.status === 'preparing' && (
                            <Button size="sm" variant="secondary">配送</Button>
                          )}
                          {order.status === 'delivering' && (
                            <Button size="sm" variant="secondary" leftIcon={<CheckCircle className="w-3 h-3" />}>完成</Button>
                          )}
                          <Button size="sm" variant="ghost">详情</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}
