import type { DiscountApplication } from './discount';

export type BillStatus = 'unpaid' | 'paid' | 'partial' | 'refunded';

export interface BillItem {
  id: string;
  name: string;
  type: 'room' | 'service' | 'other';
  typeText: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  description?: string;
}

export interface Bill {
  id: string;
  billNo: string;
  bookingId?: string;
  orderNo?: string;
  petId?: string;
  petName?: string;
  customerName: string;
  customerPhone: string;
  items: BillItem[];
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
  paidAmount: number;
  status: BillStatus;
  statusText: string;
  discountApplications: DiscountApplication[];
  issueDate: string;
  dueDate?: string;
  paidAt?: string;
  remark?: string;
  createdAt: string;
  hadNegativeProtection?: boolean;
}
