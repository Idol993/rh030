export interface Alert {
  id: string
  type: '设备故障' | '列车晚点' | '客流激增' | '天气预警' | '安全事件'
  level: 'critical' | 'warning' | 'info'
  title: string
  description: string
  location: string
  trainNo?: string
  timestamp: string
  status: '待处理' | '处理中' | '已解决'
}

export const alerts: Alert[] = [
  {
    id: 'ALT001',
    type: '设备故障',
    level: 'critical',
    title: 'G1次列车制动系统异常',
    description: 'G1次列车CR400AF型动车组制动系统传感器报故障代码B-207，已启用备用制动系统',
    location: '济南西-徐州东区间',
    trainNo: 'G1',
    timestamp: '2026-06-22T08:15:30Z',
    status: '处理中',
  },
  {
    id: 'ALT002',
    type: '列车晚点',
    level: 'warning',
    title: 'G7次列车晚点25分钟',
    description: '因线路接触网临时检修，G7次列车预计晚点25分钟到达深圳北站',
    location: '南昌西-赣州西区段',
    trainNo: 'G7',
    timestamp: '2026-06-22T09:02:15Z',
    status: '待处理',
  },
  {
    id: 'ALT003',
    type: '客流激增',
    level: 'warning',
    title: '广州南站早高峰客流预警',
    description: '广州南站今日发送客流预计突破32万人次，较平日增长45%，建议增开临时列车',
    location: '广州南站',
    timestamp: '2026-06-22T06:30:00Z',
    status: '处理中',
  },
  {
    id: 'ALT004',
    type: '天气预警',
    level: 'warning',
    title: '华南地区暴雨红色预警',
    description: '广东、广西境内强降雨天气，部分区段限速160km/h运行，注意安全',
    location: '京广高铁南段',
    timestamp: '2026-06-22T05:45:00Z',
    status: '待处理',
  },
  {
    id: 'ALT005',
    type: '安全事件',
    level: 'critical',
    title: '上海虹桥站闸机异常',
    description: '上海虹桥站北进站口3号闸机读卡模块故障，已安排技术人员紧急维修',
    location: '上海虹桥站',
    timestamp: '2026-06-22T07:48:22Z',
    status: '已解决',
  },
  {
    id: 'ALT006',
    type: '设备故障',
    level: 'info',
    title: 'G12次列车厕所故障',
    description: 'G12次列车3号车厢卫生间冲水系统故障，已通知乘务组处理',
    location: '沈阳北-北京南',
    trainNo: 'G12',
    timestamp: '2026-06-22T10:05:12Z',
    status: '已解决',
  },
  {
    id: 'ALT007',
    type: '列车晚点',
    level: 'info',
    title: 'G15次列车晚点8分钟',
    description: 'G15次列车因太原南站旅客上下车延迟，预计晚点8分钟',
    location: '太原南站',
    trainNo: 'G15',
    timestamp: '2026-06-22T12:38:45Z',
    status: '已解决',
  },
  {
    id: 'ALT008',
    type: '客流激增',
    level: 'info',
    title: '杭州东站中转客流高峰',
    description: '杭州东站今日中转客流预计达8万人次，已增派工作人员引导',
    location: '杭州东站',
    timestamp: '2026-06-22T09:30:00Z',
    status: '处理中',
  },
  {
    id: 'ALT009',
    type: '天气预警',
    level: 'info',
    title: '华北地区高温预警',
    description: '北京、天津、河北等地气温达38℃以上，请注意车内空调设备运行状态',
    location: '京津城际、京沪高铁北段',
    timestamp: '2026-06-22T06:00:00Z',
    status: '待处理',
  },
  {
    id: 'ALT010',
    type: '安全事件',
    level: 'warning',
    title: '成都东站安检异常',
    description: '成都东站安检仪2号机检测到可疑物品，已启动应急预案并通知安保人员',
    location: '成都东站',
    timestamp: '2026-06-22T11:22:30Z',
    status: '处理中',
  },
]

export default alerts
