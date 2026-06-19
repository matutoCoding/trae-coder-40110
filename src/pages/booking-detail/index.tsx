import React, { useMemo } from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import styles from './index.module.scss';
import { useAppStore } from '@/store/AppContext';
import { generateBillFromBooking } from '@/utils/billing';
import DiscountTag from '@/components/DiscountTag';

const BookingDetailPage: React.FC = () => {
  const router = useRouter();
  const bookingId = router.params.id || 'bk001';

  const { bookings, discounts, discountOrder, addBill, hasBillForBooking } = useAppStore();

  const booking = useMemo(
    () => bookings.find(b => b.id === bookingId) || bookings[0],
    [bookings, bookingId]
  );

  const bill = useMemo(() => {
    if (!booking) return null;
    return generateBillFromBooking(booking, discounts, discountOrder);
  }, [booking, discounts, discountOrder]);

  const alreadyHasBill = useMemo(
    () => hasBillForBooking(bookingId),
    [hasBillForBooking, bookingId]
  );

  const handleCheckIn = () => {
    Taro.showToast({ title: '已办理入住', icon: 'success' });
    console.log('[BookingDetail] 办理入住:', bookingId);
  };

  const handleGenerateBill = () => {
    if (!booking || !bill) return;

    if (alreadyHasBill) {
      Taro.showModal({
        title: '账单已存在',
        content: '该预订已生成过账单，是否重新生成？（会覆盖原有账单）',
        confirmText: '重新生成',
        success: (res) => {
          if (res.confirm) {
            doGenerateBill();
          }
        }
      });
      return;
    }

    doGenerateBill();
  };

  const doGenerateBill = () => {
    if (!booking || !bill) return;

    const finalBill = {
      ...bill,
      id: `bill_${booking.id}_${Date.now()}`,
      billNo: `BL${Date.now()}`,
      bookingId: booking.id,
      orderNo: booking.orderNo,
      petId: booking.petId,
      petName: booking.pet?.name
    };

    addBill(finalBill);
    console.log('[BookingDetail] 账单已生成并加入列表:', finalBill.billNo);

    Taro.showModal({
      title: '账单生成成功',
      content: `账单号：${finalBill.billNo}\n应付金额：¥${finalBill.finalAmount.toFixed(2)}\n\n可在「账单」页面查看详情`,
      confirmText: '去查看',
      cancelText: '知道了',
      success: (res) => {
        if (res.confirm) {
          Taro.switchTab({ url: '/pages/billing/index' });
        }
      }
    });
  };

  const handleEdit = () => {
    Taro.showToast({ title: '编辑功能开发中', icon: 'none' });
    console.log('[BookingDetail] 编辑预订:', bookingId);
  };

  if (!booking) {
    return <View className={styles.container}>预订不存在</View>;
  }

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

        {bill && (
          <View className={styles.card}>
            <View style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text className={styles.sectionTitle}>💰 费用明细</Text>
              {alreadyHasBill && (
                <Text style={{ fontSize: 22, color: '#4CAF50' }}>✓ 已生成账单</Text>
              )}
            </View>
            <View className={styles.priceRow}>
              <Text className={styles.priceLabel}>房费（¥{booking.dailyPrice} × {booking.days}晚）</Text>
              <Text className={styles.priceValue}>¥{booking.baseAmount.toFixed(2)}</Text>
            </View>
            {bill.discountApplications.length > 0 && (
              <View style={{ marginVertical: 16 }}>
                <Text className={styles.priceLabel} style={{ marginBottom: 8 }}>优惠应用（共{bill.discountApplications.length}项）：</Text>
                {bill.discountApplications.map((app, idx) => (
                  <View key={app.discountId} style={{ marginBottom: 8, paddingLeft: 16 }}>
                    <View style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <Text style={{ fontSize: 24, color: '#999' }}>{idx + 1}.</Text>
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
                    <Text style={{ fontSize: 22, color: '#bbb', paddingLeft: 28 }}>
                      计算: ¥{app.originalAmount.toFixed(2)} → ¥{app.finalAmount.toFixed(2)}
                    </Text>
                  </View>
                ))}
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
            {bill.hadNegativeProtection && (
              <Text style={{ fontSize: 22, color: '#FF9800', marginTop: 8 }}>
                ⚠️ 负值兜底保护：优惠后金额不低于0元
              </Text>
            )}
          </View>
        )}
      </View>

      <View className={styles.footer}>
        <View className={`${styles.btn} ${styles.secondary}`} onClick={handleEdit}>
          编辑预订
        </View>
        <View className={`${styles.btn} ${styles.primary}`} onClick={booking.status === 'confirmed' ? handleCheckIn : handleGenerateBill}>
          {booking.status === 'confirmed' ? '办理入住' : alreadyHasBill ? '重新生成账单' : '生成账单'}
        </View>
      </View>
    </View>
  );
};

export default BookingDetailPage;
