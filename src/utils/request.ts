import type { ApiResponse } from '@/types';
import { useAuthStore } from '@/store/useAuthStore';

// API 基础地址
const BASE_URL = 'http://localhost:3001/api';

// 请求超时时间（毫秒）
const TIMEOUT = 15000;

// 请求配置接口
interface RequestConfig extends RequestInit {
  // URL 查询参数
  params?: Record<string, unknown>;
  // 是否显示加载状态
  showLoading?: boolean;
  // 是否显示错误提示
  showError?: boolean;
  // 请求超时时间
  timeout?: number;
}

// 自定义错误类
class RequestError extends Error {
  // HTTP 状态码
  status?: number;
  // 业务错误码
  code?: number;
  // 原始响应数据
  data?: unknown;

  constructor(message: string, options?: { status?: number; code?: number; data?: unknown }) {
    super(message);
    this.name = 'RequestError';
    this.status = options?.status;
    this.code = options?.code;
    this.data = options?.data;
  }
}

/**
 * 将对象转换为 URL 查询字符串
 * @param params 查询参数对象
 * @returns 查询字符串（不包含 ?）
 */
const buildQueryString = (params: Record<string, unknown>): string => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (Array.isArray(value)) {
        value.forEach((item) => {
          searchParams.append(key, String(item));
        });
      } else {
        searchParams.append(key, String(value));
      }
    }
  });

  return searchParams.toString();
};

/**
 * 获取认证令牌
 * @returns Bearer Token 字符串
 */
const getAuthToken = (): string | null => {
  const token = useAuthStore.getState().token;
  return token ? `Bearer ${token}` : null;
};

/**
 * 处理 HTTP 响应错误
 * @param response 原始 Response 对象
 * @throws RequestError
 */
const handleHttpError = (response: Response): void => {
  if (!response.ok) {
    const statusMessages: Record<number, string> = {
      400: '请求参数错误',
      401: '未授权，请重新登录',
      403: '没有权限访问',
      404: '请求的资源不存在',
      405: '请求方法不允许',
      408: '请求超时',
      429: '请求过于频繁',
      500: '服务器内部错误',
      502: '网关错误',
      503: '服务不可用',
      504: '网关超时',
    };

    const message = statusMessages[response.status] || `请求失败（${response.status}）`;
    throw new RequestError(message, { status: response.status });
  }
};

/**
 * 处理业务响应错误
 * @param data 响应数据
 * @throws RequestError
 */
const handleBusinessError = <T>(data: ApiResponse<T>): T => {
  if (data.code !== 0 && data.code !== 200) {
    // 401 表示未授权，清除登录状态
    if (data.code === 401) {
      useAuthStore.getState().logout();
    }

    throw new RequestError(data.message || '请求失败', { code: data.code, data: data.data });
  }

  return data.data;
};

/**
 * 统一错误处理
 * @param error 错误对象
 * @param showError 是否显示错误提示
 * @throws RequestError
 */
const handleError = (error: unknown, showError: boolean = true): never => {
  let requestError: RequestError;

  if (error instanceof RequestError) {
    requestError = error;
  } else if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
    requestError = new RequestError('网络连接失败，请检查网络', { status: 0 });
  } else if (error instanceof DOMException && error.name === 'AbortError') {
    requestError = new RequestError('请求超时', { status: 408 });
  } else if (error instanceof Error) {
    requestError = new RequestError(error.message);
  } else {
    requestError = new RequestError('未知错误');
  }

  if (showError) {
    console.error(`[请求错误] ${requestError.message}`, requestError);
  }

  throw requestError;
};

/**
 * 基础请求方法
 * @param url 请求地址（相对地址或完整 URL）
 * @param config 请求配置
 * @returns 响应数据
 */
export const request = async <T = unknown>(
  url: string,
  config: RequestConfig = {},
): Promise<T> => {
  const {
    params,
    showLoading = false,
    showError = true,
    timeout = TIMEOUT,
    headers,
    body,
    method = 'GET',
    ...restConfig
  } = config;

  try {
    // 构建完整 URL
    let fullUrl = url.startsWith('http') ? url : `${BASE_URL}${url.startsWith('/') ? url : `/${url}`}`;

    // 添加查询参数
    if (params && Object.keys(params).length > 0) {
      const queryString = buildQueryString(params);
      if (queryString) {
        fullUrl += (fullUrl.includes('?') ? '&' : '?') + queryString;
      }
    }

    // 构建请求头
    const requestHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(headers as Record<string, string>),
    };

    // 添加认证头
    const token = getAuthToken();
    if (token) {
      requestHeaders['Authorization'] = token;
    }

    // 创建 AbortController 用于超时控制
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      // 显示加载状态（可根据需要接入全局 loading 状态）
      if (showLoading) {
        // TODO: 接入全局 loading 状态管理
        console.log(`[请求开始] ${method} ${fullUrl}`);
      }

      // 发送请求
      const response = await fetch(fullUrl, {
        method,
        headers: requestHeaders,
        body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
        ...restConfig,
      });

      // 处理 HTTP 错误
      handleHttpError(response);

      // 解析响应数据
      const data: ApiResponse<T> = await response.json();

      // 处理业务错误并返回数据
      return handleBusinessError(data);
    } finally {
      clearTimeout(timeoutId);

      if (showLoading) {
        console.log(`[请求结束] ${method} ${fullUrl}`);
      }
    }
  } catch (error) {
    return handleError(error, showError);
  }
};

/**
 * GET 请求方法
 * @param url 请求地址
 * @param params 查询参数
 * @param config 额外配置
 * @returns 响应数据
 */
export const get = <T = unknown>(
  url: string,
  params?: Record<string, unknown>,
  config: Omit<RequestConfig, 'method' | 'body' | 'params'> = {},
): Promise<T> => {
  return request<T>(url, { ...config, method: 'GET', params });
};

/**
 * POST 请求方法
 * @param url 请求地址
 * @param data 请求体数据
 * @param config 额外配置
 * @returns 响应数据
 */
export const post = <T = unknown>(
  url: string,
  data?: unknown,
  config: Omit<RequestConfig, 'method' | 'body'> = {},
): Promise<T> => {
  return request<T>(url, { ...config, method: 'POST', body: data as BodyInit });
};

/**
 * PUT 请求方法
 * @param url 请求地址
 * @param data 请求体数据
 * @param config 额外配置
 * @returns 响应数据
 */
export const put = <T = unknown>(
  url: string,
  data?: unknown,
  config: Omit<RequestConfig, 'method' | 'body'> = {},
): Promise<T> => {
  return request<T>(url, { ...config, method: 'PUT', body: data as BodyInit });
};

/**
 * DELETE 请求方法
 * @param url 请求地址
 * @param params 查询参数
 * @param config 额外配置
 * @returns 响应数据
 */
export const del = <T = unknown>(
  url: string,
  params?: Record<string, unknown>,
  config: Omit<RequestConfig, 'method' | 'body' | 'params'> = {},
): Promise<T> => {
  return request<T>(url, { ...config, method: 'DELETE', params });
};

/**
 * PATCH 请求方法
 * @param url 请求地址
 * @param data 请求体数据
 * @param config 额外配置
 * @returns 响应数据
 */
export const patch = <T = unknown>(
  url: string,
  data?: unknown,
  config: Omit<RequestConfig, 'method' | 'body'> = {},
): Promise<T> => {
  return request<T>(url, { ...config, method: 'PATCH', body: data as BodyInit });
};

/**
 * 上传文件方法
 * @param url 请求地址
 * @param formData FormData 对象
 * @param config 额外配置
 * @returns 响应数据
 */
export const upload = <T = unknown>(
  url: string,
  formData: FormData,
  config: Omit<RequestConfig, 'method' | 'body' | 'headers'> = {},
): Promise<T> => {
  return request<T>(url, {
    ...config,
    method: 'POST',
    body: formData,
    headers: {},
  });
};

export default request;
