import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar, { type UserRole } from './Sidebar';
import Header from './Header';

interface MainLayoutProps {
  role?: UserRole;
  userName?: string;
  onLogout?: () => void;
}

export default function MainLayout({
  role = 'admin',
  userName = '张管理员',
  onLogout,
}: MainLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-dark-950">
      <Sidebar
        role={role}
        collapsed={sidebarCollapsed}
        onCollapsedChange={setSidebarCollapsed}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          userName={userName}
          userRole={role}
          onLogout={onLogout}
        />
        <main className="flex-1 overflow-auto p-6 bg-gradient-dark bg-grid">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
