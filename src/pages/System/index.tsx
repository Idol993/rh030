import { useState } from 'react';
import { Settings, Users, Shield, Bell, Database, HardDrive, Globe, Activity, ChevronRight, Search, Plus, Edit2, Trash2, Power } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { cn } from '@/lib/utils';

type MenuKey = 'users' | 'roles' | 'permissions' | 'notifications' | 'logs' | 'system';

interface SystemUser {
  id: string;
  username: string;
  realName: string;
  role: string;
  department: string;
  phone: string;
  email: string;
  status: 'active' | 'disabled';
  lastLogin: string;
}

const menuList: { key: MenuKey; label: string; icon: React.ElementType; desc: string }[] = [
  { key: 'users', label: '用户管理', icon: Users, desc: '管理系统用户账号' },
  { key: 'roles', label: '角色管理', icon: Shield, desc: '配置用户角色权限' },
  { key: 'permissions', label: '权限配置', icon: Shield, desc: '细粒度权限控制' },
  { key: 'notifications', label: '通知设置', icon: Bell, desc: '系统通知与告警配置' },
  { key: 'logs', label: '操作日志', icon: Database, desc: '查看系统操作记录' },
  { key: 'system', label: '系统参数', icon: Settings, desc: '系统基础参数配置' },
];

const mockUsers: SystemUser[] = [
  { id: '1', username: 'admin', realName: '系统管理员', role: '超级管理员', department: '信息技术部', phone: '13800138000', email: 'admin@railway.com', status: 'active', lastLogin: '2026-06-22 09:15:30' },
  { id: '2', username: 'operator01', realName: '张调度', role: '调度员', department: '调度指挥中心', phone: '13800138001', email: 'zhang@railway.com', status: 'active', lastLogin: '2026-06-22 08:30:22' },
  { id: '3', username: 'operator02', realName: '李调度', role: '调度员', department: '调度指挥中心', phone: '13800138002', email: 'li@railway.com', status: 'active', lastLogin: '2026-06-22 08:45:10' },
  { id: '4', username: 'crew01', realName: '王乘务', role: '乘务员', department: '客运服务部', phone: '13800138003', email: 'wang@railway.com', status: 'active', lastLogin: '2026-06-21 18:20:45' },
  { id: '5', username: 'crew02', realName: '赵乘务', role: '乘务员', department: '客运服务部', phone: '13800138004', email: 'zhao@railway.com', status: 'disabled', lastLogin: '2026-06-20 14:10:30' },
  { id: '6', username: 'viewer01', realName: '钱观察', role: '观察员', department: '运营分析部', phone: '13800138005', email: 'qian@railway.com', status: 'active', lastLogin: '2026-06-22 10:05:18' },
];

const roleList = [
  { name: '超级管理员', count: 1, desc: '拥有系统所有权限', permissions: 156 },
  { name: '调度员', count: 8, desc: '列车调度与应急处置', permissions: 89 },
  { name: '乘务员', count: 35, desc: '客运服务与票务处理', permissions: 45 },
  { name: '观察员', count: 12, desc: '数据查看与报表导出', permissions: 23 },
];

export default function System() {
  const [activeMenu, setActiveMenu] = useState<MenuKey>('users');
  const [searchText, setSearchText] = useState('');

  const filteredUsers = mockUsers.filter((u) =>
    !searchText || u.realName.includes(searchText) || u.username.includes(searchText)
  );

  const renderContent = () => {
    if (activeMenu === 'users') {
      return (
        <div className="h-full flex flex-col">
          <div className="flex items-center justify-between mb-4 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="搜索用户名/姓名"
                  className="h-10 pl-10 pr-4 bg-dark-800 border border-dark-600 rounded-lg text-white text-sm placeholder-dark-400 focus:outline-none focus:border-cyan-500 w-64"
                />
              </div>
              <Badge variant="info">共 {filteredUsers.length} 名用户</Badge>
            </div>
            <Button className="bg-gradient-rail hover:shadow-glow-rail" leftIcon={<Plus className="w-4 h-4" />}>
              新增用户
            </Button>
          </div>
          <Card className="flex-1 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>用户名</TableHead>
                  <TableHead>姓名</TableHead>
                  <TableHead>角色</TableHead>
                  <TableHead>部门</TableHead>
                  <TableHead>联系方式</TableHead>
                  <TableHead>最后登录</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="text-cyan-400 font-mono">{user.username}</TableCell>
                    <TableCell className="text-white font-medium">{user.realName}</TableCell>
                    <TableCell>
                      <Badge variant={user.role === '超级管理员' ? 'warning' : 'info'}>{user.role}</Badge>
                    </TableCell>
                    <TableCell className="text-dark-200">{user.department}</TableCell>
                    <TableCell>
                      <div className="text-dark-200 text-sm">{user.phone}</div>
                      <div className="text-dark-400 text-xs">{user.email}</div>
                    </TableCell>
                    <TableCell className="text-dark-300 font-mono text-xs">{user.lastLogin}</TableCell>
                    <TableCell>
                      {user.status === 'active' ? (
                        <Badge variant="success" dot pulse>正常</Badge>
                      ) : (
                        <Badge variant="error"><Power className="w-3 h-3 mr-1" />已禁用</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-1 justify-end">
                        <button className="p-1.5 rounded text-dark-400 hover:text-cyan-400 hover:bg-dark-700/60 transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button className="p-1.5 rounded text-dark-400 hover:text-rail-400 hover:bg-dark-700/60 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      );
    }

    if (activeMenu === 'roles') {
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Badge variant="info">共 {roleList.length} 个角色</Badge>
            <Button className="bg-gradient-rail hover:shadow-glow-rail" leftIcon={<Plus className="w-4 h-4" />}>
              新增角色
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {roleList.map((role) => (
              <Card key={role.name} className="p-5 hover:border-cyan-500/30 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="text-white text-lg font-bold">{role.name}</div>
                    <div className="text-dark-400 text-sm mt-0.5">{role.desc}</div>
                  </div>
                  <Badge variant="warning">{role.count} 人</Badge>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-dark-600/50">
                  <div className="text-dark-300 text-sm">
                    权限数: <span className="text-cyan-400 font-semibold">{role.permissions}</span>
                  </div>
                  <Button size="sm" variant="secondary">
                    编辑权限
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      );
    }

    if (activeMenu === 'system') {
      return (
        <div className="grid grid-cols-2 gap-4">
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5 text-cyan-400" />
              <span className="text-white font-semibold">系统运行状态</span>
            </div>
            <div className="space-y-3">
              {[
                { label: '应用服务', value: '运行正常', status: 'ok', uptime: '15天6小时' },
                { label: '数据库服务', value: '运行正常', status: 'ok', uptime: '30天12小时' },
                { label: '消息队列', value: '运行正常', status: 'ok', uptime: '15天6小时' },
                { label: '缓存服务', value: '运行正常', status: 'ok', uptime: '15天6小时' },
              ].map((s) => (
                <div key={s.label} className="flex items-center justify-between p-3 rounded-lg bg-dark-700/40">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-2 h-2 rounded-full animate-pulse',
                      s.status === 'ok' ? 'bg-emerald-400' : 'bg-rail-400'
                    )} />
                    <span className="text-white text-sm">{s.label}</span>
                  </div>
                  <div className="text-right">
                    <Badge variant="success">{s.value}</Badge>
                    <div className="text-dark-400 text-xs mt-1 font-mono">{s.uptime}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <HardDrive className="w-5 h-5 text-cyan-400" />
              <span className="text-white font-semibold">服务器资源</span>
            </div>
            <div className="space-y-4">
              {[
                { label: 'CPU 使用率', value: 45, color: 'from-cyan-500 to-emerald-500' },
                { label: '内存使用率', value: 68, color: 'from-amber-500 to-cyan-500' },
                { label: '磁盘使用率', value: 52, color: 'from-cyan-500 to-emerald-500' },
                { label: '网络带宽', value: 32, color: 'from-emerald-500 to-cyan-500' },
              ].map((r) => (
                <div key={r.label}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-dark-300">{r.label}</span>
                    <span className="text-white font-mono font-semibold">{r.value}%</span>
                  </div>
                  <div className="h-2 bg-dark-600 rounded-full overflow-hidden">
                    <div
                      className={cn('h-full rounded-full bg-gradient-to-r transition-all', r.color)}
                      style={{ width: `${r.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="col-span-2 p-5">
            <div className="flex items-center gap-2 mb-4">
              <Globe className="w-5 h-5 text-cyan-400" />
              <span className="text-white font-semibold">系统参数配置</span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: '系统名称', value: '高铁智慧客运与调度管理平台' },
                { label: '系统版本', value: 'v2.3.1' },
                { label: '默认语言', value: '简体中文' },
                { label: '会话超时', value: '30分钟' },
                { label: '密码最小长度', value: '8位' },
                { label: '登录失败锁定', value: '5次/30分钟' },
              ].map((p) => (
                <div key={p.label} className="p-3 rounded-lg bg-dark-700/40 border border-dark-600/50">
                  <div className="text-dark-400 text-xs mb-1">{p.label}</div>
                  <div className="text-white text-sm font-medium">{p.value}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      );
    }

    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <Settings className="w-16 h-16 text-dark-500 mx-auto mb-4" />
          <div className="text-white text-lg font-semibold mb-1">
            {menuList.find((m) => m.key === activeMenu)?.label}
          </div>
          <div className="text-dark-400 text-sm">
            {menuList.find((m) => m.key === activeMenu)?.desc} - 功能开发中
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex gap-4 overflow-hidden">
      <Card className="w-56 flex-shrink-0 p-2 overflow-hidden">
        <div className="px-3 py-2 border-b border-dark-600/50 mb-2">
          <div className="text-white font-semibold text-sm">系统设置</div>
          <div className="text-dark-400 text-xs">System Management</div>
        </div>
        <div className="space-y-1 overflow-auto h-[calc(100%-48px)]">
          {menuList.map((menu) => {
            const Icon = menu.icon;
            const isActive = activeMenu === menu.key;
            return (
              <button
                key={menu.key}
                onClick={() => setActiveMenu(menu.key)}
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-left transition-all group',
                  isActive
                    ? 'bg-gradient-to-r from-rail-600/30 to-rail-500/10 text-rail-400 border border-rail-500/30'
                    : 'text-dark-200 hover:bg-dark-700/50 hover:text-cyan-400 border border-transparent'
                )}
              >
                <Icon className={cn('w-4 h-4', isActive ? 'text-rail-400' : 'group-hover:text-cyan-400')} />
                <span className="text-sm font-medium flex-1">{menu.label}</span>
                {isActive && <ChevronRight className="w-4 h-4" />}
              </button>
            );
          })}
        </div>
      </Card>

      <div className="flex-1 overflow-auto">
        <div className="mb-4">
          <div className="flex items-center gap-2 text-sm">
            <Settings className="w-4 h-4 text-dark-400" />
            <span className="text-dark-400">系统管理</span>
            <ChevronRight className="w-4 h-4 text-dark-500" />
            <span className="text-white font-medium">
              {menuList.find((m) => m.key === activeMenu)?.label}
            </span>
          </div>
        </div>
        {renderContent()}
      </div>
    </div>
  );
}
