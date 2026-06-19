import type { Bill } from '@/types/billing';

export const mockBills: Bill[] = [
  {
    id: 'bl001',
    billNo: 'BL20260619001',
    bookingId: 'bk001',
    orderNo: 'DD20240619001',
    petId: 'p001',
    petName: '旺财',
    customerName: '张先生',
    customerPhone: '13800138001',
    items: [
      {
        id: 'item001',
        name: '标准单人间（A101）',
        type: 'room',
        typeText: '房费',
        quantity: 4,
        unitPrice: 88,
        amount: 352,
        description: '2026-06-18 至 2026-06-22，共4晚'
      }
    ],
    originalAmount: 352,
    discountAmount: 35.2,
    finalAmount: 316.8,
    paidAmount: 316.8,
    status: 'paid',
    statusText: '已支付',
    discountApplications: [
      {
        discountId: 'd001',
        discountName: '新客9折券',
        discountType: 'coupon',
        originalAmount: 352,
        discountAmount: 35.2,
        finalAmount: 316.8
      }
    ],
    issueDate: '2026-06-18',
    paidAt: '2026-06-18 10:30:00',
    createdAt: '2026-06-18 10:00:00'
  },
  {
    id: 'bl002',
    billNo: 'BL20260619002',
    bookingId: 'bk002',
    orderNo: 'DD20240619002',
    petId: 'p002',
    petName: '咪咪',
    customerName: '李女士',
    customerPhone: '13800138002',
    items: [
      {
        id: 'item002',
        name: '豪华双人间（B201）',
        type: 'room',
        typeText: '房费',
        quantity: 6,
        unitPrice: 168,
        amount: 1008,
        description: '2026-06-19 至 2026-06-25，共6晚'
      },
      {
        id: 'item003',
        name: '喂药服务',
        type: 'service',
        typeText: '服务费',
        quantity: 6,
        unitPrice: 30,
        amount: 180,
        description: '每日定时喂药'
      }
    ],
    originalAmount: 1188,
    discountAmount: 209.4,
    finalAmount: 978.6,
    paidAmount: 0,
    status: 'unpaid',
    statusText: '待支付',
    discountApplications: [
      {
        discountId: 'd002',
        discountName: '满500减50',
        discountType: 'full_reduction',
        originalAmount: 1188,
        discountAmount: 100,
        finalAmount: 1088
      },
      {
        discountId: 'd003',
        discountName: 'VIP会员85折',
        discountType: 'coupon',
        originalAmount: 1088,
        discountAmount: 163.2,
        finalAmount: 924.8
      },
      {
        discountId: 'd004',
        discountName: '满1000减150',
        discountType: 'full_reduction',
        originalAmount: 924.8,
        discountAmount: 0,
        finalAmount: 924.8
      }
    ],
    issueDate: '2026-06-19',
    createdAt: '2026-06-19 14:00:00'
  },
  {
    id: 'bl003',
    billNo: 'BL20260619003',
    bookingId: 'bk003',
    orderNo: 'DD20240619003',
    petId: 'p003',
    petName: '豆豆',
    customerName: '王总',
    customerPhone: '13800138003',
    items: [
      {
        id: 'item004',
        name: '宠物别墅（V1）',
        type: 'room',
        typeText: '房费',
        quantity: 14,
        unitPrice: 588,
        amount: 8232,
        description: '2026-06-17 至 2026-06-30，共14晚'
      },
      {
        id: 'item005',
        name: 'SPA服务',
        type: 'service',
        typeText: '服务费',
        quantity: 3,
        unitPrice: 198,
        amount: 594,
        description: '每周2次SPA护理'
      },
      {
        id: 'item006',
        name: '定制食谱',
        type: 'service',
        typeText: '服务费',
        quantity: 14,
        unitPrice: 50,
        amount: 700
      }
    ],
    originalAmount: 9526,
    discountAmount: 1473.9,
    finalAmount: 8052.1,
    paidAmount: 5000,
    status: 'partial',
    statusText: '部分支付',
    discountApplications: [
      {
        discountId: 'd003',
        discountName: 'VIP会员85折',
        discountType: 'coupon',
        originalAmount: 9526,
        discountAmount: 1428.9,
        finalAmount: 8097.1
      },
      {
        discountId: 'd004',
        discountName: '满1000减150',
        discountType: 'full_reduction',
        originalAmount: 8097.1,
        discountAmount: 1050,
        finalAmount: 7047.1
      },
      {
        discountId: 'd005',
        discountName: '长住95折',
        discountType: 'coupon',
        originalAmount: 7047.1,
        discountAmount: 352.36,
        finalAmount: 6694.74
      }
    ],
    issueDate: '2026-06-17',
    paidAt: '2026-06-17 09:30:00',
    remark: '尾款离店时支付',
    createdAt: '2026-06-17 09:00:00'
  },
  {
    id: 'bl004',
    billNo: 'BL20260610001',
    bookingId: 'bk000',
    petId: 'p001',
    petName: '旺财',
    customerName: '张先生',
    customerPhone: '13800138001',
    items: [
      {
        id: 'item007',
        name: '标准单人间（A101）',
        type: 'room',
        typeText: '房费',
        quantity: 3,
        unitPrice: 88,
        amount: 264,
        description: '2026-06-10 至 2026-06-13，共3晚'
      }
    ],
    originalAmount: 264,
    discountAmount: 26.4,
    finalAmount: 237.6,
    paidAmount: 237.6,
    status: 'paid',
    statusText: '已支付',
    discountApplications: [
      {
        discountId: 'd001',
        discountName: '新客9折券',
        discountType: 'coupon',
        originalAmount: 264,
        discountAmount: 26.4,
        finalAmount: 237.6
      }
    ],
    issueDate: '2026-06-10',
    paidAt: '2026-06-10 10:15:00',
    createdAt: '2026-06-10 10:00:00'
  }
];
