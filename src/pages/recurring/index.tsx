import React, { useState } from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import EmptyState from '@/components/EmptyState';
import { mockRecurrenceRules, mockBookings } from '@/data/bookings';
import { getWeekdayName, generateWeeklyDates, formatDate } from '@/utils/date';
import type { RecurrenceRule } from '@/types/booking';

interface RuleWithBookings extends RecurrenceRule {
  generatedBookings: typeof mockBookings;
}

const RecurringPage: React.FC = () => {
  const [rules, setRules] = useState<RuleWithBookings[]>(
    mockRecurrenceRules.map(rule => ({
      ...rule,
      generatedBookings: mockBookings.filter(b => b.recurringRuleId === rule.id)
    }))
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  const toggleRuleStatus = (id: string) => {
    setRules(prev => prev.map(r =>
      r.id === id ? { ...r, isActive: !r.isActive } : r
    ));
    Taro.showToast({ title: '状态已更新', icon: 'success' });
    console.log('[Recurring] 切换规则状态:', id);
  };

  const handleGenerate = (rule: RuleWithBookings) => {
    Taro.showModal({
      title: '批量生成预订',
      content: `将根据规则"${rule.name}"生成未来4周的预订，确认继续？`,
      confirmText: '生成',
      success: (res) => {
        if (res.confirm) {
          const dates = generateWeeklyDates(formatDate(new Date(), 'YYYY-MM-DD'), rule.weekdays, 4);
          console.log('[Recurring] 批量生成预订:', { ruleId: rule.id, count: dates.length, dates });
          Taro.showLoading({ title: '生成中...' });
          setTimeout(() => {
            Taro.hideLoading();
            Taro.showToast({ title: `成功生成${dates.length}条预订`, icon: 'success' });
            setRules(prev => prev.map(r =>
              r.id === rule.id
                ? { ...r, generatedCount: r.generatedCount + dates.length }
                : r
            ));
          }, 800);
        }
      }
    });
  };

  const handleEditBooking = (bookingId: string) => {
    console.log('[Recurring] 编辑预订:', bookingId);
    Taro.showActionSheet({
      itemList: ['修改入住日期', '修改离店日期', '调整价格', '取消预订'],
      success: (res) => {
        const actions = ['修改入住日期', '修改离店日期', '调整价格', '取消预订'];
        Taro.showToast({ title: `${actions[res.tapIndex]}功能开发中`, icon: 'none' });
      }
    });
  };

  const handleCreate = () => {
    console.log('[Recurring] 新建周期规则');
    Taro.showToast({ title: '新建功能开发中', icon: 'none' });
  };

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <Text className={styles.title}>周期预订</Text>
        <View className={styles.createBtn} onClick={handleCreate}>
          <Text>＋</Text>
          <Text>新建规则</Text>
        </View>
      </View>

      {rules.length === 0 ? (
        <EmptyState
          icon="🔄"
          title="暂无周期规则"
          desc="点击右上角新建常客周期寄养规则"
        />
      ) : (
        rules.map(rule => (
          <View key={rule.id} className={styles.ruleCard}>
            <View className={styles.ruleHeader} onClick={() => toggleExpand(rule.id)}>
              <Image className={styles.petAvatar} src={rule.pet.avatar} mode="aspectFill" />
              <View className={styles.ruleInfo}>
                <Text className={styles.ruleName}>{rule.name}</Text>
                <Text className={styles.ruleMeta}>
                  {rule.roomName} · {rule.frequencyText} · ¥{rule.dailyPrice}/晚
                </Text>
                <View className={styles.weekdays}>
                  {rule.weekdays.map(w => (
                    <Text key={w} className={styles.weekdayTag}>{getWeekdayName(w)}</Text>
                  ))}
                </View>
              </View>
              <View
                className={`${styles.statusToggle} ${rule.isActive ? styles.active : styles.inactive}`}
                onClick={(e) => { e.stopPropagation(); toggleRuleStatus(rule.id); }}
              >
                {rule.isActive ? '启用中' : '已停用'}
              </View>
            </View>

            <View className={styles.ruleStats}>
              <View className={styles.statItem}>
                <Text className={styles.statValue}>{rule.generatedBookings.length}</Text>
                <Text className={styles.statLabel}>已生成预订</Text>
              </View>
              <View className={styles.statItem}>
                <Text className={styles.statValue}>{rule.totalWeeks}</Text>
                <Text className={styles.statLabel}>计划周数</Text>
              </View>
              <View className={styles.statItem}>
                <Text className={styles.statValue}>{rule.startDate.slice(5)}</Text>
                <Text className={styles.statLabel}>开始日期</Text>
              </View>
            </View>

            <View className={styles.ruleActions}>
              <View
                className={`${styles.actionBtn} ${styles.primary}`}
                onClick={() => handleGenerate(rule)}
              >
                批量生成预订
              </View>
              <View className={`${styles.actionBtn} ${styles.secondary}`}>
                编辑规则
              </View>
            </View>

            {expandedId === rule.id && rule.generatedBookings.length > 0 && (
              <View className={styles.expandedSection}>
                <Text className={styles.sectionTitle}>已生成预订 ({rule.generatedBookings.length})</Text>
                {rule.generatedBookings.map(booking => (
                  <View key={booking.id} className={styles.bookingMini}>
                    <View className={styles.bookingDates}>
                      <Text className={styles.bookingDate}>
                        {booking.checkInDate} → {booking.checkOutDate}
                      </Text>
                      <Text className={styles.bookingDays}>
                        共{booking.days}晚 · ¥{booking.baseAmount}
                      </Text>
                    </View>
                    <View className={`${styles.bookingStatus} ${styles[booking.status]}`}>
                      {booking.statusText}
                    </View>
                    <View
                      className={styles.bookingEditBtn}
                      onClick={() => handleEditBooking(booking.id)}
                    >
                      调整
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))
      )}
    </View>
  );
};

export default RecurringPage;
