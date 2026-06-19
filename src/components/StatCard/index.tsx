import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  subInfo?: string;
  icon?: string;
  iconType?: 'primary' | 'success' | 'warning' | 'info';
  onClick?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  unit,
  subInfo,
  icon,
  iconType = 'primary',
  onClick
}) => {
  return (
    <View className={styles.card} onClick={onClick}>
      <View className={styles.header}>
        <Text className={styles.label}>{label}</Text>
        {icon && <View className={`${styles.icon} ${styles[iconType]}`}>{icon}</View>}
      </View>
      <View>
        <Text className={styles.value}>{value}</Text>
        {unit && <Text className={styles.unit}>{unit}</Text>}
      </View>
      {subInfo && <Text className={styles.subInfo}>{subInfo}</Text>}
    </View>
  );
};

export default StatCard;
