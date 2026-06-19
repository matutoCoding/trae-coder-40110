export type PaymentMethod = 'cash' | 'wechat' | 'alipay' | 'card' | 'transfer' | 'other';

export interface PaymentRecord {
  id: string;
  billId: string;
  billNo: string;
  amount: number;
  method: PaymentMethod;
  methodText: string;
  operator: string;
  remark?: string;
  createdAt: string;
}
