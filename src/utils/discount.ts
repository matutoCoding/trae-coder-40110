import type { Discount, DiscountCalculationResult, DiscountApplication } from '@/types/discount';

export const calculateDiscount = (
  originalAmount: number,
  discounts: Discount[],
  customOrder?: string[]
): DiscountCalculationResult => {
  if (!discounts || discounts.length === 0) {
    return {
      originalAmount,
      totalDiscount: 0,
      finalAmount: originalAmount,
      applications: [],
      calculationOrder: [],
      hadNegativeProtection: false
    };
  }

  let sortedDiscounts: Discount[];
  if (customOrder && customOrder.length > 0) {
    sortedDiscounts = customOrder
      .map(id => discounts.find(d => d.id === id))
      .filter((d): d is Discount => d !== undefined && d.isEnabled);
    const remaining = discounts.filter(d => d.isEnabled && !customOrder.includes(d.id));
    sortedDiscounts = [...sortedDiscounts, ...remaining.sort((a, b) => a.priority - b.priority)];
  } else {
    sortedDiscounts = [...discounts]
      .filter(d => d.isEnabled)
      .sort((a, b) => a.priority - b.priority);
  }

  const applications: DiscountApplication[] = [];
  const calculationOrder: string[] = [];
  let currentAmount = originalAmount;
  let hadNegativeProtection = false;

  for (const discount of sortedDiscounts) {
    if (currentAmount < discount.minAmount) {
      continue;
    }

    let discountAmount = 0;

    if (discount.type === 'coupon') {
      discountAmount = Number((currentAmount * (discount.value / 100)).toFixed(2));
      if (discount.maxDiscount && discountAmount > discount.maxDiscount) {
        discountAmount = discount.maxDiscount;
      }
    } else if (discount.type === 'full_reduction') {
      const times = Math.floor(currentAmount / discount.minAmount);
      discountAmount = times * discount.value;
    }

    if (discountAmount > 0) {
      let newAmount = Number((currentAmount - discountAmount).toFixed(2));

      if (newAmount < 0) {
        discountAmount = currentAmount;
        newAmount = 0;
        hadNegativeProtection = true;
        console.log('[DiscountCalc] 负值兜底触发，优惠金额调整为:', discountAmount);
      }

      applications.push({
        discountId: discount.id,
        discountName: discount.name,
        discountType: discount.type,
        originalAmount: currentAmount,
        discountAmount,
        finalAmount: newAmount
      });

      calculationOrder.push(discount.id);
      currentAmount = newAmount;

      if (currentAmount <= 0) {
        break;
      }
    }
  }

  const totalDiscount = Number(applications.reduce((sum, app) => sum + app.discountAmount, 0).toFixed(2));
  const finalAmount = Number((originalAmount - totalDiscount).toFixed(2));

  console.log('[DiscountCalc] 计算完成:', {
    originalAmount,
    totalDiscount,
    finalAmount,
    hadNegativeProtection,
    order: calculationOrder
  });

  return {
    originalAmount,
    totalDiscount,
    finalAmount: Math.max(0, finalAmount),
    applications,
    calculationOrder,
    hadNegativeProtection
  };
};

export const formatDiscountType = (type: string): string => {
  const map: Record<string, string> = {
    coupon: '折扣券',
    full_reduction: '满减券'
  };
  return map[type] || type;
};

export const formatDiscountValue = (discount: Discount): string => {
  if (discount.type === 'coupon') {
    return `${discount.value}折`;
  }
  if (discount.type === 'full_reduction') {
    return `满${discount.minAmount}减${discount.value}`;
  }
  return '';
};
