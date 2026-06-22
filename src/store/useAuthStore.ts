import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, LoginRequest, LoginResponse } from '@/types';

// 认证状态接口
interface AuthState {
  // 用户信息
  user: User | null;
  // 访问令牌
  token: string | null;
  // 是否已认证
  isAuthenticated: boolean;
  // 登录加载状态
  isLoading: boolean;
  // 登录错误信息
  error: string | null;
}

// 认证操作接口
interface AuthActions {
  // 登录方法
  login: (credentials: LoginRequest) => Promise<boolean>;
  // 登出方法
  logout: () => void;
  // 更新用户信息
  updateUser: (user: Partial<User>) => void;
  // 清除错误信息
  clearError: () => void;
  // 刷新令牌
  refreshToken: () => Promise<boolean>;
}

// 认证状态管理 Store
export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      // 初始状态
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // 登录方法
      login: async (credentials: LoginRequest): Promise<boolean> => {
        set({ isLoading: true, error: null });

        try {
          // 模拟 API 登录请求
          await new Promise((resolve) => setTimeout(resolve, 800));

          // 模拟验证账号密码
          if (credentials.username === 'admin' && credentials.password === 'admin123') {
            const mockResponse: LoginResponse = {
              user: {
                id: '1',
                username: 'admin',
                realName: '系统管理员',
                email: 'admin@railway.com',
                phone: '13800138000',
                role: 'admin',
                department: '信息技术部',
                createdAt: '2024-01-01T00:00:00Z',
                lastLoginAt: new Date().toISOString(),
              },
              token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock-token.' + Date.now(),
              expiresIn: 7200,
            };

            set({
              user: mockResponse.user,
              token: mockResponse.token,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });

            return true;
          }

          // 模拟普通用户登录
          if (credentials.username === 'operator' && credentials.password === 'operator123') {
            const mockResponse: LoginResponse = {
              user: {
                id: '2',
                username: 'operator',
                realName: '调度员张三',
                email: 'operator@railway.com',
                phone: '13900139000',
                role: 'operator',
                department: '调度指挥中心',
                createdAt: '2024-01-15T00:00:00Z',
                lastLoginAt: new Date().toISOString(),
              },
              token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.operator-token.' + Date.now(),
              expiresIn: 7200,
            };

            set({
              user: mockResponse.user,
              token: mockResponse.token,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });

            return true;
          }

          // 登录失败
          set({
            isLoading: false,
            error: '用户名或密码错误',
            isAuthenticated: false,
          });

          return false;
        } catch (error) {
          set({
            isLoading: false,
            error: error instanceof Error ? error.message : '登录失败，请稍后重试',
            isAuthenticated: false,
          });

          return false;
        }
      },

      // 登出方法
      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });

        // 清除本地存储
        localStorage.removeItem('auth-storage');
      },

      // 更新用户信息
      updateUser: (user: Partial<User>) => {
        const currentUser = get().user;
        if (currentUser) {
          set({
            user: { ...currentUser, ...user },
          });
        }
      },

      // 清除错误信息
      clearError: () => {
        set({ error: null });
      },

      // 刷新令牌
      refreshToken: async (): Promise<boolean> => {
        try {
          // 模拟刷新令牌请求
          await new Promise((resolve) => setTimeout(resolve, 500));

          const newToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.refreshed-token.' + Date.now();
          set({ token: newToken });

          return true;
        } catch {
          // 刷新失败，强制登出
          get().logout();
          return false;
        }
      },
    }),
    {
      // localStorage 持久化配置
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

export default useAuthStore;
