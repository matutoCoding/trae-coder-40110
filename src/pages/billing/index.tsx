import React, { useState, useMemo } from 'react';
import { View, Text, Input, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import DiscountTag from '@/components/DiscountTag';
import EmptyState from '@/components/EmptyState';
import { useAppStore } from '@/store/AppContext';
import { calculateDiscount, formatDiscountValue } from '@/utils/discount';
import type { BillStatus } from '@/types/billing';
import type { Discount } from '@/types/discount';

const BillingPage: React.FC = () => {
  const { bills, discounts, discountOrder, updateDiscountOrder } = useAppStore();
  const [activeTab, setActiveTab] = useState<'list' | 'calc'>('list');
  const [filterStatus, setFilterStatus] = useState<BillStatus | 'all'>('all');
  const [inputAmount, setInputAmount] = useState<string>('1288');

  const enabledDiscounts = useMemo(() =>
    discounts.filter(d => d.isEnabled),
    [discounts]
  );

  const orderedDiscounts = useMemo(() => {
    const ordered = discountOrder
      .map(id => enabledDiscounts.find(d => d.id === id))
      .filter((d): d is Discount => d !== undefined);
    const remaining = enabledDiscounts.filter(d => !discountOrder.includes(d.id));
    return [...ordered, ...remaining];
  }, [discountOrder, enabledDiscounts]);

  const calcResult = useMemo(() => {
    const amount = parseFloat(inputAmount) || 0;
    return calculateDiscount(amount, discounts, discountOrder);
  }, [inputAmount, discounts, discountOrder]);

  const filteredBills = useMemo(() => {
    if (filterStatus === 'all') return bills;
    return bills.filter(b => b.status === filterStatus);
  }, [bills, filterStatus]);

  const totalUnpaid = useMemo(() =>
    bills
      .filter(b => b.status === 'unpaid' || b.status === 'partial')
      .reduce((s, b) => s + (b.finalAmount - b.paidAmount), 0)
      .toFixed(2),
    [bills]
  );

  const moveDiscount = (index: number, direction: 'up' | 'down') => {
    const newOrder = [...discountOrder];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newOrder.length) return;
    [newOrder[index], newOrder[targetIndex]] = [newOrder[targetIndex], newOrder[index]];
    updateDiscountOrder(newOrder);
    console.log('[Billing] 调整优惠顺序:', newOrder);
  };

  const statusFilters: { key: BillStatus | 'all'; label: string }[] = [
    { key: 'all', label: '全部' },
    { key: 'unpaid', label: '待支付' },
    { key: 'partial', label: '部分支付' },
    { key: 'paid', label: '已支付' }
  ];

  return (
    <View className={styles.container}>
      <View className={styles.tabs}>
        <View
          className={`${styles.tabItem} ${activeTab === 'list' ? styles.active : ''}`}
          onClick={() => setActiveTab('list')}
        >
          📋 账单列表
        </View>
        <View
          className={`${styles.tabItem} ${activeTab === 'calc' ? styles.active : ''}`}
          onClick={() => setActiveTab('calc')}
        >
          🧮 优惠计算
        </View>
      </View>

      {activeTab === 'list' ? (
        <ScrollView scrollY style={{ maxHeight: 'calc(100vh - 200rpx)' }}>
          <View className={styles.summaryCard}>
            <Text className={styles.summaryTitle}>待收款总额</Text>
            <View className={styles.summaryAmount}>¥{totalUnpaid}</View>
            <View className={styles.summarySub}>
              <Text className={styles.summarySubItem}>账单总数：{bills.length}</Text>
              <Text className={styles.summarySubItem}>待支付：{bills.filter(b => b.status === 'unpaid').length}笔</Text>
            </View>
          </View>

          <View className={styles.tabs} style={{ marginBottom: 24 }}>
            {statusFilters.map(f => (
              <View
                key={f.key}
                className={`${styles.tabItem} ${filterStatus === f.key ? styles.active : ''}`}
                onClick={() => setFilterStatus(f.key)}
              >
                {f.label}
              </View>
            ))}
          </View>

          {filteredBills.length === 0 ? (
            <EmptyState icon="📑" title="暂无账单" desc="稍后再来查看吧" />
          ) : (
            filteredBills.map(bill => (
              <View key={bill.id} className={styles.billCard}>
                <View className={styles.billHeader}>
                  <View>
                    <Text className={styles.billNo}>{bill.billNo}</Text>
                    <Text className={styles.billDate}>
                      开具日期：{bill.issueDate}
                    </Text>
                  </View>
                  <View className={`${styles.billStatus} ${styles[bill.status]}`}>
                    {bill.statusText}
                  </View>
                </View>

                <View className={styles.billInfo}>
                  <Text className={styles.billInfoLabel}>客户</Text>
                  <Text className={styles.billInfoValue}>
                    {bill.customerName} {bill.petName ? `· ${bill.petName}` : ''}
                  </Text>
                </View>
                <View className={styles.billInfo}>
                  <Text className={styles.billInfoLabel}>项目</Text>
                  <Text className={styles.billInfoValue}>
                    {bill.items.map(i => i.name).join('、')}
                  </Text>
                </View>
                {bill.discountApplications.length > 0 && (
                  <View className={styles.billInfo}>
                    <Text className={styles.billInfoLabel}>优惠</Text>
                    <View>
                      {bill.discountApplications.slice(0, 2).map(app => (
                        <DiscountTag
                          key={app.discountId}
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
                      ))}
                    </View>
                  </View>
                )}

                <View className={styles.billAmount}>
                  <View className={styles.amountDetail}>
                    <View className={styles.amountRow}>
                      <Text className={styles.amountLabel}>原价</Text>
                      <Text className={styles.amountValue}>¥{bill.originalAmount.toFixed(2)}</Text>
                    </View>
                    <View className={styles.amountRow}>
                      <Text className={styles.amountLabel}>优惠合计</Text>
                      <Text className={styles.amountValue} style={{ color: '#4CAF50' }}>-¥{bill.discountAmount.toFixed(2)}</Text>
                    </View>
                    {bill.paidAmount > 0 && (
                      <View className={styles.amountRow}>
                        <Text className={styles.amountLabel}>已付</Text>
                        <Text className={styles.amountValue}>¥{bill.paidAmount.toFixed(2)}</Text>
                      </View>
                    )}
                    {bill.hadNegativeProtection && (
                      <View className={styles.amountRow}>
                        <Text className={styles.amountLabel} style={{ color: '#FF9800' }}>负值兜底</Text>
                        <Text className={styles.amountValue} style={{ color: '#FF9800' }}>已启用</Text>
                      </View>
                    )}
                    <View className={styles.amountRow} style={{ marginTop: 8, paddingTop: 8, borderTop: '1rpx solid #eee' }}>
                      <Text className={styles.amountLabel} style={{ fontWeight: 600 }}>应付金额</Text>
                      <Text className={styles.amountFinal}>¥{bill.finalAmount.toFixed(2)}</Text>
                    </View>
                  </View>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      ) : (
        <ScrollView scrollY style={{ maxHeight: 'calc(100vh - 200rpx)' }}>
          <View className={styles.calcDemoCard}>
            <View className={styles.cardTitle}>
              <Text>🧮 多优惠叠加计算器</Text>
              <Text
                className={styles.configLink}
                onClick={() => Taro.navigateTo({ url: '/pages/discount-config/index' })}
              >
                优惠配置 ›
              </Text>
            </View>

            <View className={styles.inputRow}>
              <Text className={styles.inputLabel}>原始金额</Text>
              <Input
                className={styles.inputField}
                type="digit"
                value={inputAmount}
                onInput={(e) => setInputAmount(e.detail.value)}
                placeholder="请输入金额"
              />
              <Text style={{ color: '#999', fontSize: 24 }}>元</Text>
            </View>

            <View className={styles.discountList}>
              <View className={styles.cardTitle} style={{ marginBottom: 16, padding: 0 }}>
                <Text style={{ fontSize: 28 }}>优惠顺序（从上到下依次应用）</Text>
              </View>
              {orderedDiscounts.length === 0 ? (
                <EmptyState icon="🎫" title="暂无可用优惠" desc="请先启用优惠" />
              ) : (
                orderedDiscounts.map((discount, index) => (
                  <View key={discount.id} className={styles.discountItem}>
                    <View className={styles.discountOrder}>{index + 1}</View>
                    <View className={styles.discountInfo}>
                      <Text className={styles.discountName}>{discount.name}</Text>
                      <Text className={styles.discountValue}>
                        {formatDiscountValue(discount)}
                        {discount.maxDiscount ? ` · 最高减¥${discount.maxDiscount}` : ''}
                      </Text>
                    </View>
                    <View className={styles.orderBtns}>
                      <View
                        className={styles.orderBtn}
                        onClick={() => moveDiscount(index, 'up')}
                      >
                        ↑
                      </View>
                      <View
                        className={styles.orderBtn}
                        onClick={() => moveDiscount(index, 'down')}
                      >
                        ↓
                      </View>
                    </View>
                  </View>
                ))
              )}
            </View>

            <View className={styles.calcResult}>
              {calcResult.applications.length > 0 ? (
                calcResult.applications.map((app, idx) => (
                  <View key={idx}>
                    <View className={styles.calcStep}>
                      <Text className={styles.stepLabel}>
                        <Text>{idx + 1}. {app.discountName}</Text>
                      </Text>
                      <Text className={styles.stepValue}>
                        ¥{app.originalAmount.toFixed(2)}
                      </Text>
                    </View>
                    <View className={styles.calcStep}>
                      <Text className={styles.stepLabel}>
                        <Text className={styles.stepArrow}>    └─ 优惠 -¥{app.discountAmount.toFixed(2)}</Text>
                      </Text>
                      <Text className={`${styles.stepValue} ${styles.stepDiscount}`}>
                        → ¥{app.finalAmount.toFixed(2)}
                      </Text>
                    </View>
                  </View>
                ))
              ) : (
                <View className={styles.calcStep}>
                  <Text className={styles.stepLabel}>无可用优惠</Text>
                </View>
              )}

              <View className={styles.resultRow}>
                <Text className={styles.resultLabel}>应付金额</Text>
                <Text className={styles.resultValue}>¥{calcResult.finalAmount.toFixed(2)}</Text>
              </View>

              {calcResult.hadNegativeProtection && (
                <View className={styles.protectionBadge}>
                  ⚠️ 触发负值兜底校验，已将金额调整为0
                </View>
              )}
            </View>
          </View>

          <View className={styles.calcDemoCard}>
            <View className={styles.cardTitle}>
              <Text>📌 计算规则说明</Text>
            </View>
            <View style={{ fontSize: 26, color: '#666', lineHeight: 1.8 }}>
              <Text>1. 优惠按从上到下顺序依次应用</Text>
              {'\n'}
              <Text>2. 折扣券按当前金额百分比计算（如9折优惠10%）</Text>
              {'\n'}
              <Text>3. 满减券按当前金额是否满足门槛计算</Text>
              {'\n'}
              <Text>4. 最终金额不为负（负值兜底校验）</Text>
            </View>
          </View>
        </ScrollView>
      )}
    </View>
  );
};

export default BillingPage;
