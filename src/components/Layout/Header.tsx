import { useState, useEffect } from 'react';
import {
  Bell,
  Maximize,
  Minimize,
  LogOut,
  User,
  ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UserRole } from './Sidebar';

interface HeaderProps {
  userName?: string;
  userRole?: UserRole;
  onLogout?: () => void;
  unreadMessages?: number;
}

const roleLabels: Record<UserRole, string> = {
  passenger: '旅客',
  crew: '乘务员',
  dispatcher: '调度员',
  admin: '管理员',
};

export default function Header({
  userName = '张管理员',
  userRole = 'admin',
  onLogout,
  unreadMessages = 5,
}: HeaderProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleLogout = () => {
    onLogout?.();
    setShowUserMenu(false);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', { hour12: false });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short',
    });
  };

  return (
    <header className="h-16 bg-dark-800/80 backdrop-blur-sm border-b border-dark-600 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <div className="hidden md:flex flex-col">
          <span className="text-dark-300 text-xs">{formatDate(currentTime)}</span>
          <span className="text-cyan-400 font-mono text-lg font-bold glow-text">
            {formatTime(currentTime)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          className={cn(
            'relative p-2 rounded-lg transition-all duration-200',
            'text-dark-200 hover:text-cyan-400 hover:bg-dark-700/50'
          )}
          title="消息通知"
        >
          <Bell className="w-5 h-5" />
          {unreadMessages > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 rounded-full bg-rail-500 text-white text-xs font-bold flex items-center justify-center px-1 animate-pulse-fast">
              {unreadMessages > 99 ? '99+' : unreadMessages}
            </span>
          )}
        </button>

        <button
          onClick={toggleFullscreen}
          className={cn(
            'p-2 rounded-lg transition-all duration-200',
            'text-dark-200 hover:text-cyan-400 hover:bg-dark-700/50'
          )}
          title={isFullscreen ? '退出全屏' : '全屏显示'}
        >
          {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
        </button>

        <div className="w-px h-8 bg-dark-600 mx-1" />

        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className={cn(
              'flex items-center gap-3 px-3 py-1.5 rounded-lg transition-all duration-200',
              'hover:bg-dark-700/50',
              showUserMenu && 'bg-dark-700/50'
            )}
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rail-500 to-rail-700 flex items-center justify-center shadow-glow-rail">
              <User className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:flex flex-col items-start">
              <span className="text-white text-sm font-medium">{userName}</span>
              <span className="text-dark-300 text-xs">{roleLabels[userRole]}</span>
            </div>
            <ChevronDown
              className={cn(
                'w-4 h-4 text-dark-300 transition-transform duration-200',
                showUserMenu && 'rotate-180'
              )}
            />
          </button>

          {showUserMenu && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowUserMenu(false)}
              />
              <div className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-dark-700 border border-dark-600 shadow-xl overflow-hidden z-20">
                <div className="px-4 py-3 border-b border-dark-600">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rail-500 to-rail-700 flex items-center justify-center">
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-white font-medium">{userName}</p>
                      <p className="text-dark-300 text-sm">{roleLabels[userRole]}</p>
                    </div>
                  </div>
                </div>
                <div className="py-2">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-dark-200 hover:bg-dark-600/50 hover:text-rail-400 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm">退出登录</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
