import React, { useState, useMemo } from 'react';
import { View, Text, Image, Input, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import EmptyState from '@/components/EmptyState';
import { useAppStore } from '@/store/AppContext';
import { getWeekdayName, generateWeeklyDates, formatDate, getDaysDiff } from '@/utils/date';
import type { Booking, RecurrenceRule } from '@/types/booking';
import { mockRooms } from '@/data/rooms';

interface RuleWithBookings extends RecurrenceRule {
  generatedBookings: Booking[];
}

interface PreviewItem {
  checkIn: string;
  checkOut: string;
  status: 'new' | 'conflict' | 'exists' | 'locked';
  reason?: string;
  lockTypeText?: string;
}

const RecurringPage: React.FC = () => {
  const {
    bookings,
    recurrenceRules,
    roomLocks,
    addBookings,
    updateBooking,
    updateRecurrenceRule,
    isRoomLocked
  } = useAppStore();

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingBookingId, setEditingBookingId] = useState<string | null>(null);
  const [editCheckIn, setEditCheckIn] = useState('');
  const [editCheckOut, setEditCheckOut] = useState('');
  const [editPrice, setEditPrice] = useState('');

  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewRule, setPreviewRule] = useState<RuleWithBookings | null>(null);
  const [previewItems, setPreviewItems] = useState<PreviewItem[]>([]);

  const rulesWithBookings = useMemo<RuleWithBookings[]>(() =>
    recurrenceRules.map(rule => ({
      ...rule,
      generatedBookings: bookings.filter(b => b.recurringRuleId === rule.id)
    })),
    [recurrenceRules, bookings]
  );

  const toggleExpand = (id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  const toggleRuleStatus = (id: string) => {
    const rule = recurrenceRules.find(r => r.id === id);
    if (rule) {
      updateRecurrenceRule(id, { isActive: !rule.isActive });
      Taro.showToast({ title: '状态已更新', icon: 'success' });
      console.log('[Recurring] 切换规则状态:', id);
    }
  };

  const handleGenerate = (rule: RuleWithBookings) => {
    const existingRuleDates = new Set(
      rule.generatedBookings.map(b => b.checkInDate)
    );

    const todayStr = formatDate(new Date(), 'YYYY-MM-DD');
    const nextDates = generateWeeklyDates(todayStr, rule.weekdays, 4);

    const roomConflictMap = new Map<string, Booking>();
    bookings.forEach(b => {
      if (b.roomId === rule.roomId && (b.status === 'checked_in' || b.status === 'confirmed')) {
        const d = new Date(b.checkInDate);
        const end = new Date(b.checkOutDate);
        while (d < end) {
          const ds = formatDate(d, 'YYYY-MM-DD');
          if (!roomConflictMap.has(ds)) {
            roomConflictMap.set(ds, b);
          }
          d.setDate(d.getDate() + 1);
        }
      }
    });

    const seenInBatch = new Set<string>();
    const items: PreviewItem[] = [];

    for (const d of nextDates) {
      if (seenInBatch.has(d.checkIn)) continue;
      seenInBatch.add(d.checkIn);

      if (existingRuleDates.has(d.checkIn)) {
        items.push({ ...d, status: 'exists', reason: '本规则已生成' });
      } else {
        const lock = isRoomLocked(rule.roomId, d.checkIn);
        if (lock) {
          items.push({ ...d, status: 'locked', reason: `${lock.typeText}：${lock.reason || '无'}`, lockTypeText: lock.typeText });
        } else if (roomConflictMap.has(d.checkIn)) {
          const conflict = roomConflictMap.get(d.checkIn)!;
          items.push({ ...d, status: 'conflict', reason: `与${conflict.pet?.name || '其他'}预订冲突` });
        } else {
          items.push({ ...d, status: 'new' });
        }
      }
    }

    setPreviewRule(rule);
    setPreviewItems(items);
    setPreviewVisible(true);
  };

  const doGenerateFromPreview = () => {
    if (!previewRule || previewItems.length === 0) return;

    const newDates = previewItems.filter(i => i.status === 'new');
    const rule = previewRule;

    console.log('[Recurring] 从预览确认生成:', { ruleId: rule.id, count: newDates.length });
    Taro.showLoading({ title: '生成中...' });
    setPreviewVisible(false);

    const room = mockRooms.find(r => r.id === rule.roomId);
    const newBookings: Booking[] = newDates.map((d, idx) => {
      const days = getDaysDiff(d.checkIn, d.checkOut);
      return {
        id: `bk_gen_${rule.id}_${Date.now()}_${idx}`,
        orderNo: `DD${Date.now()}${idx}`,
        petId: rule.petId,
        pet: rule.pet,
        roomId: rule.roomId,
        roomName: rule.roomName.split('（')[0],
        roomNumber: room?.roomNumber || '',
        checkInDate: d.checkIn,
        checkOutDate: d.checkOut,
        days,
        dailyPrice: rule.dailyPrice,
        baseAmount: Number((days * rule.dailyPrice).toFixed(2)),
        status: 'confirmed',
        statusText: '已确认',
        customerName: rule.pet.name + '主人',
        customerPhone: '',
        recurringRuleId: rule.id,
        createdAt: formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss')
      };
    });

    setTimeout(() => {
      addBookings(newBookings);
      updateRecurrenceRule(rule.id, {
        generatedCount: rule.generatedCount + newDates.length
      });
      setExpandedId(rule.id);
      Taro.hideLoading();
      Taro.showToast({ title: `成功生成${newDates.length}条预订`, icon: 'success' });
    }, 500);
  };

  const startEditBooking = (booking: Booking) => {
    setEditingBookingId(booking.id);
    setEditCheckIn(booking.checkInDate);
    setEditCheckOut(booking.checkOutDate);
    setEditPrice(String(booking.dailyPrice));
    console.log('[Recurring] 开始编辑预订:', booking.id);
  };

  const saveEditBooking = () => {
    if (!editingBookingId) return;

    const booking = bookings.find(b => b.id === editingBookingId);
    if (!booking) return;

    const days = getDaysDiff(editCheckIn, editCheckOut);
    if (days <= 0) {
      Taro.showToast({ title: '离店日期需晚于入住日期', icon: 'none' });
      return;
    }

    const dailyPrice = parseFloat(editPrice) || 0;
    if (dailyPrice <= 0) {
      Taro.showToast({ title: '请输入有效价格', icon: 'none' });
      return;
    }

    const baseAmount = Number((days * dailyPrice).toFixed(2));

    updateBooking(editingBookingId, {
      checkInDate: editCheckIn,
      checkOutDate: editCheckOut,
      days,
      dailyPrice,
      baseAmount
    });

    setEditingBookingId(null);
    Taro.showToast({ title: '修改成功', icon: 'success' });
    console.log('[Recurring] 预订已更新:', { id: editingBookingId, days, dailyPrice, baseAmount });
  };

  const handleCreate = () => {
    Taro.showToast({ title: '新建功能开发中', icon: 'none' });
    console.log('[Recurring] 新建周期规则');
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

      {rulesWithBookings.length === 0 ? (
        <EmptyState
          icon="🔄"
          title="暂无周期规则"
          desc="点击右上角新建常客周期寄养规则"
        />
      ) : (
        rulesWithBookings.map(rule => (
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

            {expandedId === rule.id && (
              <View className={styles.expandedSection}>
                <Text className={styles.sectionTitle}>已生成预订 ({rule.generatedBookings.length})</Text>
                {rule.generatedBookings.length === 0 ? (
                  <EmptyState icon="📅" title="暂无生成的预订" desc="点击上方批量生成预订按钮" />
                ) : (
                  rule.generatedBookings.map(booking => (
                    <View key={booking.id} className={styles.bookingMini}>
                      {editingBookingId === booking.id ? (
                        <View style={{ flex: 1, paddingRight: 12 }}>
                          <View style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                            <Text style={{ fontSize: 24, color: '#999', width: 60 }}>入住</Text>
                            <Input
                              style={{
                                flex: 1,
                                fontSize: 26,
                                padding: '8rpx 16rpx',
                                background: '#f5f5f5',
                                borderRadius: 8
                              }}
                              type="text"
                              value={editCheckIn}
                              onInput={(e) => setEditCheckIn(e.detail.value)}
                              placeholder="YYYY-MM-DD"
                            />
                          </View>
                          <View style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                            <Text style={{ fontSize: 24, color: '#999', width: 60 }}>离店</Text>
                            <Input
                              style={{
                                flex: 1,
                                fontSize: 26,
                                padding: '8rpx 16rpx',
                                background: '#f5f5f5',
                                borderRadius: 8
                              }}
                              type="text"
                              value={editCheckOut}
                              onInput={(e) => setEditCheckOut(e.detail.value)}
                              placeholder="YYYY-MM-DD"
                            />
                          </View>
                          <View style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                            <Text style={{ fontSize: 24, color: '#999', width: 60 }}>日价</Text>
                            <Input
                              style={{
                                flex: 1,
                                fontSize: 26,
                                padding: '8rpx 16rpx',
                                background: '#f5f5f5',
                                borderRadius: 8
                              }}
                              type="digit"
                              value={editPrice}
                              onInput={(e) => setEditPrice(e.detail.value)}
                              placeholder="每日价格"
                            />
                            <Text style={{ fontSize: 24, color: '#999', marginLeft: 8 }}>元/晚</Text>
                          </View>
                          <View style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                            <View
                              style={{
                                flex: 1,
                                padding: '8rpx 0',
                                textAlign: 'center',
                                background: '#f0f0f0',
                                color: '#666',
                                borderRadius: 8,
                                fontSize: 24
                              }}
                              onClick={() => setEditingBookingId(null)}
                            >
                              取消
                            </View>
                            <View
                              style={{
                                flex: 1,
                                padding: '8rpx 0',
                                textAlign: 'center',
                                background: '#FF8C42',
                                color: '#fff',
                                borderRadius: 8,
                                fontSize: 24
                              }}
                              onClick={saveEditBooking}
                            >
                              保存
                            </View>
                          </View>
                        </View>
                      ) : (
                        <>
                          <View className={styles.bookingDates}>
                            <Text className={styles.bookingDate}>
                              {booking.checkInDate} → {booking.checkOutDate}
                            </Text>
                            <Text className={styles.bookingDays}>
                              共{booking.days}晚 · ¥{booking.baseAmount.toFixed(2)}
                            </Text>
                          </View>
                          <View className={`${styles.bookingStatus} ${styles[booking.status]}`}>
                            {booking.statusText}
                          </View>
                          <View
                            className={styles.bookingEditBtn}
                            onClick={() => startEditBooking(booking)}
                          >
                            调整
                          </View>
                        </>
                      )}
                    </View>
                  ))
                )}
              </View>
            )}
          </View>
        ))
      )}

      {previewVisible && previewRule && (
        <View className={styles.previewMask} onClick={() => setPreviewVisible(false)}>
          <View className={styles.previewContent} onClick={(e) => e.stopPropagation()}>
            <View className={styles.previewHeader}>
              <Text className={styles.previewTitle}>生成预览</Text>
              <Text className={styles.previewClose} onClick={() => setPreviewVisible(false)}>✕</Text>
            </View>

            <View className={styles.previewRuleInfo}>
              <Text className={styles.previewRuleName}>{previewRule.name}</Text>
              <Text className={styles.previewRuleMeta}>
                {previewRule.roomName} · ¥{previewRule.dailyPrice}/晚 · 未来4周
              </Text>
            </View>

            <View className={styles.previewStats}>
              <View className={styles.previewStatItem}>
                <Text className={styles.previewStatValue} style={{ color: '#4CAF50' }}>
                  {previewItems.filter(i => i.status === 'new').length}
                </Text>
                <Text className={styles.previewStatLabel}>可生成</Text>
              </View>
              <View className={styles.previewStatItem}>
                <Text className={styles.previewStatValue} style={{ color: '#FF9800' }}>
                  {previewItems.filter(i => i.status === 'locked').length}
                </Text>
                <Text className={styles.previewStatLabel}>已锁房</Text>
              </View>
              <View className={styles.previewStatItem}>
                <Text className={styles.previewStatValue} style={{ color: '#f44336' }}>
                  {previewItems.filter(i => i.status === 'conflict').length}
                </Text>
                <Text className={styles.previewStatLabel}>房间冲突</Text>
              </View>
              <View className={styles.previewStatItem}>
                <Text className={styles.previewStatValue} style={{ color: '#999' }}>
                  {previewItems.filter(i => i.status === 'exists').length}
                </Text>
                <Text className={styles.previewStatLabel}>已存在</Text>
              </View>
            </View>

            <ScrollView scrollY style={{ maxHeight: 500 }} className={styles.previewList}>
              {previewItems.map((item, idx) => (
                <View
                  key={idx}
                  className={`${styles.previewItem} ${styles[`preview-${item.status}`]}`}
                >
                  <View className={styles.previewItemDate}>
                    <Text className={styles.previewItemDay}>{item.checkIn.slice(5)}</Text>
                    <Text className={styles.previewItemWeekday}>
                      {getWeekdayName(new Date(item.checkIn).getDay())}
                    </Text>
                  </View>
                  <View className={styles.previewItemInfo}>
                    {item.status === 'new' && (
                      <>
                        <Text className={styles.previewItemTitle}>✅ 可正常生成</Text>
                        <Text className={styles.previewItemDesc}>
                          {item.checkIn} → {item.checkOut} · 1晚 · ¥{previewRule.dailyPrice}
                        </Text>
                      </>
                    )}
                    {item.status === 'locked' && (
                      <>
                        <Text className={styles.previewItemTitle}>🔒 {item.lockTypeText || '锁房'}</Text>
                        <Text className={styles.previewItemDesc}>{item.reason}</Text>
                      </>
                    )}
                    {item.status === 'conflict' && (
                      <>
                        <Text className={styles.previewItemTitle}>⚠️ 房间冲突</Text>
                        <Text className={styles.previewItemDesc}>{item.reason}</Text>
                      </>
                    )}
                    {item.status === 'exists' && (
                      <>
                        <Text className={styles.previewItemTitle}>⏭️ 已存在</Text>
                        <Text className={styles.previewItemDesc}>{item.reason}</Text>
                      </>
                    )}
                  </View>
                </View>
              ))}
            </ScrollView>

            <View className={styles.previewFooter}>
              {previewItems.filter(i => i.status === 'new').length === 0 ? (
                <View
                  className={styles.previewConfirmBtn}
                  style={{ flex: 1, background: '#ddd', color: '#666' }}
                  onClick={() => setPreviewVisible(false)}
                >
                  知道了
                </View>
              ) : (
                <>
                  <View
                    className={styles.previewCancelBtn}
                    onClick={() => setPreviewVisible(false)}
                  >
                    取消
                  </View>
                  <View
                    className={styles.previewConfirmBtn}
                    onClick={doGenerateFromPreview}
                  >
                    确认生成 {previewItems.filter(i => i.status === 'new').length} 条
                  </View>
                </>
              )}
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default RecurringPage;
