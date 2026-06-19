import React, { useState, useMemo } from 'react';
import { View, Text, Input, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import DiscountTag from '@/components/DiscountTag';
import EmptyState from '@/components/EmptyState';
import { useAppStore } from '@/store/AppContext';
import { calculateDiscount, formatDiscountValue } from '@/utils/discount';
import { formatDate } from '@/utils/date';
import type { BillStatus } from '@/types/billing';
import type { Bill } from '@/types/billing';
import type { Discount } from '@/types/discount';

const BillingPage: React.FC = () => {
  const {
    bills,
    discounts,
    discountOrder,
    paymentRecords,
    updateDiscountOrder,
    updateBill,
    addPaymentRecord,
    getPaymentRecordsForBill
  } = useAppStore();
  const [activeTab, setActiveTab] = useState<'list' | 'calc'>('list');
  const [filterStatus, setFilterStatus] = useState<BillStatus | 'all'>('all');
  const [inputAmount, setInputAmount] = useState<string>('1288');

  const [payModalVisible, setPayModalVisible] = useState(false);
  const [payingBill, setPayingBill] = useState<Bill | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<'wechat' | 'alipay' | 'cash' | 'card' | 'transfer' | 'other'>('wechat');
  const [expandedBillId, setExpandedBillId] = useState<string | null>(null);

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

  const openPayModal = (bill: Bill) => {
    if (bill.status === 'paid' || bill.status === 'refunded') return;
    const remaining = bill.finalAmount - bill.paidAmount;
    setPayingBill(bill);
    setPayAmount(remaining.toFixed(2));
    setPayModalVisible(true);
  };

  const handleConfirmPay = () => {
    if (!payingBill) return;

    const amount = parseFloat(payAmount);
    if (isNaN(amount) || amount <= 0) {
      Taro.showToast({ title: '请输入有效金额', icon: 'none' });
      return;
    }

    const remaining = payingBill.finalAmount - payingBill.paidAmount;
    if (amount > remaining + 0.01) {
      Taro.showToast({ title: `收款金额不能超过待收¥${remaining.toFixed(2)}`, icon: 'none' });
      return;
    }

    const newPaidAmount = Number((payingBill.paidAmount + amount).toFixed(2));
    const isFullyPaid = Math.abs(newPaidAmount - payingBill.finalAmount) < 0.01;

    const methodTextMap: Record<string, string> = {
      wechat: '微信支付',
      alipay: '支付宝',
      cash: '现金',
      card: '银行卡',
      transfer: '转账',
      other: '其他'
    };

    const record = {
      id: `pay_${Date.now()}`,
      billId: payingBill.id,
      billNo: payingBill.billNo,
      amount: Number(amount.toFixed(2)),
      method: payMethod,
      methodText: methodTextMap[payMethod] || '其他',
      operator: '管理员',
      createdAt: formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss')
    };

    addPaymentRecord(record);

    updateBill(payingBill.id, {
      paidAmount: newPaidAmount,
      status: isFullyPaid ? 'paid' : 'partial',
      statusText: isFullyPaid ? '已支付' : '部分支付',
      paidAt: isFullyPaid ? formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss') : payingBill.paidAt
    });

    console.log('[Billing] 收款成功:', { billId: payingBill.id, amount, method: payMethod, newPaidAmount, isFullyPaid });
    Taro.showToast({ title: isFullyPaid ? '已全额收款' : '收款成功', icon: 'success' });
    setPayModalVisible(false);
    setPayingBill(null);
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
              {bills.filter(b => b.status === 'partial').length > 0 && (
                <Text className={styles.summarySubItem}>部分支付：{bills.filter(b => b.status === 'partial').length}笔</Text>
              )}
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
            filteredBills.map(bill => {
              const remaining = bill.finalAmount - bill.paidAmount;
              const canPay = bill.status === 'unpaid' || bill.status === 'partial';
              const billPayments = getPaymentRecordsForBill(bill.id);
              const isExpanded = expandedBillId === bill.id;
              return (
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
                      {canPay && remaining > 0 && (
                        <View className={styles.amountRow}>
                          <Text className={styles.amountLabel} style={{ color: '#FF8C42' }}>待收</Text>
                          <Text className={styles.amountValue} style={{ color: '#FF8C42', fontWeight: 600 }}>¥{remaining.toFixed(2)}</Text>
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

                  {canPay && (
                    <View
                      className={styles.payBtn}
                      onClick={() => openPayModal(bill)}
                    >
                      {bill.status === 'partial' ? `继续收款（剩余¥${remaining.toFixed(2)}）` : '立即收款'}
                    </View>
                  )}

                  {billPayments.length > 0 && (
                    <View
                      className={styles.payRecordToggle}
                      onClick={() => setExpandedBillId(isExpanded ? null : bill.id)}
                    >
                      <Text>📝 收款记录（{billPayments.length}笔）</Text>
                      <Text>{isExpanded ? '收起 ↑' : '展开 ↓'}</Text>
                    </View>
                  )}

                  {isExpanded && billPayments.length > 0 && (
                    <View className={styles.payRecordList}>
                      {billPayments.map((record, idx) => (
                      <View key={record.id} className={styles.payRecordItem}>
                        <View className={styles.payRecordLeft}>
                          <Text className={styles.payRecordMethod}>{record.methodText}</Text>
                          <Text className={styles.payRecordTime}>{record.createdAt}</Text>
                        </View>
                        <Text className={styles.payRecordAmount}>+¥{record.amount.toFixed(2)}</Text>
                      </View>
                    ))}
                    </View>
                  )}
                </View>
              );
            })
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

      {payModalVisible && payingBill && (
        <View className={styles.payModalMask} onClick={() => setPayModalVisible(false)}>
          <View className={styles.payModalContent} onClick={(e) => e.stopPropagation()}>
            <View className={styles.payModalHeader}>
              <Text className={styles.payModalTitle}>
                {payingBill.status === 'partial' ? '继续收款' : '账单收款'}
              </Text>
              <Text className={styles.payModalClose} onClick={() => setPayModalVisible(false)}>✕</Text>
            </View>

            <View className={styles.payModalInfo}>
              <View className={styles.payBillNo}>账单号：{payingBill.billNo}</View>
              <View className={styles.payCustomer}>{payingBill.customerName} · {payingBill.petName || ''}</View>
            </View>

            <View className={styles.payAmountRow}>
              <Text className={styles.payAmountLabel}>应付总额</Text>
              <Text className={styles.payAmountValue}>¥{payingBill.finalAmount.toFixed(2)}</Text>
            </View>
            <View className={styles.payAmountRow}>
              <Text className={styles.payAmountLabel}>已付金额</Text>
              <Text className={styles.payAmountValue}>¥{payingBill.paidAmount.toFixed(2)}</Text>
            </View>
            <View className={styles.payAmountRow} style={{ color: '#FF8C42' }}>
              <Text className={styles.payAmountLabel}>待收金额</Text>
              <Text className={styles.payAmountValue} style={{ color: '#FF8C42', fontWeight: 700 }}>
                ¥{(payingBill.finalAmount - payingBill.paidAmount).toFixed(2)}
              </Text>
            </View>

            <View className={styles.payInputWrap}>
              <Text className={styles.payInputLabel}>本次收款金额</Text>
              <View className={styles.payInputRow}>
                <Text className={styles.payInputPrefix}>¥</Text>
                <Input
                  className={styles.payInputField}
                  type="digit"
                  value={payAmount}
                  onInput={(e) => setPayAmount(e.detail.value)}
                  placeholder="请输入收款金额"
                />
              </View>
              <View className={styles.payQuickBtns}>
                <View
                  className={styles.payQuickBtn}
                  onClick={() => setPayAmount((payingBill.finalAmount - payingBill.paidAmount).toFixed(2))}
                >
                  全额收款
                </View>
                <View
                  className={styles.payQuickBtn}
                  onClick={() => setPayAmount('100')}
                >
                  ¥100
                </View>
                <View
                  className={styles.payQuickBtn}
                  onClick={() => setPayAmount('500')}
                >
                  ¥500
                </View>
                <View
                  className={styles.payQuickBtn}
                  onClick={() => setPayAmount('1000')}
                >
                  ¥1000
                </View>
              </View>
            </View>

            <View className={styles.payMethodWrap}>
              <Text className={styles.payInputLabel}>收款方式</Text>
              <View className={styles.payMethodList}>
                {[
                  { key: 'wechat', label: '微信', icon: '💚' },
                  { key: 'alipay', label: '支付宝', icon: '💙' },
                  { key: 'cash', label: '现金', icon: '💵' },
                  { key: 'card', label: '银行卡', icon: '💳' },
                  { key: 'transfer', label: '转账', icon: '🏦' },
                  { key: 'other', label: '其他', icon: '📝' }
                ].map(m => (
                  <View
                    key={m.key}
                    className={`${styles.payMethodItem} ${payMethod === m.key ? styles.payMethodActive : ''}`}
                    onClick={() => setPayMethod(m.key as any)}
                  >
                    <Text className={styles.payMethodIcon}>{m.icon}</Text>
                    <Text className={styles.payMethodLabel}>{m.label}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View className={styles.payModalFooter}>
              <View
                className={styles.payCancelBtn}
                onClick={() => setPayModalVisible(false)}
              >
                取消
              </View>
              <View
                className={styles.payConfirmBtn}
                onClick={handleConfirmPay}
              >
                确认收款
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default BillingPage;
