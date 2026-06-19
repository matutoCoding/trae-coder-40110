import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Image, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import CalendarView from '@/components/CalendarView';
import RoomCard from '@/components/RoomCard';
import EmptyState from '@/components/EmptyState';
import { mockRooms, getRoomStatusText } from '@/data/rooms';
import { useAppStore } from '@/store/AppContext';
import { formatDate, getDaysDiff } from '@/utils/date';
import type { RoomStatus } from '@/types/room';
import type { Booking } from '@/types/booking';
import type { RoomLockType } from '@/types/roomLock';

type FilterType = 'all' | RoomStatus | 'locked';
type ViewType = 'list' | 'schedule' | 'rate';
type RateDays = 7 | 30;

const SchedulePage: React.FC = () => {
  const { bookings, roomLocks, isRoomLocked, addRoomLock, removeRoomLock, getRoomLocksForRoom } = useAppStore();
  const [filter, setFilter] = useState<FilterType>('all');
  const [viewType, setViewType] = useState<ViewType>('list');
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date(), 'YYYY-MM-DD'));

  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [detailRoomId, setDetailRoomId] = useState<string>('');
  const [detailDate, setDetailDate] = useState<string>('');

  const [lockFormVisible, setLockFormVisible] = useState(false);
  const [lockType, setLockType] = useState<RoomLockType>('maintenance');
  const [lockStartDate, setLockStartDate] = useState('');
  const [lockEndDate, setLockEndDate] = useState('');
  const [lockReason, setLockReason] = useState('');

  const [rateDays, setRateDays] = useState<RateDays>(7);
  const [expandedDate, setExpandedDate] = useState<string | null>(null);

  const getRateData = () => {
    const today = new Date();
    const data: {
      date: string;
      weekday: string;
      occupied: number;
      locked: number;
      available: number;
      total: number;
      rate: number;
      income: number;
    }[] = [];

    for (let i = 0; i < rateDays; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const dateStr = formatDate(d, 'YYYY-MM-DD');
      const weekday = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];

      let occupied = 0;
      let locked = 0;
      let income = 0;
      const total = mockRooms.length;

      mockRooms.forEach(room => {
        const status = getRoomStatusByDate(room.id, dateStr);
        if (status === 'occupied') {
          occupied++;
          const booking = getBookingOnDate(room.id, dateStr);
          if (booking) {
            income += booking.dailyPrice;
          }
        } else if (status === 'locked') {
          locked++;
        }
      });

      data.push({
        date: dateStr,
        weekday,
        occupied,
        locked,
        available: total - occupied - locked,
        total,
        rate: total > 0 ? Math.round((occupied / total) * 100) : 0,
        income: Math.round(income * 100) / 100,
      });
    }

    return data;
  };

  const getRoomStatusByDate = (roomId: string, date: string): RoomStatus | 'locked' => {
    const lock = isRoomLocked(roomId, date);
    if (lock) return 'locked';

    const booking = bookings.find(b => {
      return b.roomId === roomId &&
        date >= b.checkInDate &&
        date < b.checkOutDate &&
        (b.status === 'checked_in' || b.status === 'confirmed');
    });

    if (booking) {
      return 'occupied';
    }

    const todayStr = formatDate(new Date(), 'YYYY-MM-DD');
    if (date > todayStr) {
      return 'available';
    }

    const room = mockRooms.find(r => r.id === roomId);
    return room?.status || 'available';
  };

  const getBookingOnDate = (roomId: string, date: string): Booking | undefined => {
    return bookings.find(b => {
      return b.roomId === roomId &&
        date >= b.checkInDate &&
        date < b.checkOutDate &&
        (b.status === 'checked_in' || b.status === 'confirmed');
    });
  };

  const handleRoomDateClick = (roomId: string, date: string) => {
    setDetailRoomId(roomId);
    setDetailDate(date);
    setDetailModalVisible(true);
  };

  const handleGoToBookingDetail = (bookingId: string) => {
    setDetailModalVisible(false);
    Taro.navigateTo({ url: `/pages/booking-detail/index?id=${bookingId}` });
  };

  const openLockForm = () => {
    setLockStartDate(detailDate);
    const nextDay = new Date(detailDate);
    nextDay.setDate(nextDay.getDate() + 1);
    setLockEndDate(formatDate(nextDay, 'YYYY-MM-DD'));
    setLockReason('');
    setLockType('maintenance');
    setLockFormVisible(true);
  };

  const handleAddLock = () => {
    if (!detailRoomId || !lockStartDate || !lockEndDate) return;

    const days = getDaysDiff(lockStartDate, lockEndDate);
    if (days <= 0) {
      Taro.showToast({ title: '结束日期需晚于开始日期', icon: 'none' });
      return;
    }

    const room = mockRooms.find(r => r.id === detailRoomId);
    if (!room) return;

    const typeTextMap: Record<RoomLockType, string> = {
      maintenance: '维修',
      cleaning: '深度清洁',
      reserved: '留房',
      other: '其他'
    };

    const newLock = {
      id: `lock_${Date.now()}`,
      roomId: detailRoomId,
      roomName: room.name,
      roomNumber: room.roomNumber,
      type: lockType,
      typeText: typeTextMap[lockType],
      startDate: lockStartDate,
      endDate: lockEndDate,
      days,
      reason: lockReason,
      createdAt: formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss')
    };

    addRoomLock(newLock);
    setLockFormVisible(false);
    Taro.showToast({ title: '锁房成功', icon: 'success' });
    console.log('[Schedule] 新增锁房:', newLock);
  };

  const handleRemoveLock = (lockId: string) => {
    Taro.showModal({
      title: '取消锁房',
      content: '确认取消此锁房记录？',
      success: (res) => {
        if (res.confirm) {
          removeRoomLock(lockId);
          Taro.showToast({ title: '已取消', icon: 'success' });
        }
      }
    });
  };

  const detailRoom = useMemo(() =>
    mockRooms.find(r => r.id === detailRoomId),
    [detailRoomId]
  );
  const detailBooking = useMemo(() =>
    detailRoomId && detailDate ? getBookingOnDate(detailRoomId, detailDate) : undefined,
    [detailRoomId, detailDate, bookings]
  );
  const detailLock = useMemo(() =>
    detailRoomId && detailDate ? isRoomLocked(detailRoomId, detailDate) : null,
    [detailRoomId, detailDate, roomLocks]
  );
  const detailStatus = useMemo(() =>
    detailRoomId && detailDate ? getRoomStatusByDate(detailRoomId, detailDate) : 'available',
    [detailRoomId, detailDate, bookings, roomLocks]
  );
  const detailRoomLocks = useMemo(() =>
    detailRoomId ? getRoomLocksForRoom(detailRoomId) : [],
    [detailRoomId, roomLocks]
  );

  const statusCounts = useMemo(() => {
    const counts = { all: mockRooms.length, available: 0, occupied: 0, cleaning: 0, locked: 0 };
    mockRooms.forEach(room => {
      const status = getRoomStatusByDate(room.id, selectedDate);
      if (status === 'available') counts.available++;
      if (status === 'occupied') counts.occupied++;
      if (status === 'cleaning') counts.cleaning++;
      if (status === 'locked') counts.locked++;
    });
    return counts;
  }, [bookings, roomLocks, selectedDate]);

  const filteredRooms = useMemo(() => {
    if (filter === 'all') return mockRooms;
    return mockRooms.filter(r => getRoomStatusByDate(r.id, selectedDate) === filter);
  }, [filter, bookings, roomLocks, selectedDate]);

  const get7DaySchedule = (roomId: string) => {
    const baseDate = new Date(selectedDate);
    const schedule: { date: string; status: RoomStatus | 'locked' }[] = [];

    for (let i = 0; i < 7; i++) {
      const d = new Date(baseDate);
      d.setDate(d.getDate() + i);
      const dateStr = formatDate(d, 'YYYY-MM-DD');
      const status = getRoomStatusByDate(roomId, dateStr);
      schedule.push({ date: dateStr, status });
    }
    return schedule;
  };

  const filterOptions: { key: FilterType; label: string }[] = [
    { key: 'all', label: '全部' },
    { key: 'available', label: '空闲' },
    { key: 'occupied', label: '占用' },
    { key: 'locked', label: '已锁' },
    { key: 'cleaning', label: '清洁中' }
  ];

  const lockTypeOptions: { key: RoomLockType; label: string; icon: string }[] = [
    { key: 'maintenance', label: '维修', icon: '🔧' },
    { key: 'cleaning', label: '深度清洁', icon: '🧹' },
    { key: 'reserved', label: '留房', icon: '🔒' },
    { key: 'other', label: '其他', icon: '📝' }
  ];

  return (
    <View className={styles.container}>
      <View className={styles.filterBar}>
        {filterOptions.map(opt => (
          <View
            key={opt.key}
            className={`${styles.filterItem} ${filter === opt.key ? styles.active : ''}`}
            onClick={() => setFilter(opt.key)}
          >
            {opt.label}
            <Text className={styles.count}>({statusCounts[opt.key as keyof typeof statusCounts]})</Text>
          </View>
        ))}
      </View>

      <View className={styles.viewToggle}>
        <View
          className={`${styles.toggleItem} ${viewType === 'list' ? styles.active : ''}`}
          onClick={() => setViewType('list')}
        >
          📋 列表视图
        </View>
        <View
          className={`${styles.toggleItem} ${viewType === 'schedule' ? styles.active : ''}`}
          onClick={() => setViewType('schedule')}
        >
          📊 排期视图
        </View>
        <View
          className={`${styles.toggleItem} ${viewType === 'rate' ? styles.active : ''}`}
          onClick={() => setViewType('rate')}
        >
          📈 利用率
        </View>
      </View>

      {viewType === 'schedule' && (
        <>
          <View className={styles.calendarSection}>
            <CalendarView
              selectedDate={selectedDate}
              onSelect={setSelectedDate}
            />
          </View>
          <View className={styles.selectedDate}>
            当前选中：<Text className={styles.selectedDateHighlight}>{selectedDate}</Text>
          </View>
        </>
      )}

      {viewType === 'list' && (
        <View className={styles.selectedDate}>
          查看日期：<Text className={styles.selectedDateHighlight}>{selectedDate}</Text>
          <Text
            className={styles.todayBtn}
            onClick={() => setSelectedDate(formatDate(new Date(), 'YYYY-MM-DD'))}
          >
            回到今天
          </Text>
        </View>
      )}

      {viewType === 'rate' && (
        <View className={styles.rateSection}>
          <View className={styles.rateDaysToggle}>
            <View
              className={`${styles.rateDaysItem} ${rateDays === 7 ? styles.active : ''}`}
              onClick={() => setRateDays(7)}
            >
              未来7天
            </View>
            <View
              className={`${styles.rateDaysItem} ${rateDays === 30 ? styles.active : ''}`}
              onClick={() => setRateDays(30)}
            >
              未来30天
            </View>
          </View>
          <View className={styles.rateSummary}>
            <View className={styles.rateSummaryItem}>
              <Text className={styles.rateSummaryValue}>
                {Math.round(getRateData().reduce((s, d) => s + d.rate, 0) / getRateData().length)}%
              </Text>
              <Text className={styles.rateSummaryLabel}>平均占用率</Text>
            </View>
            <View className={styles.rateSummaryItem}>
              <Text className={styles.rateSummaryValue}>
                ¥{getRateData().reduce((s, d) => s + d.income, 0).toFixed(0)}
              </Text>
              <Text className={styles.rateSummaryLabel}>预计总收入</Text>
            </View>
            <View className={styles.rateSummaryItem}>
              <Text className={styles.rateSummaryValue}>
                {getRateData().reduce((s, d) => s + d.occupied, 0)}
              </Text>
              <Text className={styles.rateSummaryLabel}>房夜总数</Text>
            </View>
          </View>
        </View>
      )}

      <ScrollView scrollY style={{ maxHeight: 'calc(100vh - 600rpx)' }}>
        {viewType === 'rate' ? (
          <View className={styles.rateList}>
            {getRateData().map(d => (
              <View key={d.date}>
                <View
                  className={styles.rateItem}
                  onClick={() => setExpandedDate(expandedDate === d.date ? null : d.date)}
                >
                  <View className={styles.rateDate}>
                    <Text className={styles.rateDateText}>{d.date.slice(5)}</Text>
                    <Text className={styles.rateWeekday}>{d.weekday}</Text>
                  </View>
                  <View className={styles.rateBarWrap}>
                    <View className={styles.rateBar}>
                      <View
                        className={styles.rateBarOccupied}
                        style={{ width: `${d.rate}%` }}
                      />
                    </View>
                    <Text className={styles.ratePercent}>{d.rate}%</Text>
                  </View>
                  <View className={styles.rateIncome}>
                    <Text className={styles.rateIncomeText}>¥{d.income}</Text>
                  </View>
                  <View className={styles.rateArrow}>
                    <Text className={styles.rateArrowText}>
                      {expandedDate === d.date ? '▲' : '▼'}
                    </Text>
                  </View>
                </View>
                <View className={styles.rateStatRow}>
                  <View className={styles.rateStat}>
                    <Text className={styles.rateStatDot} style={{ background: '#4CAF50' }} />
                    <Text className={styles.rateStatText}>入住 {d.occupied}</Text>
                  </View>
                  <View className={styles.rateStat}>
                    <Text className={styles.rateStatDot} style={{ background: '#FF9800' }} />
                    <Text className={styles.rateStatText}>锁房 {d.locked}</Text>
                  </View>
                  <View className={styles.rateStat}>
                    <Text className={styles.rateStatDot} style={{ background: '#E0E0E0' }} />
                    <Text className={styles.rateStatText}>空闲 {d.available}</Text>
                  </View>
                </View>
                {expandedDate === d.date && (
                  <View className={styles.rateDetail}>
                    {mockRooms.map(room => {
                      const status = getRoomStatusByDate(room.id, d.date);
                      const booking = getBookingOnDate(room.id, d.date);
                      return (
                        <View
                          key={room.id}
                          className={`${styles.rateDetailItem} ${status === 'locked' ? styles.locked : status === 'occupied' ? styles.occupied : styles.available}`}
                          onClick={() => handleRoomDateClick(room.id, d.date)}
                        >
                          <View className={styles.rateDetailRoom}>
                            <Text className={styles.rateDetailRoomName}>{room.name}</Text>
                            <Text className={styles.rateDetailRoomNo}>{room.roomNumber}</Text>
                          </View>
                          <View className={styles.rateDetailStatus}>
                            {status === 'locked' && <Text className={styles.rateDetailStatusText}>🔒 已锁房</Text>}
                            {status === 'occupied' && booking && (
                              <View className={styles.rateDetailBooking}>
                                <Text className={styles.rateDetailPet}>{booking.petName}</Text>
                                <Text className={styles.rateDetailDates}>
                                  {booking.checkInDate} → {booking.checkOutDate}
                                </Text>
                              </View>
                            )}
                            {status === 'available' && <Text className={styles.rateDetailStatusText}>空闲可订</Text>}
                          </View>
                          <Text className={styles.rateDetailPrice}>
                            {status === 'occupied' ? `¥${booking?.dailyPrice || 0}` : `¥${room.pricePerDay}`}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                )}
              </View>
            ))}
          </View>
        ) : filteredRooms.length === 0 ? (
          <EmptyState icon="🏠" title="暂无符合条件的房间" desc="换个筛选条件试试吧" />
        ) : viewType === 'list' ? (
          <View className={styles.roomList}>
            {filteredRooms.map(room => (
              <View key={room.id} onClick={() => handleRoomDateClick(room.id, selectedDate)}>
                <RoomCard
                  room={{
                    ...room,
                    status: getRoomStatusByDate(room.id, selectedDate) === 'locked' ? 'cleaning' : getRoomStatusByDate(room.id, selectedDate) as RoomStatus
                  }}
                />
              </View>
            ))}
          </View>
        ) : (
          <View className={styles.roomList}>
            {filteredRooms.map(room => {
              const schedule = get7DaySchedule(room.id);
              const currentStatus = getRoomStatusByDate(room.id, selectedDate);
              return (
                <View key={room.id} className={styles.scheduleRow}>
                  <View
                    className={styles.roomInfo}
                    onClick={() => handleRoomDateClick(room.id, selectedDate)}
                  >
                    <Text className={styles.roomName}>{room.name}</Text>
                    <Text className={styles.roomNo}>{room.roomNumber}</Text>
                    <Text className={styles.roomPrice}>¥{room.pricePerDay}/晚</Text>
                    <View className={`${styles.roomStatusBadge} ${styles[currentStatus === 'locked' ? 'cleaning' : currentStatus]}`}>
                      {currentStatus === 'locked' ? '已锁房' : getRoomStatusText(currentStatus as RoomStatus)}
                    </View>
                  </View>
                  <View className={styles.scheduleBar}>
                    {schedule.map((s, idx) => (
                      <View
                        key={idx}
                        className={`${styles.scheduleCell} ${styles[s.status === 'locked' ? 'cleaning' : s.status]} ${s.date === selectedDate ? styles.selected : ''}`}
                        onClick={() => handleRoomDateClick(room.id, s.date)}
                      />
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {detailModalVisible && detailRoom && (
        <View className={styles.modalMask} onClick={() => setDetailModalVisible(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <View className={styles.modalHeader}>
              <Text className={styles.modalTitle}>房间占用详情</Text>
              <Text className={styles.modalClose} onClick={() => setDetailModalVisible(false)}>✕</Text>
            </View>

            <View className={styles.modalRoom}>
              <Text className={styles.modalRoomName}>{detailRoom.name}</Text>
              <Text className={styles.modalRoomNo}>{detailRoom.roomNumber} · ¥{detailRoom.pricePerDay}/晚</Text>
              <View className={styles.modalRoomDate}>
                📅 {detailDate}
                <View
                  className={`${styles.modalStatusBadge} ${styles[detailStatus === 'locked' ? 'cleaning' : detailStatus]}`}
                  style={{ marginLeft: 12 }}
                >
                  {detailStatus === 'locked' ? '已锁房' : detailStatus === 'occupied' ? '已占用' : detailStatus === 'available' ? '空闲' : getRoomStatusText(detailStatus as RoomStatus)}
                </View>
              </View>
            </View>

            {detailLock && (
              <View className={styles.modalBooking}>
                <View className={styles.modalSectionTitle}>🔒 当前锁房</View>
                <View className={styles.modalBookingCard}>
                  <View className={styles.modalInfoRow}>
                    <Text className={styles.modalInfoLabel}>锁房类型</Text>
                    <Text className={styles.modalInfoValue}>{detailLock.typeText}</Text>
                  </View>
                  <View className={styles.modalInfoRow}>
                    <Text className={styles.modalInfoLabel}>锁房日期</Text>
                    <Text className={styles.modalInfoValue}>{detailLock.startDate} → {detailLock.endDate}</Text>
                  </View>
                  <View className={styles.modalInfoRow}>
                    <Text className={styles.modalInfoLabel}>持续天数</Text>
                    <Text className={styles.modalInfoValue}>{detailLock.days}天</Text>
                  </View>
                  {detailLock.reason && (
                    <View className={styles.modalInfoRow}>
                      <Text className={styles.modalInfoLabel}>原因</Text>
                      <Text className={styles.modalInfoValue}>{detailLock.reason}</Text>
                    </View>
                  )}
                  <View
                    className={styles.modalGoBtn}
                    style={{ background: '#f44336' }}
                    onClick={() => handleRemoveLock(detailLock.id)}
                  >
                    取消锁房
                  </View>
                </View>
              </View>
            )}

            {detailBooking && !detailLock && (
              <View className={styles.modalBooking}>
                <View className={styles.modalSectionTitle}>🐾 当天预订</View>
                <View className={styles.modalBookingCard}>
                  <View className={styles.modalPetRow}>
                    <Image className={styles.modalPetAvatar} src={detailBooking.pet.avatar} mode="aspectFill" />
                    <View className={styles.modalPetInfo}>
                      <Text className={styles.modalPetName}>{detailBooking.pet.name}</Text>
                      <Text className={styles.modalPetMeta}>
                        {detailBooking.pet.breed} · {detailBooking.pet.age}岁
                      </Text>
                    </View>
                    <View className={`${styles.modalBookingStatus} ${styles[detailBooking.status]}`}>
                      {detailBooking.statusText}
                    </View>
                  </View>

                  <View className={styles.modalInfoRow}>
                    <Text className={styles.modalInfoLabel}>客户</Text>
                    <Text className={styles.modalInfoValue}>{detailBooking.customerName} · {detailBooking.customerPhone}</Text>
                  </View>
                  <View className={styles.modalInfoRow}>
                    <Text className={styles.modalInfoLabel}>入住日期</Text>
                    <Text className={styles.modalInfoValue}>{detailBooking.checkInDate}</Text>
                  </View>
                  <View className={styles.modalInfoRow}>
                    <Text className={styles.modalInfoLabel}>离店日期</Text>
                    <Text className={styles.modalInfoValue}>{detailBooking.checkOutDate}</Text>
                  </View>
                  <View className={styles.modalInfoRow}>
                    <Text className={styles.modalInfoLabel}>入住天数</Text>
                    <Text className={styles.modalInfoValue}>{detailBooking.days}晚 · ¥{detailBooking.baseAmount.toFixed(2)}</Text>
                  </View>
                  {detailBooking.specialRequirements && (
                    <View className={styles.modalInfoRow}>
                      <Text className={styles.modalInfoLabel}>特殊要求</Text>
                      <Text className={styles.modalInfoValue}>{detailBooking.specialRequirements}</Text>
                    </View>
                  )}

                  <View
                    className={styles.modalGoBtn}
                    onClick={() => handleGoToBookingDetail(detailBooking.id)}
                  >
                    查看预订详情 ›
                  </View>
                </View>
              </View>
            )}

            {!detailBooking && !detailLock && (
              <View className={styles.modalEmpty}>
                <EmptyState
                  icon="✅"
                  title="当天空闲"
                  desc="该房间在选定日期没有预订，可以安排入住"
                />
              </View>
            )}

            {detailRoomLocks.length > 0 && (
              <View className={styles.modalBooking}>
                <View className={styles.modalSectionTitle}>📌 该房间其他锁房</View>
                {detailRoomLocks.map(lock => (
                  <View key={lock.id} className={styles.modalLockItem}>
                    <View>
                      <Text className={styles.modalLockType}>{lock.typeText}</Text>
                      <Text className={styles.modalLockDate}>{lock.startDate} → {lock.endDate}（{lock.days}天）</Text>
                    </View>
                    <Text
                      className={styles.modalLockRemove}
                      onClick={() => handleRemoveLock(lock.id)}
                    >
                      取消
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {!detailLock && (
              <View className={styles.modalActionBtn} onClick={openLockForm}>
                🔒 快速锁房
              </View>
            )}
          </View>
        </View>
      )}

      {lockFormVisible && detailRoom && (
        <View className={styles.modalMask} onClick={() => setLockFormVisible(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <View className={styles.modalHeader}>
              <Text className={styles.modalTitle}>快速锁房</Text>
              <Text className={styles.modalClose} onClick={() => setLockFormVisible(false)}>✕</Text>
            </View>

            <View className={styles.lockForm}>
              <Text className={styles.lockFormRoom}>
                {detailRoom.name}（{detailRoom.roomNumber}）· ¥{detailRoom.pricePerDay}/晚
              </Text>

              <View className={styles.formItem}>
                <Text className={styles.formLabel}>锁房类型</Text>
                <View className={styles.lockTypeGrid}>
                  {lockTypeOptions.map(opt => (
                    <View
                      key={opt.key}
                      className={`${styles.lockTypeItem} ${lockType === opt.key ? styles.lockTypeActive : ''}`}
                      onClick={() => setLockType(opt.key)}
                    >
                      <Text className={styles.lockTypeIcon}>{opt.icon}</Text>
                      <Text className={styles.lockTypeLabel}>{opt.label}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View className={styles.formItem}>
                <Text className={styles.formLabel}>开始日期</Text>
                <Input
                  className={styles.formInput}
                  type="text"
                  value={lockStartDate}
                  onInput={(e) => setLockStartDate(e.detail.value)}
                  placeholder="YYYY-MM-DD"
                />
              </View>

              <View className={styles.formItem}>
                <Text className={styles.formLabel}>结束日期</Text>
                <Input
                  className={styles.formInput}
                  type="text"
                  value={lockEndDate}
                  onInput={(e) => setLockEndDate(e.detail.value)}
                  placeholder="YYYY-MM-DD（不含当日）"
                />
              </View>

              <View className={styles.formItem}>
                <Text className={styles.formLabel}>原因说明</Text>
                <Input
                  className={styles.formInput}
                  type="text"
                  value={lockReason}
                  onInput={(e) => setLockReason(e.detail.value)}
                  placeholder="请输入锁房原因（可选）"
                />
              </View>
            </View>

            <View className={styles.lockFormFooter}>
              <View
                className={styles.lockCancelBtn}
                onClick={() => setLockFormVisible(false)}
              >
                取消
              </View>
              <View
                className={styles.lockConfirmBtn}
                onClick={handleAddLock}
              >
                确认锁房
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default SchedulePage;
