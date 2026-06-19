import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import type { Room } from '@/types/room';
import { getRoomStatusText } from '@/data/rooms';

interface RoomCardProps {
  room: Room;
  onClick?: () => void;
}

const RoomCard: React.FC<RoomCardProps> = ({ room, onClick }) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      Taro.navigateTo({
        url: `/pages/room-detail/index?id=${room.id}`
      });
    }
  };

  return (
    <View className={styles.card} onClick={handleClick}>
      <View className={styles.imageWrap}>
        <Image className={styles.roomImage} src={room.image} mode="aspectFill" />
        <View className={`${styles.statusBadge} ${styles[room.status]}`}>
          {getRoomStatusText(room.status)}
        </View>
      </View>
      <View className={styles.infoWrap}>
        <View className={styles.header}>
          <Text className={styles.name}>{room.name}</Text>
          <Text className={styles.roomNumber}>房号 {room.roomNumber}</Text>
        </View>
        <Text className={styles.typeTag}>{room.typeName} · {room.area}㎡</Text>
        <Text className={styles.desc}>{room.description}</Text>
        <View className={styles.features}>
          {room.features.slice(0, 4).map((feat, idx) => (
            <Text key={idx} className={styles.featureTag}>{feat}</Text>
          ))}
        </View>
        <View className={styles.footer}>
          <View className={styles.priceWrap}>
            <Text className={styles.price}>¥{room.pricePerDay}</Text>
            <Text className={styles.priceUnit}>/晚</Text>
          </View>
          <Text className={styles.capacity}>可容纳 {room.capacity} 只</Text>
        </View>
      </View>
    </View>
  );
};

export default RoomCard;
