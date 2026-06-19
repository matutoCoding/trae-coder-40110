import React, { useState } from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { mockDiscounts } from '@/data/discounts';
import { formatDiscountValue } from '@/utils/discount';
import type { Discount } from '@/types/discount';

const DiscountConfigPage: React.FC = () => {
  const [discounts, setDiscounts] = useState<Discount[]>(
    [...mockDiscounts].sort((a, b) => a.priority - b.priority)
  );

  const toggleDiscount = (id: string) => {
    setDiscounts(prev => prev.map(d =>
      d.id === id ? { ...d, isEnabled: !d.isEnabled } : d
    ));
    const target = discounts.find(d => d.id === id);
    console.log('[DiscountConfig] 切换优惠状态:', { id, name: target?.name, enabled: !target?.isEnabled });
  };

  const moveDiscount = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= discounts.length) return;

    setDiscounts(prev => {
      const newList = [...prev];
      [newList[index], newList[targetIndex]] = [newList[targetIndex], newList[index]];
      return newList.map((d, i) => ({ ...d, priority: i + 1 }));
    });
    console.log('[DiscountConfig] 调整优先级:', { index, direction });
  };

  const handleAdd = () => {
    Taro.showToast({ title: '新增优惠功能开发中', icon: 'none' });
    console.log('[DiscountConfig] 新增优惠');
  };

  const handleEdit = (discount: Discount) => {
    Taro.showToast({ title: `编辑：${discount.name}`, icon: 'none' });
    console.log('[DiscountConfig] 编辑优惠:', discount.id);
  };

  return (
    <View className={styles.container}>
      <View className={styles.headerTip}>
        💡 优惠按优先级从高到低依次应用。先满减后折扣 vs 先折扣后满减，最终金额不同。系统会自动兜底确保金额不为负。
      </View>

      {discounts.map((discount, index) => (
        <View
          key={discount.id}
          className={styles.discountCard}
          onClick={() => handleEdit(discount)}
        >
          <View className={`${styles.priorityBadge} ${styles[discount.type]}`}>
            {discount.priority}
          </View>

          <View className={styles.discountHeader}>
            <Text className={styles.discountName}>{discount.name}</Text>
            <Text className={styles.discountValue}>{formatDiscountValue(discount)}</Text>
          </View>

          <View className={`${styles.typeTag} ${styles[discount.type]}`}>
            {discount.typeText}
          </View>

          <Text className={styles.discountDesc}>{discount.description}</Text>

          <View className={styles.discountMeta}>
            <Text>适用范围：{discount.scopeText}</Text>
            {discount.maxDiscount && <Text>最高优惠：¥{discount.maxDiscount}</Text>}
            {discount.startDate && <Text>有效期：{discount.startDate.slice(5)} ~ {discount.endDate?.slice(5)}</Text>}
          </View>

          <View className={styles.discountFooter} onClick={(e) => e.stopPropagation()}>
            <View className={styles.orderControls}>
              <View
                className={styles.orderBtn}
                onClick={() => moveDiscount(index, 'up')}
              >
                ↑
              </View>
              <View
                className={styles.orderBtn}
                onClick={() => moveDiscount(index, 'down')}
              >
                ↓
              </View>
            </View>

            <View className={styles.switchWrap}>
              <Text className={styles.switchLabel}>{discount.isEnabled ? '已启用' : '已停用'}</Text>
              <View
                className={`${styles.switch} ${discount.isEnabled ? styles.on : ''}`}
                onClick={() => toggleDiscount(discount.id)}
              >
                <View className={styles.switchDot} />
              </View>
            </View>
          </View>
        </View>
      ))}

      <View className={styles.footer}>
        <View className={styles.addBtn} onClick={handleAdd}>
          <Text>＋</Text>
          <Text>新增优惠</Text>
        </View>
      </View>
    </View>
  );
};

export default DiscountConfigPage;
