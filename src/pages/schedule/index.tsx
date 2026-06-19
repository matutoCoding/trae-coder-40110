import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import CalendarView from '@/components/CalendarView';
import RoomCard from '@/components/RoomCard';
import EmptyState from '@/components/EmptyState';
import { mockRooms, getRoomStatusText } from '@/data/rooms';
import { useAppStore } from '@/store/AppContext';
import { formatDate } from '@/utils/date';
import type { RoomStatus } from '@/types/room';

type FilterType = 'all' | RoomStatus;
type ViewType = 'list' | 'schedule';

const SchedulePage: React.FC = () => {
  const { bookings } = useAppStore();
  const [filter, setFilter] = useState<FilterType>('all');
  const [viewType, setViewType] = useState<ViewType>('list');
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date(), 'YYYY-MM-DD'));

  const getRoomStatusByDate = (roomId: string, date: string): RoomStatus => {
    const booking = bookings.find(b => {
      return b.roomId === roomId &&
        date >= b.checkInDate &&
        date < b.checkOutDate &&
        (b.status === 'checked_in' || b.status === 'confirmed');
    });

    if (booking) {
      return booking.status === 'checked_in' ? 'occupied' : 'occupied';
    }

    const room = mockRooms.find(r => r.id === roomId);
    return room?.status || 'available';
  };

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
              <RoomCard key={room.id} room={{
                ...room,
                status: getRoomStatusByDate(room.id, selectedDate)
              }} />
            ))}
          </View>
        ) : (
          <View className={styles.roomList}>
            {filteredRooms.map(room => {
              const schedule = get7DaySchedule(room.id);
              const currentStatus = getRoomStatusByDate(room.id, selectedDate);
              return (
                <View
                  key={room.id}
                  className={styles.scheduleRow}
                  onClick={() => Taro.navigateTo({ url: `/pages/room-detail/index?id=${room.id}` })}
                >
                  <View className={styles.roomInfo}>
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
                      />
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default SchedulePage;
