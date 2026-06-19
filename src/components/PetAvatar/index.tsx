import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import styles from './index.module.scss';

interface PetAvatarProps {
  avatar: string;
  name?: string;
  subInfo?: string;
  size?: 'small' | 'default' | 'large';
}

const PetAvatar: React.FC<PetAvatarProps> = ({ avatar, name, subInfo, size = 'default' }) => {
  const sizeClass = size === 'large' ? styles.large : size === 'small' ? styles.small : '';

  return (
    <View className={styles.wrap}>
      <Image className={`${styles.avatar} ${sizeClass}`} src={avatar} mode="aspectFill" />
      {(name || subInfo) && (
        <View className={styles.info}>
          {name && <Text className={styles.name}>{name}</Text>}
          {subInfo && <Text className={styles.sub}>{subInfo}</Text>}
        </View>
      )}
    </View>
  );
};

export default PetAvatar;
