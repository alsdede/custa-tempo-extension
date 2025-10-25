import { create } from 'zustand';

interface FinancialState {
  netSalary: number;
  setNetSalary: (value: number) => void;

  hoursWorkedPerDay: number;
  setHoursWorkedPerDay: (value: number) => void;

  daysWorkedPerMonth: number;
  setDaysWorkedPerMonth: (value: number) => void;

  productValue: number;
  setProductValue: (value: number) => void;

  calculateHourlyWage: () => number;
  calculateTimeToAffordProduct: () => string;
}

const useFinancialStore = create<FinancialState>((set, get) => ({
  netSalary: 0,
  setNetSalary: (value) => set({ netSalary: value }),

  hoursWorkedPerDay: 0,
  setHoursWorkedPerDay: (value) => set({ hoursWorkedPerDay: value }),

  daysWorkedPerMonth: 0,
  setDaysWorkedPerMonth: (value) => set({ daysWorkedPerMonth: value }),

  productValue: 0,
  setProductValue: (value) => set({ productValue: value }),

  calculateHourlyWage: () => {
    const { netSalary, hoursWorkedPerDay, daysWorkedPerMonth } = get();
    if (daysWorkedPerMonth > 0 && hoursWorkedPerDay > 0) {
      return netSalary / (hoursWorkedPerDay * daysWorkedPerMonth);
    } else {
      return 0;
    }
  },

  calculateTimeToAffordProduct: () => {
    const { productValue, calculateHourlyWage } = get();
    const hourlyWage = calculateHourlyWage();
    if (hourlyWage > 0) {
      return (productValue / hourlyWage).toFixed(2); // Hours needed to afford product
    } else {
      return "Invalid data";
    }
  },
}));

export default useFinancialStore;
