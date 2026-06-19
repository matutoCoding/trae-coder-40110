import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import type { Booking } from '@/types/booking';

interface BookingCardProps {
  booking: Booking;
  onClick?: () => void;
}

const BookingCard: React.FC<BookingCardProps> = ({ booking, onClick }) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      Taro.navigateTo({
        url: `/pages/booking-detail/index?id=${booking.id}`
      });
    }
  };

  return (
    <View className={styles.card} onClick={handleClick}>
      <View className={styles.header}>
        <Image className={styles.petAvatar} src={booking.pet.avatar} mode="aspectFill" />
        <View className={styles.headerInfo}>
          <Text className={styles.petName}>{booking.pet.name} · {booking.pet.breed}</Text>
          <Text className={styles.orderNo}>订单号：{booking.orderNo}</Text>
        </View>
        <View className={`${styles.statusBadge} ${styles[booking.status]}`}>
          {booking.statusText}
        </View>
      </View>
      <View className={styles.infoRow}>
        <Text className={styles.label}>房间</Text>
        <Text className={styles.value}>{booking.roomName}（{booking.roomNumber}）</Text>
      </View>
      <View className={styles.infoRow}>
        <Text className={styles.label}>入住</Text>
        <Text className={styles.value}>{booking.checkInDate}</Text>
      </View>
      <View className={styles.infoRow}>
        <Text className={styles.label}>离店</Text>
        <Text className={styles.value}>{booking.checkOutDate} · 共{booking.days}晚</Text>
      </View>
      <View className={styles.footer}>
        <Text className={styles.customer}>{booking.customerName} {booking.customerPhone}</Text>
        <Text className={styles.amount}>¥{booking.baseAmount.toFixed(2)}</Text>
      </View>
    </View>
  );
};

export default BookingCard;
