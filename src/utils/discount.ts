import type { Discount, DiscountCalculationResult, DiscountApplication } from '@/types/discount';

export const calculateDiscount = (
  originalAmount: number,
  discounts: Discount[],
  customOrder?: string[]
): DiscountCalculationResult => {
  console.log('[DiscountCalc] 输入:', { originalAmount, discountCount: discounts?.length, customOrder });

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

  console.log('[DiscountCalc] 计算顺序:', sortedDiscounts.map(d => `${d.name}(${d.type})`));

  const applications: DiscountApplication[] = [];
  const calculationOrder: string[] = [];
  let currentAmount = Number(originalAmount.toFixed(2));
  let hadNegativeProtection = false;

  for (const discount of sortedDiscounts) {
    if (currentAmount < discount.minAmount) {
      console.log(`[DiscountCalc] 跳过 ${discount.name}: 当前金额 ¥${currentAmount} < 门槛 ¥${discount.minAmount}`);
      continue;
    }

    let discountAmount = 0;

    if (discount.type === 'coupon') {
      const discountRate = (100 - discount.value) / 100;
      discountAmount = Number((currentAmount * discountRate).toFixed(2));
      console.log(`[DiscountCalc] ${discount.name}(折扣): ¥${currentAmount} × ${discountRate.toFixed(2)} = -¥${discountAmount}`);
      if (discount.maxDiscount && discountAmount > discount.maxDiscount) {
        console.log(`[DiscountCalc] 触发上限: 限制为 ¥${discount.maxDiscount}`);
        discountAmount = discount.maxDiscount;
      }
    } else if (discount.type === 'full_reduction') {
      const times = Math.floor(currentAmount / discount.minAmount);
      discountAmount = times * discount.value;
      console.log(`[DiscountCalc] ${discount.name}(满减): 满¥${discount.minAmount}减¥${discount.value} × ${times}次 = -¥${discountAmount}`);
    }

    if (discountAmount > 0) {
      let newAmount = Number((currentAmount - discountAmount).toFixed(2));

      if (newAmount < 0) {
        discountAmount = currentAmount;
        newAmount = 0;
        hadNegativeProtection = true;
        console.log('[DiscountCalc] ⚠️ 负值兜底触发，优惠金额调整为:', discountAmount);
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
        console.log('[DiscountCalc] 金额已归零，停止后续优惠');
        break;
      }
    }
  }

  const totalDiscount = Number(applications.reduce((sum, app) => sum + app.discountAmount, 0).toFixed(2));
  const finalAmount = Number(Math.max(0, originalAmount - totalDiscount).toFixed(2));

  console.log('[DiscountCalc] === 计算完成 ===');
  console.log('[DiscountCalc] 原价: ¥', originalAmount);
  console.log('[DiscountCalc] 总优惠: ¥', totalDiscount);
  console.log('[DiscountCalc] 应付: ¥', finalAmount);
  console.log('[DiscountCalc] 负值兜底:', hadNegativeProtection);

  return {
    originalAmount: Number(originalAmount.toFixed(2)),
    totalDiscount,
    finalAmount,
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
