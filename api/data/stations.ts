export interface Station {
  name: string
  code: string
  province: string
  lat: number
  lng: number
  level: '特等站' | '一等站' | '二等站'
}

export const stations: Station[] = [
  { name: '北京南', code: 'VNP', province: '北京', lat: 39.8653, lng: 116.3785, level: '特等站' },
  { name: '上海虹桥', code: 'AOH', province: '上海', lat: 31.1944, lng: 121.3200, level: '特等站' },
  { name: '广州南', code: 'IZQ', province: '广东', lat: 22.9895, lng: 113.2644, level: '特等站' },
  { name: '深圳北', code: 'IOQ', province: '广东', lat: 22.6055, lng: 114.0246, level: '特等站' },
  { name: '杭州东', code: 'HGH', province: '浙江', lat: 30.2909, lng: 120.2138, level: '特等站' },
  { name: '南京南', code: 'NKH', province: '江苏', lat: 31.9702, lng: 118.7953, level: '特等站' },
  { name: '武汉', code: 'WHN', province: '湖北', lat: 30.6033, lng: 114.3233, level: '特等站' },
  { name: '成都东', code: 'ICW', province: '四川', lat: 30.6295, lng: 104.1849, level: '特等站' },
  { name: '重庆北', code: 'CUW', province: '重庆', lat: 29.6014, lng: 106.5750, level: '特等站' },
  { name: '西安北', code: 'EAY', province: '陕西', lat: 34.3731, lng: 108.9346, level: '特等站' },
  { name: '郑州东', code: 'ZAF', province: '河南', lat: 34.7546, lng: 113.7773, level: '特等站' },
  { name: '长沙南', code: 'CWQ', province: '湖南', lat: 28.1478, lng: 113.0647, level: '特等站' },
  { name: '合肥南', code: 'ENH', province: '安徽', lat: 31.8146, lng: 117.2930, level: '特等站' },
  { name: '福州', code: 'FZS', province: '福建', lat: 26.1056, lng: 119.3008, level: '一等站' },
  { name: '厦门北', code: 'XKS', province: '福建', lat: 24.6111, lng: 118.0419, level: '一等站' },
  { name: '青岛', code: 'QDK', province: '山东', lat: 36.0720, lng: 120.3288, level: '特等站' },
  { name: '济南西', code: 'JGK', province: '山东', lat: 36.6766, lng: 116.9046, level: '特等站' },
  { name: '天津西', code: 'TXP', province: '天津', lat: 39.1503, lng: 117.1528, level: '一等站' },
  { name: '石家庄', code: 'SJP', province: '河北', lat: 38.0022, lng: 114.4433, level: '特等站' },
  { name: '太原南', code: 'TNV', province: '山西', lat: 37.7847, lng: 112.5589, level: '一等站' },
  { name: '沈阳北', code: 'SBT', province: '辽宁', lat: 41.8057, lng: 123.4286, level: '特等站' },
  { name: '长春', code: 'CCT', province: '吉林', lat: 43.9099, lng: 125.3167, level: '特等站' },
  { name: '哈尔滨西', code: 'VAB', province: '黑龙江', lat: 45.7140, lng: 126.6218, level: '特等站' },
  { name: '南昌西', code: 'NXG', province: '江西', lat: 28.6475, lng: 115.8133, level: '特等站' },
  { name: '贵阳北', code: 'KQW', province: '贵州', lat: 26.6385, lng: 106.6344, level: '一等站' },
  { name: '昆明南', code: 'KMM', province: '云南', lat: 24.9025, lng: 102.7856, level: '特等站' },
  { name: '南宁东', code: 'NFZ', province: '广西', lat: 22.8178, lng: 108.4006, level: '特等站' },
  { name: '兰州西', code: 'LZJ', province: '甘肃', lat: 36.0943, lng: 103.6378, level: '一等站' },
  { name: '乌鲁木齐', code: 'WAR', province: '新疆', lat: 43.8262, lng: 87.5240, level: '特等站' },
  { name: '拉萨', code: 'LSO', province: '西藏', lat: 29.6520, lng: 91.1338, level: '二等站' },
]

export default stations
