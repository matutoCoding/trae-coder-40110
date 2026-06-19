import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import Taro from '@tarojs/taro';
import type { Discount } from '@/types/discount';
import type { Booking, RecurrenceRule } from '@/types/booking';
import type { Bill } from '@/types/billing';
import { mockDiscounts } from '@/data/discounts';
import { mockBookings, mockRecurrenceRules } from '@/data/bookings';
import { mockBills } from '@/data/bills';

interface AppState {
  discounts: Discount[];
  discountOrder: string[];
  bookings: Booking[];
  recurrenceRules: RecurrenceRule[];
  bills: Bill[];
}

interface AppContextType extends AppState {
  updateDiscounts: (discounts: Discount[]) => void;
  updateDiscountOrder: (order: string[]) => void;
  toggleDiscount: (id: string) => void;
  addBookings: (bookings: Booking[]) => void;
  updateBooking: (id: string, updates: Partial<Booking>) => void;
  addBill: (bill: Bill) => void;
  updateBill: (id: string, updates: Partial<Bill>) => void;
  hasBillForBooking: (bookingId: string) => boolean;
  getBillForBooking: (bookingId: string) => Bill | undefined;
  updateRecurrenceRule: (id: string, updates: Partial<RecurrenceRule>) => void;
}

const STORAGE_KEY = 'pet_hotel_app_state';

const defaultOrder = mockDiscounts.filter(d => d.isEnabled).map(d => d.id);

const initialState: AppState = {
  discounts: mockDiscounts,
  discountOrder: defaultOrder,
  bookings: mockBookings,
  recurrenceRules: mockRecurrenceRules,
  bills: mockBills
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    try {
      const stored = Taro.getStorageSync(STORAGE_KEY);
      if (stored) {
        console.log('[AppContext] 从本地存储加载状态');
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('[AppContext] 加载本地存储失败:', e);
    }
    return initialState;
  });

  useEffect(() => {
    try {
      Taro.setStorageSync(STORAGE_KEY, JSON.stringify(state));
      console.log('[AppContext] 状态已持久化到本地存储');
    } catch (e) {
      console.error('[AppContext] 保存本地存储失败:', e);
    }
  }, [state]);

  const updateDiscounts = (discounts: Discount[]) => {
    setState(prev => ({ ...prev, discounts }));
  };

  const updateDiscountOrder = (order: string[]) => {
    setState(prev => ({ ...prev, discountOrder: order }));
  };

  const toggleDiscount = (id: string) => {
    setState(prev => {
      const discounts = prev.discounts.map(d =>
        d.id === id ? { ...d, isEnabled: !d.isEnabled } : d
      );
      const enabledIds = discounts.filter(d => d.isEnabled).map(d => d.id);
      const order = prev.discountOrder.filter(id => enabledIds.includes(id));
      const newIds = enabledIds.filter(id => !order.includes(id));
      return {
        ...prev,
        discounts,
        discountOrder: [...order, ...newIds]
      };
    });
  };

  const addBookings = (bookings: Booking[]) => {
    setState(prev => {
      const existingDates = new Set(
        prev.bookings
          .filter(b => bookings.some(nb => nb.recurringRuleId === b.recurringRuleId))
          .map(b => `${b.roomId}-${b.checkInDate}`)
      );
      const seenInBatch = new Set<string>();
      const newBookings = bookings.filter(b => {
        const key = `${b.roomId}-${b.checkInDate}`;
        if (existingDates.has(key)) return false;
        if (seenInBatch.has(key)) return false;
        seenInBatch.add(key);
        return true;
      });
      if (newBookings.length < bookings.length) {
        console.log('[AppContext] 跳过重复预订:', bookings.length - newBookings.length, '条');
      }
      return {
        ...prev,
        bookings: [...prev.bookings, ...newBookings]
      };
    });
  };

  const updateBooking = (id: string, updates: Partial<Booking>) => {
    setState(prev => ({
      ...prev,
      bookings: prev.bookings.map(b =>
        b.id === id ? { ...b, ...updates } : b
      )
    }));
  };

  const addBill = (bill: Bill) => {
    setState(prev => ({
      ...prev,
      bills: [bill, ...prev.bills]
    }));
  };

  const updateBill = (id: string, updates: Partial<Bill>) => {
    setState(prev => ({
      ...prev,
      bills: prev.bills.map(b =>
        b.id === id ? { ...b, ...updates } : b
      )
    }));
  };

  const hasBillForBooking = (bookingId: string): boolean => {
    return state.bills.some(b => b.bookingId === bookingId);
  };

  const getBillForBooking = (bookingId: string): Bill | undefined => {
    return state.bills.find(b => b.bookingId === bookingId);
  };

  const updateRecurrenceRule = (id: string, updates: Partial<RecurrenceRule>) => {
    setState(prev => ({
      ...prev,
      recurrenceRules: prev.recurrenceRules.map(r =>
        r.id === id ? { ...r, ...updates } : r
      )
    }));
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        updateDiscounts,
        updateDiscountOrder,
        toggleDiscount,
        addBookings,
        updateBooking,
        addBill,
        updateBill,
        hasBillForBooking,
        getBillForBooking,
        updateRecurrenceRule
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppStore = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppStore must be used within AppProvider');
  }
  return context;
};
