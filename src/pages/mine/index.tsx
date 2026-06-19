import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { mockPets, mockFeedingRecords } from '@/data/pets';
import { mockBills } from '@/data/bills';

const MinePage: React.FC = () => {
  const pendingFeedings = mockFeedingRecords.filter(f => !f.checkedIn).length;
  const unpaidBills = mockBills.filter(b => b.status === 'unpaid').length;

  const menuGroups = [
    {
      title: '宠物管理',
      items: [
        { icon: '🐾', label: '宠物档案', path: '/pages/pet-profile/index', badge: mockPets.length },
        { icon: '🍖', label: '喂养打卡', path: '/pages/feeding-checkin/index', badge: pendingFeedings }
      ]
    },
    {
      title: '系统功能',
      items: [
        { icon: '🏠', label: '房间资源建档', path: '/pages/schedule/index' },
        { icon: '🎫', label: '优惠配置', path: '/pages/discount-config/index' },
        { icon: '📊', label: '营业报表', path: '', badge: 'New' }
      ]
    },
    {
      title: '其他',
      items: [
        { icon: '⚙️', label: '系统设置', path: '' },
        { icon: '❓', label: '帮助与反馈', path: '' },
        { icon: 'ℹ️', label: '关于我们', path: '' }
      ]
    }
  ];

  const handleMenuClick = (item: { path: string; label: string }) => {
    console.log('[Mine] 点击菜单:', item.label);
    if (item.path) {
      Taro.navigateTo({ url: item.path });
    } else {
      Taro.showToast({ title: `${item.label}功能开发中`, icon: 'none' });
    }
  };

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.userInfo}>
          <Image
            className={styles.avatar}
            src="https://picsum.photos/id/1027/200/200"
            mode="aspectFill"
          />
          <View className={styles.userDetail}>
            <Text className={styles.userName}>管理员</Text>
            <Text className={styles.userRole}>宠物寄养酒店 · 店长</Text>
          </View>
        </View>
      </View>

      <View className={styles.mainContent}>
        <View className={styles.statsCard}>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{mockPets.length}</Text>
            <Text className={styles.statLabel}>在册宠物</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{mockBills.length}</Text>
            <Text className={styles.statLabel}>历史账单</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{pendingFeedings}</Text>
            <Text className={styles.statLabel}>待喂养</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{unpaidBills}</Text>
            <Text className={styles.statLabel}>待收款</Text>
          </View>
        </View>

        {menuGroups.map((group, gIdx) => (
          <View key={gIdx} className={styles.menuSection}>
            <View className={styles.sectionTitle}>{group.title}</View>
            {group.items.map((item, idx) => (
              <View key={idx} className={styles.menuItem} onClick={() => handleMenuClick(item)}>
                <View className={styles.menuIcon}>{item.icon}</View>
                <Text className={styles.menuText}>{item.label}</Text>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <View className={styles.menuBadge}>{item.badge}</View>
                )}
                {typeof item.badge === 'string' && (
                  <View className={styles.menuBadge}>{item.badge}</View>
                )}
                <Text className={styles.menuArrow}>›</Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
};

export default MinePage;
