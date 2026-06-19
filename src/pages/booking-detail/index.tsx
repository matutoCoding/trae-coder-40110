import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import styles from './index.module.scss';
import { mockBookings } from '@/data/bookings';
import { mockDiscounts } from '@/data/discounts';
import { generateBillFromBooking } from '@/utils/billing';
import DiscountTag from '@/components/DiscountTag';

const BookingDetailPage: React.FC = () => {
  const router = useRouter();
  const bookingId = router.params.id || 'bk001';
  const booking = mockBookings.find(b => b.id === bookingId) || mockBookings[0];

  const bill = generateBillFromBooking(booking, mockDiscounts.slice(0, 3));

  const handleCheckIn = () => {
    Taro.showToast({ title: '已办理入住', icon: 'success' });
    console.log('[BookingDetail] 办理入住:', bookingId);
  };

  const handleGenerateBill = () => {
    console.log('[BookingDetail] 生成账单:', bill);
    Taro.showModal({
      title: '账单已生成',
      content: `订单号：${bill.billNo}\n应付金额：¥${bill.finalAmount.toFixed(2)}`,
      showCancel: false
    });
  };

  const handleEdit = () => {
    Taro.showToast({ title: '编辑功能开发中', icon: 'none' });
    console.log('[BookingDetail] 编辑预订:', bookingId);
  };

  return (
    <View className={styles.container}>
      <View className={styles.statusBanner}>
        <Text className={styles.statusText}>{booking.statusText}</Text>
        <Text className={styles.statusSub}>订单号：{booking.orderNo}</Text>
      </View>

      <View className={styles.content}>
        <View className={styles.card}>
          <Text className={styles.sectionTitle}>🐾 宠物信息</Text>
          <View className={styles.petInfo}>
            <Image className={styles.petAvatar} src={booking.pet.avatar} mode="aspectFill" />
            <View className={styles.petDetail}>
              <Text className={styles.petName}>{booking.pet.name}</Text>
              <Text className={styles.petMeta}>
                {booking.pet.breed} · {booking.pet.age}岁 · {booking.pet.weight}kg
              </Text>
            </View>
          </View>
        </View>

        <View className={styles.card}>
          <Text className={styles.sectionTitle}>🏠 入住信息</Text>
          <View className={styles.infoRow}>
            <Text className={styles.label}>房间</Text>
            <Text className={styles.value}>{booking.roomName}（{booking.roomNumber}）</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.label}>入住日期</Text>
            <Text className={styles.value}>{booking.checkInDate}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.label}>离店日期</Text>
            <Text className={styles.value}>{booking.checkOutDate}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.label}>入住天数</Text>
            <Text className={styles.value}>{booking.days}晚</Text>
          </View>
          {booking.specialRequirements && (
            <View className={styles.infoRow}>
              <Text className={styles.label}>特殊要求</Text>
              <Text className={styles.value}>{booking.specialRequirements}</Text>
            </View>
          )}
        </View>

        <View className={styles.card}>
          <Text className={styles.sectionTitle}>👤 客户信息</Text>
          <View className={styles.infoRow}>
            <Text className={styles.label}>姓名</Text>
            <Text className={styles.value}>{booking.customerName}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.label}>电话</Text>
            <Text className={styles.value}>{booking.customerPhone}</Text>
          </View>
        </View>

        <View className={styles.card}>
          <Text className={styles.sectionTitle}>💰 费用明细</Text>
          <View className={styles.priceRow}>
            <Text className={styles.priceLabel}>房费（¥{booking.dailyPrice} × {booking.days}晚）</Text>
            <Text className={styles.priceValue}>¥{booking.baseAmount.toFixed(2)}</Text>
          </View>
          {bill.discountApplications.length > 0 && (
            <View style={{ marginVertical: 16 }}>
              <Text className={styles.priceLabel} style={{ marginBottom: 8 }}>优惠应用：</Text>
              <View>
                {bill.discountApplications.map(app => (
                  <View key={app.discountId} style={{ marginBottom: 4 }}>
                    <DiscountTag
                      discount={{
                        id: app.discountId,
                        name: app.discountName,
                        type: app.discountType,
                        typeText: '',
                        scope: 'all',
                        scopeText: '',
                        description: '',
                        value: 0,
                        minAmount: 0,
                        priority: 0,
                        isEnabled: true
                      }}
                      showValue={false}
                    />
                    <Text style={{ fontSize: 24, color: '#4CAF50' }}> -¥{app.discountAmount.toFixed(2)}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
          {bill.discountAmount > 0 && (
            <View className={styles.priceRow}>
              <Text className={styles.priceLabel}>优惠减免</Text>
              <Text className={styles.priceValue} style={{ color: '#4CAF50' }}>-¥{bill.discountAmount.toFixed(2)}</Text>
            </View>
          )}
          <View className={styles.totalRow}>
            <Text className={styles.totalLabel}>应付金额</Text>
            <Text className={styles.totalValue}>¥{bill.finalAmount.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      <View className={styles.footer}>
        <View className={`${styles.btn} ${styles.secondary}`} onClick={handleEdit}>
          编辑预订
        </View>
        <View className={`${styles.btn} ${styles.primary}`} onClick={booking.status === 'confirmed' ? handleCheckIn : handleGenerateBill}>
          {booking.status === 'confirmed' ? '办理入住' : '生成账单'}
        </View>
      </View>
    </View>
  );
};

export default BookingDetailPage;
