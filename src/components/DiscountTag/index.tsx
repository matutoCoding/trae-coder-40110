import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';
import type { Discount } from '@/types/discount';
import { formatDiscountValue } from '@/utils/discount';

interface DiscountTagProps {
  discount: Discount;
  showValue?: boolean;
}

const DiscountTag: React.FC<DiscountTagProps> = ({ discount, showValue = true }) => {
  let className = styles.tag;
  if (!discount.isEnabled) className += ` ${styles.disabled}`;
  else className += ` ${styles[discount.type]}`;

  return (
    <View className={className}>
      <Text className={styles.name}>{discount.name}</Text>
      {showValue && <Text className={styles.value}>{formatDiscountValue(discount)}</Text>}
    </View>
  );
};

export default DiscountTag;
