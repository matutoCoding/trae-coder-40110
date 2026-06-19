import React, { useState, useMemo } from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { mockPets, mockFeedingRecords } from '@/data/pets';
import { formatDate } from '@/utils/date';
import type { FeedingRecord } from '@/types/pet';
import EmptyState from '@/components/EmptyState';

const FeedingCheckinPage: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(formatDate(new Date(), 'YYYY-MM-DD'));
  const [records, setRecords] = useState<FeedingRecord[]>(mockFeedingRecords);

  const isToday = currentDate === formatDate(new Date(), 'YYYY-MM-DD');

  const dateRecords = useMemo(() =>
    records.filter(r => r.date === currentDate),
    [records, currentDate]
  );

  const checkedCount = dateRecords.filter(r => r.checkedIn).length;
  const pendingCount = dateRecords.filter(r => !r.checkedIn).length;

  const changeDate = (delta: number) => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + delta);
    setCurrentDate(formatDate(d, 'YYYY-MM-DD'));
  };

  const handleCheckIn = (recordId: string) => {
    const record = records.find(r => r.id === recordId);
    console.log('[Feeding] 喂养打卡:', recordId, record?.petName, record?.mealTypeText);

    Taro.showModal({
      title: '确认打卡',
      content: `确认已为${record?.petName}完成${record?.mealTypeText}喂养？`,
      confirmText: '确认打卡',
      success: (res) => {
        if (res.confirm) {
          setRecords(prev => prev.map(r =>
            r.id === recordId
              ? {
                  ...r,
                  checkedIn: true,
                  checkedInBy: '管理员',
                  checkedInAt: formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss')
                }
              : r
          ));
          Taro.showToast({ title: '打卡成功', icon: 'success' });
        }
      }
    });
  };

  const groupedByPet = useMemo(() => {
    const groups: Record<string, { pet: typeof mockPets[0]; records: FeedingRecord[] }> = {};
    for (const record of dateRecords) {
      const pet = mockPets.find(p => p.id === record.petId);
      if (!pet) continue;
      if (!groups[pet.id]) {
        groups[pet.id] = { pet, records: [] };
      }
      groups[pet.id].records.push(record);
    }
    return Object.values(groups);
  }, [dateRecords]);

  const mealIconMap: Record<string, string> = {
    breakfast: '🌅',
    lunch: '☀️',
    dinner: '🌙',
    snack: '🍪'
  };

  return (
    <View className={styles.container}>
      <View className={styles.datePicker}>
        <View className={styles.navBtn} onClick={() => changeDate(-1)}>‹</View>
        <View className={styles.dateDisplay}>
          <Text className={styles.dateText}>
            {currentDate}
            {isToday && <Text className={styles.todayTag}>今天</Text>}
          </Text>
        </View>
        <View className={styles.navBtn} onClick={() => changeDate(1)}>›</View>
      </View>

      <View className={styles.summaryStats}>
        <View className={styles.statBox}>
          <Text className={styles.statValue}>{dateRecords.length}</Text>
          <Text className={styles.statLabel}>总喂养次数</Text>
        </View>
        <View className={styles.statBox}>
          <Text className={`${styles.statValue} ${styles.success}`}>{checkedCount}</Text>
          <Text className={styles.statLabel}>已完成</Text>
        </View>
        <View className={styles.statBox}>
          <Text className={`${styles.statValue} ${styles.warning}`}>{pendingCount}</Text>
          <Text className={styles.statLabel}>待打卡</Text>
        </View>
      </View>

      {groupedByPet.length === 0 ? (
        <View className={styles.emptyWrap}>
          <EmptyState icon="🍽️" title="今日暂无喂养安排" desc="请联系管理员设置喂养计划" />
        </View>
      ) : (
        groupedByPet.map(({ pet, records: petRecords }) => (
          <View key={pet.id} className={styles.petSection}>
            <View className={styles.sectionHeader}>
              <Image className={styles.petAvatar} src={pet.avatar} mode="aspectFill" />
              <View className={styles.petInfo}>
                <Text className={styles.petName}>{pet.name}</Text>
                <Text className={styles.petMeta}>
                  {pet.typeText} · {pet.breed} · {pet.age}岁
                </Text>
              </View>
            </View>

            <View className={styles.feedingList}>
              {petRecords.map(record => (
                <View key={record.id} className={styles.feedingItem}>
                  <View className={`${styles.mealIcon} ${styles[record.mealType]}`}>
                    {mealIconMap[record.mealType]}
                  </View>
                  <View className={styles.mealInfo}>
                    <Text className={styles.mealType}>{record.mealTypeText}</Text>
                    <Text className={styles.mealTime}>计划时间：{record.time}</Text>
                    <Text className={styles.mealDetail}>
                      {record.foodType} · {record.quantity}
                    </Text>
                    {record.checkedIn && record.checkedInAt && (
                      <Text className={styles.checkedBy}>
                        ✓ {record.checkedInBy} 于 {record.checkedInAt.slice(11)} 打卡
                      </Text>
                    )}
                  </View>
                  <View
                    className={`${styles.checkBtn} ${record.checkedIn ? styles.done : styles.pending}`}
                    onClick={() => !record.checkedIn && handleCheckIn(record.id)}
                  >
                    {record.checkedIn ? '已完成' : '立即打卡'}
                  </View>
                </View>
              ))}
            </View>
          </View>
        ))
      )}

      <Text className={styles.footerTip}>
        宠物健康，从规律喂养开始 🐾
      </Text>
    </View>
  );
};

export default FeedingCheckinPage;
