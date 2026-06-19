import React, { useState, useMemo } from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';
import { getMonthDays, isSameDay, isToday, formatDate } from '@/utils/date';
import type { RoomOccupancy } from '@/types/room';

interface CalendarViewProps {
  selectedDate?: string;
  onSelect?: (date: string) => void;
  occupancy?: RoomOccupancy[];
  showLegend?: boolean;
}

const CalendarView: React.FC<CalendarViewProps> = ({
  selectedDate,
  onSelect,
  occupancy = [],
  showLegend = true
}) => {
  const [current, setCurrent] = useState(new Date());

  const year = current.getFullYear();
  const month = current.getMonth();
  const days = useMemo(() => getMonthDays(year, month), [year, month]);

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  const prevMonth = () => {
    setCurrent(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrent(new Date(year, month + 1, 1));
  };

  const handleSelect = (date: Date) => {
    const dateStr = formatDate(date, 'YYYY-MM-DD');
    onSelect?.(dateStr);
  };

  const getStatusDots = (dateStr: string) => {
    const occ = occupancy.find(o => o.date === dateStr);
    if (!occ) return [];
    return [occ.status];
  };

  return (
    <View className={styles.wrap}>
      <View className={styles.header}>
        <View className={styles.navBtn} onClick={prevMonth}>‹</View>
        <Text className={styles.title}>{year}年{month + 1}月</Text>
        <View className={styles.navBtn} onClick={nextMonth}>›</View>
      </View>
      <View className={styles.weekRow}>
        {weekDays.map(w => (
          <Text key={w} className={styles.weekDay}>{w}</Text>
        ))}
      </View>
      <View className={styles.daysGrid}>
        {days.map((date, idx) => {
          const dateStr = formatDate(date, 'YYYY-MM-DD');
          const isCurrentMonth = date.getMonth() === month;
          const isSelected = selectedDate === dateStr;
          const dots = getStatusDots(dateStr);

          let className = styles.dayCell;
          if (!isCurrentMonth) className += ` ${styles.otherMonth}`;
          if (isToday(date)) className += ` ${styles.today}`;
          if (isSelected) className += ` ${styles.selected}`;

          return (
            <View key={idx} className={className} onClick={() => handleSelect(date)}>
              <Text className={styles.dayText}>{date.getDate()}</Text>
              {dots.length > 0 && (
                <View className={styles.statusDots}>
                  {dots.map((s, i) => (
                    <View key={i} className={`${styles.dot} ${styles[s]}`} />
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </View>
      {showLegend && (
        <View className={styles.legend}>
          <View className={styles.legendItem}>
            <View className={`${styles.dot} ${styles.available}`} />
            <Text>空闲</Text>
          </View>
          <View className={styles.legendItem}>
            <View className={`${styles.dot} ${styles.occupied}`} />
            <Text>占用</Text>
          </View>
          <View className={styles.legendItem}>
            <View className={`${styles.dot} ${styles.cleaning}`} />
            <Text>清洁</Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default CalendarView;
