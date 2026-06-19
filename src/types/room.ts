export type RoomStatus = 'available' | 'occupied' | 'cleaning' | 'maintenance';

export type RoomType = 'standard' | 'deluxe' | 'suite' | 'villa';

export interface Room {
  id: string;
  name: string;
  roomNumber: string;
  type: RoomType;
  typeName: string;
  pricePerDay: number;
  capacity: number;
  area: number;
  features: string[];
  status: RoomStatus;
  description: string;
  image: string;
}

export interface RoomOccupancy {
  roomId: string;
  date: string;
  bookingId: string | null;
  status: RoomStatus;
}
