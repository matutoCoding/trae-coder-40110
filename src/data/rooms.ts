import type { Room } from '@/types/room';

export const mockRooms: Room[] = [
  {
    id: 'r001',
    name: '标准单人间',
    roomNumber: 'A101',
    type: 'standard',
    typeName: '标准间',
    pricePerDay: 88,
    capacity: 1,
    area: 8,
    features: ['空调', '软垫', '定时喂食'],
    status: 'occupied',
    description: '温馨舒适的标准单人间，适合中小型犬和猫咪',
    image: 'https://picsum.photos/id/237/600/400'
  },
  {
    id: 'r002',
    name: '标准单人间',
    roomNumber: 'A102',
    type: 'standard',
    typeName: '标准间',
    pricePerDay: 88,
    capacity: 1,
    area: 8,
    features: ['空调', '软垫', '定时喂食'],
    status: 'available',
    description: '温馨舒适的标准单人间，适合中小型犬和猫咪',
    image: 'https://picsum.photos/id/659/600/400'
  },
  {
    id: 'r003',
    name: '豪华双人间',
    roomNumber: 'B201',
    type: 'deluxe',
    typeName: '豪华间',
    pricePerDay: 168,
    capacity: 2,
    area: 15,
    features: ['独立空调', '大软垫', '定时喂食', '每日遛弯', '监控'],
    status: 'occupied',
    description: '宽敞豪华的双人间，适合多只宠物或大型犬',
    image: 'https://picsum.photos/id/718/600/400'
  },
  {
    id: 'r004',
    name: '豪华双人间',
    roomNumber: 'B202',
    type: 'deluxe',
    typeName: '豪华间',
    pricePerDay: 168,
    capacity: 2,
    area: 15,
    features: ['独立空调', '大软垫', '定时喂食', '每日遛弯', '监控'],
    status: 'cleaning',
    description: '宽敞豪华的双人间，适合多只宠物或大型犬',
    image: 'https://picsum.photos/id/783/600/400'
  },
  {
    id: 'r005',
    name: '家庭套房',
    roomNumber: 'C301',
    type: 'suite',
    typeName: '套房',
    pricePerDay: 288,
    capacity: 4,
    area: 25,
    features: ['独立客厅', '卧室区', '游乐区', '24h监控', '专属管家', '每日遛弯2次'],
    status: 'available',
    description: '家庭式套房，适合多宠家庭入住，配备专属管家服务',
    image: 'https://picsum.photos/id/1025/600/400'
  },
  {
    id: 'r006',
    name: '宠物别墅',
    roomNumber: 'V1',
    type: 'villa',
    typeName: '别墅',
    pricePerDay: 588,
    capacity: 6,
    area: 50,
    features: ['独立院子', '泳池', '游乐设施', '24h专属管家', 'SPA服务', '定制食谱'],
    status: 'occupied',
    description: '顶级宠物别墅，带独立院子和泳池，尊享皇室级服务',
    image: 'https://picsum.photos/id/1039/600/400'
  },
  {
    id: 'r007',
    name: '标准单人间',
    roomNumber: 'A103',
    type: 'standard',
    typeName: '标准间',
    pricePerDay: 88,
    capacity: 1,
    area: 8,
    features: ['空调', '软垫', '定时喂食'],
    status: 'available',
    description: '温馨舒适的标准单人间，适合中小型犬和猫咪',
    image: 'https://picsum.photos/id/1015/600/400'
  },
  {
    id: 'r008',
    name: '豪华双人间',
    roomNumber: 'B203',
    type: 'deluxe',
    typeName: '豪华间',
    pricePerDay: 168,
    capacity: 2,
    area: 15,
    features: ['独立空调', '大软垫', '定时喂食', '每日遛弯', '监控'],
    status: 'maintenance',
    description: '宽敞豪华的双人间，适合多只宠物或大型犬',
    image: 'https://picsum.photos/id/1018/600/400'
  }
];

export const getRoomStatusText = (status: string): string => {
  const map: Record<string, string> = {
    available: '空闲',
    occupied: '已占用',
    cleaning: '清洁中',
    maintenance: '维护中'
  };
  return map[status] || status;
};
