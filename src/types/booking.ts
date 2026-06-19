export type BookingStatus = 'pending' | 'confirmed' | 'checked_in' | 'completed' | 'cancelled';

export interface PetInfo {
  id: string;
  name: string;
  type: string;
  breed: string;
  age: number;
  weight: number;
  avatar: string;
}

export interface Booking {
  id: string;
  orderNo: string;
  petId: string;
  pet: PetInfo;
  roomId: string;
  roomName: string;
  roomNumber: string;
  checkInDate: string;
  checkOutDate: string;
  days: number;
  dailyPrice: number;
  baseAmount: number;
  status: BookingStatus;
  statusText: string;
  customerName: string;
  customerPhone: string;
  specialRequirements?: string;
  recurringRuleId?: string;
  createdAt: string;
}

export type RecurrenceFrequency = 'weekly' | 'biweekly' | 'monthly';

export interface RecurrenceRule {
  id: string;
  name: string;
  petId: string;
  pet: PetInfo;
  roomId: string;
  roomName: string;
  frequency: RecurrenceFrequency;
  frequencyText: string;
  weekdays: number[];
  checkInTime: string;
  checkOutTime: string;
  startDate: string;
  endDate: string;
  totalWeeks: number;
  generatedCount: number;
  dailyPrice: number;
  isActive: boolean;
  createdAt: string;
}
