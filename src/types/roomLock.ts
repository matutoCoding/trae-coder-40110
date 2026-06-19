export type RoomLockType = 'maintenance' | 'cleaning' | 'reserved' | 'other';

export interface RoomLock {
  id: string;
  roomId: string;
  roomName: string;
  roomNumber: string;
  type: RoomLockType;
  typeText: string;
  startDate: string;
  endDate: string;
  days: number;
  reason?: string;
  createdAt: string;
}
