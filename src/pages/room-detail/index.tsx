import React, { useState } from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import styles from './index.module.scss';
import CalendarView from '@/components/CalendarView';
import { mockRooms, getRoomStatusText } from '@/data/rooms';
import { mockBookings } from '@/data/bookings';
import BookingCard from '@/components/BookingCard';

const RoomDetailPage: React.FC = () => {
  const router = useRouter();
  const roomId = router.params.id || 'r001';
  const room = mockRooms.find(r => r.id === roomId) || mockRooms[0];
  const roomBookings = mockBookings.filter(b => b.roomId === roomId);

  const handleCreateBooking = () => {
    Taro.showToast({ title: '新建预订功能开发中', icon: 'none' });
    console.log('[RoomDetail] 新建预订:', roomId);
  };

  const handleEditRoom = () => {
    Taro.showToast({ title: '编辑房间功能开发中', icon: 'none' });
    console.log('[RoomDetail] 编辑房间:', roomId);
  };

  return (
    <View className={styles.container}>
      <Image className={styles.roomImage} src={room.image} mode="aspectFill" />

      <View className={styles.content}>
        <View className={styles.infoCard}>
          <View className={styles.roomHeader}>
            <View>
              <Text className={styles.roomTitle}>{room.name}</Text>
              <View className={styles.roomNo}>房号：{room.roomNumber} · {room.typeName}</View>
            </View>
            <View className={`${styles.statusBadge} ${styles[room.status]}`}>
              {getRoomStatusText(room.status)}
            </View>
          </View>

          <View className={styles.priceRow}>
            <Text className={styles.price}>¥{room.pricePerDay}</Text>
            <Text className={styles.priceUnit}>/晚</Text>
          </View>

          <View className={styles.infoGrid}>
            <View className={styles.infoItem}>
              <Text className={styles.infoValue}>{room.area}㎡</Text>
              <Text className={styles.infoLabel}>面积</Text>
            </View>
            <View className={styles.infoItem}>
              <Text className={styles.infoValue}>{room.capacity}只</Text>
              <Text className={styles.infoLabel}>可容纳</Text>
            </View>
            <View className={styles.infoItem}>
              <Text className={styles.infoValue}>{roomBookings.length}</Text>
              <Text className={styles.infoLabel}>历史预订</Text>
            </View>
          </View>
        </View>

        <View className={styles.infoCard}>
          <Text className={styles.sectionTitle}>房间设施</Text>
          <View className={styles.features}>
            {room.features.map((f, idx) => (
              <Text key={idx} className={styles.featureTag}>{f}</Text>
            ))}
          </View>
        </View>

        <View className={styles.infoCard}>
          <Text className={styles.sectionTitle}>房间描述</Text>
          <Text className={styles.desc}>{room.description}</Text>
        </View>

        <View className={styles.infoCard}>
          <Text className={styles.sectionTitle}>排期日历</Text>
          <CalendarView showLegend={true} />
        </View>

        {roomBookings.length > 0 && (
          <View className={styles.infoCard}>
            <Text className={styles.sectionTitle}>预订记录</Text>
            {roomBookings.map(b => (
              <BookingCard key={b.id} booking={b} />
            ))}
          </View>
        )}
      </View>

      <View className={styles.footer}>
        <View className={`${styles.btn} ${styles.secondary}`} onClick={handleEditRoom}>
          编辑房间
        </View>
        <View className={`${styles.btn} ${styles.primary}`} onClick={handleCreateBooking}>
          新建预订
        </View>
      </View>
    </View>
  );
};

export default RoomDetailPage;
