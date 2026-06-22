/**
 * 数字格式化工具函数
 * @param num 要格式化的数字
 * @param decimals 保留小数位数，默认为0
 * @returns 格式化后的字符串，如 1,234,567 或 1,234,567.89
 */
export const formatNumber = (num: number, decimals: number = 0): string => {
  if (isNaN(num) || num === null || num === undefined) {
    return '0';
  }

  const fixedNum = num.toFixed(decimals);
  const parts = fixedNum.split('.');
  const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const decimalPart = parts[1] ? `.${parts[1]}` : '';

  return integerPart + decimalPart;
};

/**
 * 货币格式化工具函数
 * @param amount 金额数值
 * @param currency 货币符号，默认为人民币 ¥
 * @param decimals 保留小数位数，默认为2
 * @returns 格式化后的货币字符串，如 ¥1,234.56
 */
export const formatCurrency = (
  amount: number,
  currency: string = '¥',
  decimals: number = 2,
): string => {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return `${currency}0.00`;
  }

  const formattedNumber = formatNumber(Math.abs(amount), decimals);
  const sign = amount < 0 ? '-' : '';

  return `${sign}${currency}${formattedNumber}`;
};

/**
 * 时间格式化工具函数（HH:mm:ss 或 HH:mm）
 * @param date 日期对象、时间戳或时间字符串
 * @param showSeconds 是否显示秒数，默认为 true
 * @returns 格式化后的时间字符串，如 14:30:45 或 14:30
 */
export const formatTime = (
  date: Date | number | string,
  showSeconds: boolean = true,
): string => {
  let d: Date;

  if (date instanceof Date) {
    d = date;
  } else if (typeof date === 'number') {
    d = new Date(date);
  } else if (typeof date === 'string') {
    d = new Date(date);
  } else {
    return '--:--:--';
  }

  if (isNaN(d.getTime())) {
    return '--:--:--';
  }

  const hours = d.getHours().toString().padStart(2, '0');
  const minutes = d.getMinutes().toString().padStart(2, '0');
  const seconds = d.getSeconds().toString().padStart(2, '0');

  return showSeconds ? `${hours}:${minutes}:${seconds}` : `${hours}:${minutes}`;
};

/**
 * 日期格式化工具函数
 * @param date 日期对象、时间戳或日期字符串
 * @param format 格式化模式，默认为 YYYY-MM-DD
 *   支持的占位符：
 *   - YYYY: 4位年份
 *   - MM: 2位月份
 *   - DD: 2位日期
 *   - HH: 2位小时
 *   - mm: 2位分钟
 *   - ss: 2位秒数
 * @returns 格式化后的日期字符串
 */
export const formatDate = (
  date: Date | number | string,
  format: string = 'YYYY-MM-DD',
): string => {
  let d: Date;

  if (date instanceof Date) {
    d = date;
  } else if (typeof date === 'number') {
    d = new Date(date);
  } else if (typeof date === 'string') {
    d = new Date(date);
  } else {
    return format.replace(/YYYY|MM|DD|HH|mm|ss/g, '--');
  }

  if (isNaN(d.getTime())) {
    return format.replace(/YYYY|MM|DD|HH|mm|ss/g, '--');
  }

  const year = d.getFullYear().toString();
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  const hours = d.getHours().toString().padStart(2, '0');
  const minutes = d.getMinutes().toString().padStart(2, '0');
  const seconds = d.getSeconds().toString().padStart(2, '0');

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
};

/**
 * 百分比格式化工具函数
 * @param value 百分比数值（可以是 0-1 的小数或 0-100 的整数）
 * @param decimals 保留小数位数，默认为1
 * @param autoDetect 是否自动检测数值范围，默认为 true
 *   - true: value <= 1 时视为小数比例，自动乘以 100
 *   - false: 直接将 value 视为百分比数值
 * @returns 格式化后的百分比字符串，如 85.6%
 */
export const formatPercent = (
  value: number,
  decimals: number = 1,
  autoDetect: boolean = true,
): string => {
  if (isNaN(value) || value === null || value === undefined) {
    return '0%';
  }

  let percentValue = value;

  // 自动检测是否需要乘以 100
  if (autoDetect && value <= 1 && value >= -1) {
    percentValue = value * 100;
  }

  return `${percentValue.toFixed(decimals)}%`;
};

/**
 * 相对时间格式化
 * @param date 日期对象、时间戳或日期字符串
 * @returns 相对时间字符串，如"5分钟前"、"2小时前"、"昨天"等
 */
export const formatRelativeTime = (date: Date | number | string): string => {
  let d: Date;

  if (date instanceof Date) {
    d = date;
  } else if (typeof date === 'number') {
    d = new Date(date);
  } else if (typeof date === 'string') {
    d = new Date(date);
  } else {
    return '未知时间';
  }

  if (isNaN(d.getTime())) {
    return '未知时间';
  }

  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) {
    return diffSec <= 0 ? '刚刚' : `${diffSec}秒前`;
  }

  if (diffMin < 60) {
    return `${diffMin}分钟前`;
  }

  if (diffHour < 24) {
    return `${diffHour}小时前`;
  }

  if (diffDay === 1) {
    return '昨天';
  }

  if (diffDay < 7) {
    return `${diffDay}天前`;
  }

  if (diffDay < 30) {
    const weeks = Math.floor(diffDay / 7);
    return `${weeks}周前`;
  }

  if (diffDay < 365) {
    const months = Math.floor(diffDay / 30);
    return `${months}个月前`;
  }

  const years = Math.floor(diffDay / 365);
  return `${years}年前`;
};

/**
 * 文件大小格式化
 * @param bytes 字节数
 * @param decimals 保留小数位数，默认为2
 * @returns 格式化后的文件大小字符串，如 1.25 MB
 */
export const formatFileSize = (bytes: number, decimals: number = 2): string => {
  if (isNaN(bytes) || bytes === null || bytes === undefined || bytes === 0) {
    return '0 B';
  }

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(decimals))} ${sizes[i]}`;
};

/**
 * 列车状态格式化
 * @param status 列车状态
 * @returns 中文状态描述
 */
export const formatTrainStatus = (status: string): string => {
  const statusMap: Record<string, string> = {
    running: '运行中',
    arrived: '已到站',
    delayed: '晚点',
    boarding: '正在检票',
    cancelled: '已取消',
    maintenance: '维护中',
  };

  return statusMap[status] || status;
};

/**
 * 座位类型格式化
 * @param seatType 座位类型代码
 * @returns 中文座位类型描述
 */
export const formatSeatType = (seatType: string): string => {
  const seatMap: Record<string, string> = {
    business: '商务座',
    first: '一等座',
    second: '二等座',
    standing: '无座',
  };

  return seatMap[seatType] || seatType;
};
