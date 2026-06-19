import type { Booking } from '@/types/booking';
import type { Discount } from '@/types/discount';
import type { Bill, BillItem } from '@/types/billing';
import { calculateDiscount } from './discount';
import { formatDate } from './date';

export interface GenerateBillResult extends Bill {
  hadNegativeProtection: boolean;
}

export const generateBillFromBooking = (
  booking: Booking,
  discounts: Discount[],
  customOrder?: string[],
  extraItems?: Omit<BillItem, 'id' | 'amount'>[]
): GenerateBillResult => {
  const items: BillItem[] = [
    {
      id: `room-${booking.id}`,
      name: `${booking.roomName}（${booking.roomNumber}）`,
      type: 'room',
      typeText: '房费',
      quantity: booking.days,
      unitPrice: booking.dailyPrice,
      amount: booking.baseAmount,
      description: `${booking.checkInDate} 至 ${booking.checkOutDate}，共${booking.days}晚`
    }
  ];

  if (extraItems) {
    extraItems.forEach((item, idx) => {
      items.push({
        ...item,
        id: `extra-${booking.id}-${idx}`,
        amount: Number((item.quantity * item.unitPrice).toFixed(2))
      });
    });
  }

  const originalAmount = Number(items.reduce((sum, it) => sum + it.amount, 0).toFixed(2));

  const calcResult = calculateDiscount(originalAmount, discounts, customOrder);

  const now = formatDate(new Date(), 'YYYY-MM-DD');

  const bill: GenerateBillResult = {
    id: `bill-${Date.now()}`,
    billNo: `BL${Date.now()}`,
    bookingId: booking.id,
    orderNo: booking.orderNo,
    petId: booking.petId,
    petName: booking.pet?.name,
    customerName: booking.customerName,
    customerPhone: booking.customerPhone,
    items,
    originalAmount,
    discountAmount: calcResult.totalDiscount,
    finalAmount: calcResult.finalAmount,
    paidAmount: 0,
    status: 'unpaid',
    statusText: '待支付',
    discountApplications: calcResult.applications,
    issueDate: now,
    hadNegativeProtection: calcResult.hadNegativeProtection,
    createdAt: formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss')
  };

  console.log('[Billing] 生成账单:', {
    billNo: bill.billNo,
    originalAmount,
    discountAmount: calcResult.totalDiscount,
    finalAmount: calcResult.finalAmount,
    hadNegativeProtection: calcResult.hadNegativeProtection,
    calculationOrder: calcResult.calculationOrder
  });

  return bill;
};

export const formatBillStatus = (status: string): string => {
  const map: Record<string, string> = {
    unpaid: '待支付',
    paid: '已支付',
    partial: '部分支付',
    refunded: '已退款'
  };
  return map[status] || status;
};
