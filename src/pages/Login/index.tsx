import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import {
  TrainFront,
  User,
  Lock,
  Shield,
  RefreshCw,
  Eye,
  EyeOff,
  Rocket,
  Cpu,
  Gauge,
  Network,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/components/Layout/Sidebar';

const roles: { value: UserRole; label: string }[] = [
  { value: 'passenger', label: '旅客' },
  { value: 'crew', label: '乘务员' },
  { value: 'dispatcher', label: '调度员' },
  { value: 'admin', label: '管理员' },
];

const features = [
  { icon: Rocket, label: '智能调度', desc: 'AI 辅助决策' },
  { icon: Cpu, label: '实时监控', desc: '全链路感知' },
  { icon: Gauge, label: '高效运营', desc: '数据驱动' },
  { icon: Network, label: '互联互通', desc: '多系统协同' },
];

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading, error, isAuthenticated, clearError } = useAuthStore();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('admin');
  const [captcha, setCaptcha] = useState('');
  const [captchaCode, setCaptchaCode] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [mounted, setMounted] = useState(false);

  const from = (location.state as { from?: string })?.from || '/dashboard';

  useEffect(() => {
    setMounted(true);
    generateCaptcha();
  }, []);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => clearError(), 3000);
      return () => clearTimeout(timer);
    }
  }, [error, clearError]);

  const generateCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(code);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username || !password) {
      return;
    }

    if (captcha.toUpperCase() !== captchaCode.toUpperCase()) {
      setCaptcha('');
      generateCaptcha();
      return;
    }

    const success = await login({ username, password, role });
    if (success) {
      navigate(from, { replace: true });
    }
  };

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-dark-950 bg-grid">
      <div className="absolute inset-0 bg-gradient-to-br from-dark-900 via-dark-950 to-dark-900" />
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-rail-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />

      <svg className="absolute bottom-0 left-0 w-full h-64 opacity-20" viewBox="0 0 1200 200" preserveAspectRatio="none">
        <defs>
          <linearGradient id="trackGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0" />
            <stop offset="50%" stopColor="#06b6d4" stopOpacity="1" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0,160 Q300,140 600,160 T1200,160" fill="none" stroke="url(#trackGrad)" strokeWidth="3" />
        <path d="M0,175 Q300,155 600,175 T1200,175" fill="none" stroke="url(#trackGrad)" strokeWidth="3" />
        {Array.from({ length: 20 }).map((_, i) => (
          <line
            key={i}
            x1={i * 60 + 10}
            y1={158 + (i % 2 === 0 ? 0 : 2)}
            x2={i * 60 + 10}
            y2={177 + (i % 2 === 0 ? 0 : 2)}
            stroke="#06b6d4"
            strokeWidth="2"
            opacity="0.6"
          />
        ))}
      </svg>

      <svg className="absolute top-20 right-10 w-72 h-32 opacity-15" viewBox="0 0 300 100">
        <g fill="none" stroke="#dc2626" strokeWidth="2">
          <ellipse cx="60" cy="50" rx="50" ry="25" />
          <ellipse cx="150" cy="50" rx="40" ry="20" />
          <ellipse cx="230" cy="50" rx="30" ry="15" />
          <path d="M0,50 L10,50 M290,50 L300,50" strokeWidth="3" />
          <circle cx="35" cy="75" r="5" fill="#dc2626" />
          <circle cx="85" cy="75" r="5" fill="#dc2626" />
          <circle cx="130" cy="70" r="4" fill="#dc2626" />
          <circle cx="170" cy="70" r="4" fill="#dc2626" />
        </g>
      </svg>

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div
          className={cn(
            'w-full max-w-6xl bg-gradient-to-br from-dark-800/60 via-dark-900/70 to-dark-800/60 backdrop-blur-2xl rounded-2xl border border-dark-600/50 shadow-2xl overflow-hidden transition-all duration-700',
            mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          )}
          style={{ boxShadow: '0 25px 80px -20px rgba(6, 182, 212, 0.2), 0 25px 80px -20px rgba(220, 38, 38, 0.1)' }}
        >
          <div className="flex flex-col lg:flex-row">
            <div
              className={cn(
                'relative lg:w-1/2 p-8 lg:p-12 bg-gradient-to-br from-dark-800/80 to-dark-900/60 transition-all duration-700 delay-100',
                mounted ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'
              )}
            >
              <div className="absolute top-0 left-0 w-32 h-32 border-l-2 border-t-2 border-cyan-500/40 rounded-tl-2xl" />
              <div className="absolute bottom-0 left-0 w-32 h-32 border-l-2 border-b-2 border-rail-500/40 rounded-bl-2xl" />

              <div className="relative">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-rail-500 to-rail-700 flex items-center justify-center shadow-glow-rail">
                    <TrainFront className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white tracking-wider">高铁智慧</h2>
                    <p className="text-cyan-400 text-sm">Railway Intelligence Platform</p>
                  </div>
                </div>

                <h1 className="text-3xl lg:text-4xl font-bold text-white mb-3 leading-tight">
                  高铁智慧客运与
                  <br />
                  <span className="text-gradient-rail glow-text">调度管理平台</span>
                </h1>
                <p className="text-dark-200 text-base mb-8 leading-relaxed">
                  融合人工智能、大数据、物联网技术，为高速铁路客运服务与调度指挥提供一体化智能解决方案
                </p>

                <div className="grid grid-cols-2 gap-4">
                  {features.map((feature, idx) => {
                    const Icon = feature.icon;
                    return (
                      <div
                        key={feature.label}
                        className={cn(
                          'group p-4 rounded-xl bg-dark-700/30 border border-dark-600/30 hover:border-cyan-500/30 hover:bg-dark-700/50 transition-all duration-300',
                          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                        )}
                        style={{ transitionDelay: `${200 + idx * 100}ms` }}
                      >
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 to-cyan-600/10 flex items-center justify-center mb-3 group-hover:from-cyan-500/30 group-hover:to-cyan-600/20 transition-all">
                          <Icon className="w-5 h-5 text-cyan-400" />
                        </div>
                        <div className="text-white font-semibold text-sm mb-0.5">{feature.label}</div>
                        <div className="text-dark-300 text-xs">{feature.desc}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div
              className={cn(
                'lg:w-1/2 p-8 lg:p-12 transition-all duration-700 delay-200',
                mounted ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'
              )}
            >
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-2">欢迎登录</h2>
                <p className="text-dark-300 text-sm">请输入您的账号信息以继续</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div
                  className={cn(
                    'transition-all duration-500 delay-300',
                    mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  )}
                >
                  <label className="block text-dark-200 text-sm font-medium mb-2">用户名</label>
                  <div className="relative group">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-300 group-focus-within:text-cyan-400 transition-colors" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="请输入用户名"
                      className="w-full h-11 pl-11 pr-4 bg-dark-800/60 border border-dark-600 rounded-lg text-white placeholder-dark-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-all"
                    />
                  </div>
                </div>

                <div
                  className={cn(
                    'transition-all duration-500 delay-400',
                    mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  )}
                >
                  <label className="block text-dark-200 text-sm font-medium mb-2">密码</label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-300 group-focus-within:text-cyan-400 transition-colors" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="请输入密码"
                      className="w-full h-11 pl-11 pr-11 bg-dark-800/60 border border-dark-600 rounded-lg text-white placeholder-dark-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-300 hover:text-cyan-400 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div
                  className={cn(
                    'transition-all duration-500 delay-500',
                    mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  )}
                >
                  <label className="block text-dark-200 text-sm font-medium mb-2">角色选择</label>
                  <div className="relative group">
                    <Shield className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-300 group-focus-within:text-cyan-400 transition-colors pointer-events-none" />
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as UserRole)}
                      className="w-full h-11 pl-11 pr-10 bg-dark-800/60 border border-dark-600 rounded-lg text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-all appearance-none cursor-pointer"
                    >
                      {roles.map((r) => (
                        <option key={r.value} value={r.value} className="bg-dark-800">
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div
                  className={cn(
                    'transition-all duration-500 delay-600',
                    mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  )}
                >
                  <label className="block text-dark-200 text-sm font-medium mb-2">验证码</label>
                  <div className="flex gap-3">
                    <div className="relative group flex-1">
                      <input
                        type="text"
                        value={captcha}
                        onChange={(e) => setCaptcha(e.target.value)}
                        placeholder="请输入验证码"
                        maxLength={4}
                        className="w-full h-11 px-4 bg-dark-800/60 border border-dark-600 rounded-lg text-white placeholder-dark-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-all uppercase tracking-widest"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={generateCaptcha}
                      className="h-11 px-4 flex items-center gap-2 bg-dark-700/60 border border-dark-600 rounded-lg text-white hover:bg-dark-700 hover:border-cyan-500/50 transition-all"
                      title="刷新验证码"
                    >
                      <span className="font-mono text-lg font-bold tracking-widest text-gradient-cyan select-none" style={{ letterSpacing: '0.2em' }}>
                        {captchaCode}
                      </span>
                      <RefreshCw className="w-4 h-4 text-dark-300 hover:text-cyan-400" />
                    </button>
                  </div>
                </div>

                <div
                  className={cn(
                    'flex items-center justify-between transition-all duration-500 delay-700',
                    mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  )}
                >
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="w-4 h-4 rounded border-dark-600 bg-dark-800 text-cyan-500 focus:ring-cyan-500/30 cursor-pointer"
                    />
                    <span className="text-dark-300 text-sm group-hover:text-white transition-colors">记住密码</span>
                  </label>
                  <button type="button" className="text-cyan-400 text-sm hover:text-cyan-300 transition-colors">
                    忘记密码?
                  </button>
                </div>

                {error && (
                  <div
                    className={cn(
                      'px-4 py-2.5 rounded-lg bg-rail-500/10 border border-rail-500/30 text-rail-400 text-sm transition-all duration-300'
                    )}
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className={cn(
                    'w-full h-12 rounded-lg font-semibold text-white relative overflow-hidden transition-all duration-500 delay-800',
                    mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
                    isLoading
                      ? 'bg-dark-700 cursor-not-allowed'
                      : 'bg-gradient-to-r from-rail-600 via-rail-500 to-rail-600 hover:shadow-glow-rail hover:scale-[1.02] active:scale-[0.98]'
                  )}
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        登录中...
                      </>
                    ) : (
                      '登 录'
                    )}
                  </span>
                  {!isLoading && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-700" />
                  )}
                </button>
              </form>

              <div className="mt-8 pt-6 border-t border-dark-700/50">
                <p className="text-dark-400 text-xs text-center">
                  管理员: admin/admin123 &nbsp;|&nbsp; 调度员: dispatcher/disp123 &nbsp;|&nbsp; 乘务员: crew/crew123 &nbsp;|&nbsp; 旅客: passenger/pass123
                </p>
              </div>
            </div>
          </div>

          <div className="px-8 py-4 border-t border-dark-700/50 bg-dark-900/40">
            <p className="text-dark-400 text-xs text-center">
              © 2024 高铁智慧客运与调度管理平台 Railway Intelligence Platform. All Rights Reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
