import type { RoomLock } from '@/types/roomLock';
import { addDays, formatDate } from '@/utils/date';

export const mockRoomLocks: RoomLock[] = [
  {
    id: 'lock001',
    roomId: 'r003',
    roomName: '豪华双人间',
    roomNumber: 'B201',
    type: 'maintenance',
    typeText: '维修',
    startDate: formatDate(addDays(new Date(), 2), 'YYYY-MM-DD'),
    endDate: formatDate(addDays(new Date(), 4), 'YYYY-MM-DD'),
    days: 2,
    reason: '空调维修保养',
    createdAt: formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss')
  },
  {
    id: 'lock002',
    roomId: 'r001',
    roomName: '标准单人间',
    roomNumber: 'A101',
    type: 'cleaning',
    typeText: '深度清洁',
    startDate: formatDate(addDays(new Date(), 5), 'YYYY-MM-DD'),
    endDate: formatDate(addDays(new Date(), 6), 'YYYY-MM-DD'),
    days: 1,
    reason: '深度消毒',
    createdAt: formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss')
  }
];
