import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import CalendarView from '@/components/CalendarView';
import RoomCard from '@/components/RoomCard';
import EmptyState from '@/components/EmptyState';
import { mockRooms, getRoomStatusText } from '@/data/rooms';
import { useAppStore } from '@/store/AppContext';
import { formatDate } from '@/utils/date';
import type { RoomStatus } from '@/types/room';
import type { Booking } from '@/types/booking';

type FilterType = 'all' | RoomStatus;
type ViewType = 'list' | 'schedule';

const SchedulePage: React.FC = () => {
  const { bookings } = useAppStore();
  const [filter, setFilter] = useState<FilterType>('all');
  const [viewType, setViewType] = useState<ViewType>('list');
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date(), 'YYYY-MM-DD'));

  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [detailRoomId, setDetailRoomId] = useState<string>('');
  const [detailDate, setDetailDate] = useState<string>('');

  const getRoomStatusByDate = (roomId: string, date: string): RoomStatus => {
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

  const detailRoom = useMemo(() =>
    mockRooms.find(r => r.id === detailRoomId),
    [detailRoomId]
  );
  const detailBooking = useMemo(() =>
    detailRoomId && detailDate ? getBookingOnDate(detailRoomId, detailDate) : undefined,
    [detailRoomId, detailDate, bookings]
  );
  const detailStatus = useMemo(() =>
    detailRoomId && detailDate ? getRoomStatusByDate(detailRoomId, detailDate) : 'available',
    [detailRoomId, detailDate, bookings]
  );

  const statusCounts = useMemo(() => {
    const counts = { all: mockRooms.length, available: 0, occupied: 0, cleaning: 0 };
    mockRooms.forEach(room => {
      const status = getRoomStatusByDate(room.id, selectedDate);
      if (status === 'available') counts.available++;
      if (status === 'occupied') counts.occupied++;
      if (status === 'cleaning') counts.cleaning++;
    });
    return counts;
  }, [bookings, selectedDate]);

  const filteredRooms = useMemo(() => {
    if (filter === 'all') return mockRooms;
    return mockRooms.filter(r => getRoomStatusByDate(r.id, selectedDate) === filter);
  }, [filter, bookings, selectedDate]);

  const get7DaySchedule = (roomId: string) => {
    const baseDate = new Date(selectedDate);
    const schedule: { date: string; status: RoomStatus }[] = [];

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
    { key: 'cleaning', label: '清洁中' }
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
            <Text className={styles.count}>({statusCounts[opt.key]})</Text>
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

      <ScrollView scrollY style={{ maxHeight: 'calc(100vh - 600rpx)' }}>
        {filteredRooms.length === 0 ? (
          <EmptyState icon="🏠" title="暂无符合条件的房间" desc="换个筛选条件试试吧" />
        ) : viewType === 'list' ? (
          <View className={styles.roomList}>
            {filteredRooms.map(room => (
              <View key={room.id} onClick={() => handleRoomDateClick(room.id, selectedDate)}>
                <RoomCard
                  room={{
                    ...room,
                    status: getRoomStatusByDate(room.id, selectedDate)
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
                    <View className={`${styles.roomStatusBadge} ${styles[currentStatus]}`}>
                      {getRoomStatusText(currentStatus)}
                    </View>
                  </View>
                  <View className={styles.scheduleBar}>
                    {schedule.map((s, idx) => (
                      <View
                        key={idx}
                        className={`${styles.scheduleCell} ${styles[s.status]} ${s.date === selectedDate ? styles.selected : ''}`}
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
                <View className={`${styles.modalStatusBadge} ${styles[detailStatus]}`} style={{ marginLeft: 12 }}>
                  {getRoomStatusText(detailStatus)}
                </View>
              </View>
            </View>

            {detailBooking ? (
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
            ) : (
              <View className={styles.modalEmpty}>
                <EmptyState
                  icon="✅"
                  title="当天空闲"
                  desc="该房间在选定日期没有预订，可以安排入住"
                />
              </View>
            )}
          </View>
        </View>
      )}
    </View>
  );
};

export default SchedulePage;
