export type DiscountType = 'coupon' | 'full_reduction';

export type DiscountScope = 'all' | 'room' | 'service';

export interface Discount {
  id: string;
  name: string;
  type: DiscountType;
  typeText: string;
  scope: DiscountScope;
  scopeText: string;
  description: string;
  value: number;
  minAmount: number;
  maxDiscount?: number;
  priority: number;
  isEnabled: boolean;
  startDate?: string;
  endDate?: string;
}

export interface DiscountApplication {
  discountId: string;
  discountName: string;
  discountType: DiscountType;
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
}

export interface DiscountCalculationResult {
  originalAmount: number;
  totalDiscount: number;
  finalAmount: number;
  applications: DiscountApplication[];
  calculationOrder: string[];
  hadNegativeProtection: boolean;
}
