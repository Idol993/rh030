import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Monitor,
  Ticket,
  Train,
  QrCode,
  HeartHandshake,
  BarChart3,
  ShieldCheck,
  Settings,
  ChevronLeft,
  ChevronRight,
  TrainFront,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type UserRole = 'passenger' | 'crew' | 'dispatcher' | 'admin';

interface MenuItem {
  path: string;
  label: string;
  icon: React.ElementType;
  roles: UserRole[];
}

const menuItems: MenuItem[] = [
  {
    path: '/dashboard',
    label: '指挥大屏',
    icon: Monitor,
    roles: ['dispatcher', 'admin'],
  },
  {
    path: '/tickets',
    label: '票务管理',
    icon: Ticket,
    roles: ['passenger', 'crew', 'dispatcher', 'admin'],
  },
  {
    path: '/dispatch',
    label: '列车调度',
    icon: Train,
    roles: ['dispatcher', 'admin'],
  },
  {
    path: '/gate',
    label: '进出站核验',
    icon: QrCode,
    roles: ['crew', 'dispatcher', 'admin'],
  },
  {
    path: '/service',
    label: '服务管理',
    icon: HeartHandshake,
    roles: ['passenger', 'crew', 'dispatcher', 'admin'],
  },
  {
    path: '/analytics',
    label: '运营分析',
    icon: BarChart3,
    roles: ['dispatcher', 'admin'],
  },
  {
    path: '/credit',
    label: '信用管理',
    icon: ShieldCheck,
    roles: ['passenger', 'dispatcher', 'admin'],
  },
  {
    path: '/system',
    label: '系统管理',
    icon: Settings,
    roles: ['admin'],
  },
];

interface SidebarProps {
  role?: UserRole;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}

export default function Sidebar({
  role = 'admin',
  collapsed: controlledCollapsed,
  onCollapsedChange,
}: SidebarProps) {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const collapsed = controlledCollapsed ?? internalCollapsed;
  const location = useLocation();

  const toggleCollapsed = () => {
    const newValue = !collapsed;
    if (onCollapsedChange) {
      onCollapsedChange(newValue);
    } else {
      setInternalCollapsed(newValue);
    }
  };

  const filteredMenuItems = menuItems.filter((item) => item.roles.includes(role));

  const getRoleLabel = (r: UserRole) => {
    const labels: Record<UserRole, string> = {
      passenger: '旅客',
      crew: '乘务员',
      dispatcher: '调度员',
      admin: '管理员',
    };
    return labels[r];
  };

  return (
    <aside
      className={cn(
        'h-full bg-gradient-to-b from-dark-800 to-dark-900 border-r border-dark-600 flex flex-col transition-all duration-300 ease-in-out',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      <div className="flex items-center justify-between p-4 border-b border-dark-600">
        <div className={cn('flex items-center gap-3', collapsed && 'justify-center w-full')}>
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-rail-500 to-rail-700 flex items-center justify-center shadow-glow-rail">
            <TrainFront className="w-6 h-6 text-white" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-white font-bold text-lg tracking-wide">高铁调度</span>
              <span className="text-dark-300 text-xs">智慧管理平台</span>
            </div>
          )}
        </div>
      </div>

      {!collapsed && (
        <div className="px-4 py-3 border-b border-dark-600">
          <div className="inline-flex items-center px-2.5 py-1 rounded-full bg-dark-700 text-xs text-cyan-400">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mr-1.5 animate-pulse" />
            {getRoleLabel(role)}
          </div>
        </div>
      )}

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {filteredMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname.startsWith(item.path);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group',
                collapsed && 'justify-center',
                isActive
                  ? 'bg-gradient-to-r from-rail-600/30 to-rail-500/10 text-rail-400 border border-rail-500/30 shadow-glow-rail'
                  : 'text-dark-200 hover:bg-dark-700/50 hover:text-cyan-400 border border-transparent'
              )}
            >
              <Icon
                className={cn(
                  'w-5 h-5 transition-all duration-200',
                  isActive ? 'text-rail-400' : 'group-hover:text-cyan-400'
                )}
              />
              {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
              {!collapsed && isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-rail-500 animate-pulse" />
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-dark-600">
        <button
          onClick={toggleCollapsed}
          className={cn(
            'w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-dark-300 hover:text-white hover:bg-dark-700/50 transition-all duration-200',
            collapsed && 'justify-center'
          )}
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <>
              <ChevronLeft className="w-5 h-5" />
              <span className="text-sm">收起菜单</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
