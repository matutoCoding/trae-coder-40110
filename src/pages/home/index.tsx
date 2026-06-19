import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import StatCard from '@/components/StatCard';
import BookingCard from '@/components/BookingCard';
import { useAppStore } from '@/store/AppContext';
import { mockRooms } from '@/data/rooms';
import { mockFeedingRecords } from '@/data/pets';
import { formatDate } from '@/utils/date';

const HomePage: React.FC = () => {
  const { bookings, bills } = useAppStore();

  const today = formatDate(new Date(), 'YYYY年MM月DD日');
  const weekday = formatDate(new Date(), 'dddd');
  const weekdayMap: Record<string, string> = {
    Sunday: '周日',
    Monday: '周一',
    Tuesday: '周二',
    Wednesday: '周三',
    Thursday: '周四',
    Friday: '周五',
    Saturday: '周六'
  };

  const checkedInBookings = useMemo(() =>
    bookings.filter(b => b.status === 'checked_in'),
    [bookings]
  );
  const pendingBookings = useMemo(() =>
    bookings.filter(b => b.status === 'pending'),
    [bookings]
  );
  const confirmedBookings = useMemo(() =>
    bookings.filter(b => b.status === 'confirmed'),
    [bookings]
  );
  const unpaidBills = useMemo(() =>
    bills.filter(b => b.status === 'unpaid' || b.status === 'partial'),
    [bills]
  );
  const pendingFeedings = mockFeedingRecords.filter(f => !f.checkedIn);
  const occupiedRooms = mockRooms.filter(r => r.status === 'occupied');
  const availableRooms = mockRooms.filter(r => r.status === 'available');

  const handleQuickAction = (action: string) => {
    console.log('[Home] 快捷操作:', action);
    switch (action) {
      case 'checkin':
        Taro.showToast({ title: '快速入住', icon: 'none' });
        break;
      case 'booking':
        Taro.switchTab({ url: '/pages/schedule/index' });
        break;
      case 'recurring':
        Taro.switchTab({ url: '/pages/recurring/index' });
        break;
      case 'feeding':
        Taro.navigateTo({ url: '/pages/feeding-checkin/index' });
        break;
    }
  };

  const handleRefresh = () => {
    console.log('[Home] 下拉刷新');
    setTimeout(() => {
      Taro.stopPullDownRefresh();
    }, 1000);
  };

  return (
    <View className={styles.container} onPullDownRefresh={handleRefresh}>
      <ScrollView scrollY style={{ height: '100vh' }}>
        <View className={styles.banner}>
          <View className={styles.bannerTop}>
            <Text className={styles.dateInfo}>{today} {weekdayMap[weekday] || ''}</Text>
            <Text className={styles.weather}>☀️ 26°C</Text>
          </View>
          <Text className={styles.welcome}>欢迎回来 👋</Text>
          <Text className={styles.subTitle}>今日在住 {checkedInBookings.length} 只宠物，一切正常~</Text>
        </View>

        <View className={styles.mainContent}>
          <View className={styles.statsGrid}>
            <StatCard
              label="今日入住"
              value={confirmedBookings.length}
              unit="只"
              icon="🐾"
              iconType="success"
            />
            <StatCard
              label="今日离店"
              value={2}
              unit="只"
              icon="🏠"
              iconType="warning"
            />
            <StatCard
              label="房间占用"
              value={`${Math.round(occupiedRooms.length / mockRooms.length * 100)}%`}
              subInfo={`${occupiedRooms.length}/${mockRooms.length} 间`}
              icon="🛏️"
              iconType="primary"
            />
            <StatCard
              label="待收金额"
              value={unpaidBills.reduce((s, b) => s + (b.finalAmount - b.paidAmount), 0).toFixed(0)}
              unit="元"
              icon="💰"
              iconType="info"
            />
          </View>

          <View className={styles.quickActions}>
            <View className={styles.actionBtn} onClick={() => handleQuickAction('checkin')}>
              <View className={`${styles.actionIcon} ${styles.success}`}>➕</View>
              <Text className={styles.actionText}>快速入住</Text>
            </View>
            <View className={styles.actionBtn} onClick={() => handleQuickAction('booking')}>
              <View className={`${styles.actionIcon} ${styles.primary}`}>📅</View>
              <Text className={styles.actionText}>新建预订</Text>
            </View>
            <View className={styles.actionBtn} onClick={() => handleQuickAction('recurring')}>
              <View className={`${styles.actionIcon} ${styles.warning}`}>🔄</View>
              <Text className={styles.actionText}>周期预订</Text>
            </View>
            <View className={styles.actionBtn} onClick={() => handleQuickAction('feeding')}>
              <View className={`${styles.actionIcon} ${styles.info}`}>🍖</View>
              <Text className={styles.actionText}>喂养打卡</Text>
            </View>
          </View>

          <View className={styles.section}>
            <View className={styles.todoList}>
              {pendingBookings.length > 0 && (
                <View className={styles.todoItem}>
                  <View className={`${styles.todoIcon} ${styles.warning}`}>📋</View>
                  <View className={styles.todoContent}>
                    <Text className={styles.todoTitle}>待确认预订</Text>
                    <Text className={styles.todoDesc}>有 {pendingBookings.length} 个预订等待确认</Text>
                  </View>
                  <View className={styles.todoCount}>{pendingBookings.length}</View>
                </View>
              )}
              {pendingFeedings.length > 0 && (
                <View className={styles.todoItem}>
                  <View className={`${styles.todoIcon} ${styles.info}`}>🍽️</View>
                  <View className={styles.todoContent}>
                    <Text className={styles.todoTitle}>待喂养</Text>
                    <Text className={styles.todoDesc}>有 {pendingFeedings.length} 次喂养待打卡</Text>
                  </View>
                  <View className={styles.todoCount}>{pendingFeedings.length}</View>
                </View>
              )}
              {unpaidBills.length > 0 && (
                <View className={styles.todoItem} onClick={() => Taro.switchTab({ url: '/pages/billing/index' })}>
                  <View className={`${styles.todoIcon} ${styles.success}`}>💳</View>
                  <View className={styles.todoContent}>
                    <Text className={styles.todoTitle}>待收款账单</Text>
                    <Text className={styles.todoDesc}>有 {unpaidBills.length} 笔账单待收款</Text>
                  </View>
                  <View className={styles.todoCount}>{unpaidBills.length}</View>
                </View>
              )}
            </View>
          </View>

          <View className={styles.section}>
            <View className={styles.sectionHeader}>
              <Text className={styles.sectionTitle}>在住宠物</Text>
              <Text className={styles.seeAll} onClick={() => Taro.switchTab({ url: '/pages/schedule/index' })}>
                查看全部 ›
              </Text>
            </View>
            {checkedInBookings.map(booking => (
              <BookingCard key={booking.id} booking={booking} />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default HomePage;
